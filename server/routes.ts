import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { sendMessageToAssistant } from "./anthropic";
import { checkPolicy } from "./policy-engine";
import { preprocessMessage } from "./preprocessor";
import { getEmergencyInfo } from "@shared/emergency-numbers";
import { 
  medicalDataSchema, 
  sendMessageRequestSchema,
  createSessionRequestSchema,
  type ChatMessage,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create new chat session
  app.post("/api/chat/session", async (req, res) => {
    try {
      const { medicalData, countryCode } = req.body;
      const validatedData = createSessionRequestSchema.parse({ medicalData });
      const session = await storage.createSession(validatedData.medicalData, countryCode || "IT");
      
      res.json({ 
        sessionId: session.id,
        expiresAt: session.expiresAt.toISOString(),
      });
    } catch (error) {
      console.error("Error creating session:", error);
      if (error instanceof Error && error.name === "ZodError") {
        res.status(400).json({ error: "Dati non validi" });
      } else {
        res.status(500).json({ error: "Errore nella creazione della sessione" });
      }
    }
  });

  // Get session info
  app.get("/api/chat/session/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getSession(sessionId);
      
      if (!session) {
        res.status(404).json({ error: "Sessione non trovata" });
        return;
      }

      // Check if session is expired
      if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
        await storage.deleteSession(sessionId);
        res.status(410).json({ error: "Sessione scaduta - dati cancellati" });
        return;
      }

      res.json({
        id: session.id,
        countryCode: session.countryCode || "IT",
        createdAt: session.createdAt,
        expiresAt: session.expiresAt?.toISOString(),
      });
    } catch (error) {
      console.error("Error getting session:", error);
      res.status(500).json({ error: "Errore nel recupero della sessione" });
    }
  });

  // Close and delete session (privacy: complete data purge)
  app.delete("/api/chat/session/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getSession(sessionId);
      
      if (!session) {
        res.status(404).json({ error: "Sessione non trovata" });
        return;
      }

      await storage.deleteSession(sessionId);
      res.json({ 
        success: true, 
        message: "Sessione terminata - tutti i dati sono stati cancellati" 
      });
    } catch (error) {
      console.error("Error deleting session:", error);
      res.status(500).json({ error: "Errore nella cancellazione della sessione" });
    }
  });

  // Send message to chat
  app.post("/api/chat/message", async (req, res) => {
    try {
      const validatedData = sendMessageRequestSchema.parse(req.body);
      const { sessionId, message } = validatedData;

      // Get session
      const session = await storage.getSession(sessionId);
      if (!session) {
        res.status(404).json({ error: "Sessione non trovata" });
        return;
      }

      // Check if session is expired
      if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
        await storage.deleteSession(sessionId);
        res.status(410).json({ error: "Sessione scaduta - dati cancellati" });
        return;
      }

      // Pre-process message: normalize and detect red flags
      const preprocessed = preprocessMessage(message);
      
      // Check policy violations BEFORE processing
      const policyCheck = checkPolicy(message);
      
      // Create and save user message first
      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: message,
        timestamp: new Date(),
      };
      await storage.addMessageToSession(sessionId, userMessage);

      // Log red flags if detected
      if (preprocessed.redFlags.length > 0) {
        const highestSeverity = preprocessed.redFlags[0].severity; // Already sorted by severity
        await storage.logAuditEvent({
          sessionId,
          messageId: userMessage.id,
          eventType: "red_flags_detected",
          redFlags: preprocessed.redFlags.map(rf => rf.flag),
          severity: highestSeverity,
          metadata: {
            redFlagsDetails: preprocessed.redFlags,
            hasEmergency: preprocessed.hasEmergency,
          },
        });
      }

      // If policy violation, log and return error
      if (!policyCheck.isAllowed) {
        const criticalViolation = policyCheck.violations.find(
          v => v.severity === "critical" || v.severity === "high"
        );
        
        // Log violation to audit
        await storage.logAuditEvent({
          sessionId,
          messageId: userMessage.id,
          eventType: "policy_violation",
          policyViolations: policyCheck.violations.length > 0 ? policyCheck.violations.map(v => v.type) : undefined,
          severity: criticalViolation?.severity || "medium",
          metadata: {
            violations: policyCheck.violations,
            blockedMessage: message.substring(0, 200), // Limit message length
          },
        });

        res.status(403).json({ 
          error: criticalViolation?.message || "Richiesta non consentita per motivi di sicurezza.",
          violations: policyCheck.violations.map(v => ({
            type: v.type,
            message: v.message,
          })),
        });
        return;
      }

      // Get updated conversation history for Claude (now includes user message)
      const updatedSession = await storage.getSession(sessionId);
      const conversationHistory = updatedSession!.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      // Get emergency number from session country code
      const countryCode = session.countryCode || "IT";
      const emergencyInfo = getEmergencyInfo(countryCode);
      
      // Send message to AI assistant with country-specific emergency number
      const aiResponse = await sendMessageToAssistant(message, {
        medicalData: session.medicalData,
        conversationHistory,
      }, emergencyInfo.emergencyNumber);

      // Determine if emergency: either from AI response OR from preprocessor red flags
      const isEmergency = aiResponse.isEmergency || preprocessed.hasEmergency;

      // Create assistant message
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: aiResponse.response,
        timestamp: new Date(),
        isEmergency,
      };

      // Save assistant message to session
      await storage.addMessageToSession(sessionId, assistantMessage);

      res.json({
        message: assistantMessage,
        isEmergency,
      });
    } catch (error) {
      console.error("Error sending message:", error);
      if (error instanceof Error && error.name === "ZodError") {
        res.status(400).json({ error: "Dati non validi" });
      } else {
        res.status(500).json({ 
          error: error instanceof Error ? error.message : "Errore nell'invio del messaggio" 
        });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
