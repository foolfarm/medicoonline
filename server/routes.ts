import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import Stripe from "stripe";
import sharp from "sharp";
import { storage, UPLOADS_PATH } from "./storage";
import { setupAuth, isAuthenticated, hasActiveSubscription, isAdmin } from "./replitAuth";
import { sendMessageToAssistant, type SessionImage } from "./openai";
import { checkPolicy } from "./policy-engine";
import { preprocessMessage } from "./preprocessor";
import { getEmergencyInfo } from "@shared/emergency-numbers";
import { 
  medicalDataSchema, 
  sendMessageRequestSchema,
  createSessionRequestSchema,
  type ChatMessage,
} from "@shared/schema";

// Stripe setup (optional - will be configured via Replit integration)
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-04-30.basil",
  });
}

// Subscription price: €5/month with 30 days free trial
const SUBSCRIPTION_PRICE_ID = process.env.STRIPE_PRICE_ID;

// Configure multer for image uploads
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_PATH);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${randomUUID()}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage: imageStorage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB max
    files: 5, // Max 5 files per upload
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Solo immagini JPEG, PNG, GIF, WebP o PDF sono consentiti"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication (Replit Auth)
  // Reference: blueprint:javascript_log_in_with_replit
  await setupAuth(app);

  // ==========================================
  // AUTH ROUTES
  // ==========================================
  
  // Get current authenticated user
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Accept terms of service
  app.post("/api/auth/accept-terms", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.updateUserTermsAccepted(userId);
      res.json(user);
    } catch (error) {
      console.error("Error accepting terms:", error);
      res.status(500).json({ message: "Failed to accept terms" });
    }
  });

  // ==========================================
  // STRIPE SUBSCRIPTION ROUTES
  // ==========================================

  // Create checkout session for subscription
  app.post("/api/subscription/checkout", isAuthenticated, async (req: any, res) => {
    try {
      if (!stripe) {
        res.status(503).json({ error: "Stripe not configured" });
        return;
      }

      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      // Check if already subscribed
      if (user.subscriptionStatus === "active" || user.subscriptionStatus === "trialing") {
        res.status(400).json({ error: "Already subscribed" });
        return;
      }

      // Create or get Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          name: [user.firstName, user.lastName].filter(Boolean).join(" ") || undefined,
          metadata: { userId },
        });
        customerId = customer.id;
        await storage.updateUserSubscription(userId, { 
          subscriptionStatus: "none",
          stripeCustomerId: customerId 
        });
      }

      // Create checkout session with 30 days free trial
      const checkoutSession = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [
          {
            price: SUBSCRIPTION_PRICE_ID,
            quantity: 1,
          },
        ],
        subscription_data: {
          trial_period_days: 30,
        },
        success_url: `${req.protocol}://${req.hostname}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.protocol}://${req.hostname}/subscription/cancel`,
        metadata: { userId },
      });

      res.json({ url: checkoutSession.url });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  // Get subscription status
  app.get("/api/subscription/status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      res.json({
        status: user.subscriptionStatus,
        trialEndsAt: user.trialEndsAt,
        hasAccess: user.subscriptionStatus === "active" || user.subscriptionStatus === "trialing",
      });
    } catch (error) {
      console.error("Error getting subscription status:", error);
      res.status(500).json({ error: "Failed to get subscription status" });
    }
  });

  // Stripe webhook handler
  app.post("/api/webhooks/stripe", async (req, res) => {
    if (!stripe) {
      res.status(503).json({ error: "Stripe not configured" });
      return;
    }

    const sig = req.headers["stripe-signature"];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event: Stripe.Event;

    try {
      // Use raw body for webhook signature verification
      const rawBody = req.body;
      event = stripe.webhooks.constructEvent(rawBody, sig as string, endpointSecret!);
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      res.status(400).send(`Webhook Error: ${err.message}`);
      return;
    }

    // Handle specific events
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        
        if (userId && session.subscription) {
          const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
          const trialEnd = subscription.trial_end ? new Date(subscription.trial_end * 1000) : undefined;
          
          await storage.updateUserSubscription(userId, {
            subscriptionStatus: subscription.status === "trialing" ? "trialing" : "active",
            stripeSubscriptionId: subscription.id,
            stripeCustomerId: session.customer as string,
            trialEndsAt: trialEnd,
          });
          console.log(`Subscription activated for user ${userId}`);
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const customer = await stripe.customers.retrieve(subscription.customer as string);
        
        if (customer && !customer.deleted) {
          const userId = customer.metadata?.userId;
          if (userId) {
            let status: string = "none";
            if (subscription.status === "trialing") status = "trialing";
            else if (subscription.status === "active") status = "active";
            else if (subscription.status === "past_due") status = "past_due";
            else if (subscription.status === "canceled") status = "canceled";

            const trialEnd = subscription.trial_end ? new Date(subscription.trial_end * 1000) : undefined;
            
            await storage.updateUserSubscription(userId, {
              subscriptionStatus: status,
              trialEndsAt: trialEnd,
            });
            console.log(`Subscription updated for user ${userId}: ${status}`);
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customer = await stripe.customers.retrieve(subscription.customer as string);
        
        if (customer && !customer.deleted) {
          const userId = customer.metadata?.userId;
          if (userId) {
            await storage.updateUserSubscription(userId, {
              subscriptionStatus: "canceled",
            });
            console.log(`Subscription canceled for user ${userId}`);
          }
        }
        break;
      }
    }

    res.json({ received: true });
  });

  // ==========================================
  // ADMIN ROUTES
  // ==========================================

  // Get all users (admin only)
  app.get("/api/admin/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // ==========================================
  // CHAT SESSION ROUTES (protected by subscription)
  // ==========================================

  // Check consult limit before starting form
  app.post("/api/chat/check-limit", async (req, res) => {
    try {
      const { email, phone } = req.body;
      
      if (!email || !phone) {
        res.status(400).json({ error: "Email e telefono sono obbligatori" });
        return;
      }

      const limitCheck = await storage.checkConsultLimit(email, phone);
      
      res.json({
        allowed: limitCheck.allowed,
        remainingConsults: limitCheck.remainingConsults,
        blockedUntil: limitCheck.blockedUntil?.toISOString(),
        maxConsults: 3,
      });
    } catch (error) {
      console.error("Error checking consult limit:", error);
      res.status(500).json({ error: "Errore nella verifica del limite consulti" });
    }
  });

  // Create new chat session
  app.post("/api/chat/session", async (req, res) => {
    try {
      const { medicalData, countryCode } = req.body;
      const validatedData = createSessionRequestSchema.parse({ medicalData });
      
      // Check consult limit using email and phone from medicalData
      const { email, phone } = validatedData.medicalData;
      if (!email || !phone) {
        res.status(400).json({ error: "Email e telefono sono obbligatori" });
        return;
      }

      const limitCheck = await storage.checkConsultLimit(email, phone);
      
      if (!limitCheck.allowed) {
        const blockedUntilStr = limitCheck.blockedUntil 
          ? limitCheck.blockedUntil.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })
          : "30 giorni";
        
        res.status(429).json({ 
          error: `Hai raggiunto il limite di 3 consulti in 30 giorni. Potrai effettuare un nuovo consulto dal ${blockedUntilStr}.`,
          blockedUntil: limitCheck.blockedUntil?.toISOString(),
        });
        return;
      }

      // Create session
      const session = await storage.createSession(validatedData.medicalData, countryCode || "IT");
      
      // Record this consult for rate limiting
      await storage.recordConsult(email, phone);
      
      res.json({ 
        sessionId: session.id,
        expiresAt: session.expiresAt.toISOString(),
        remainingConsults: limitCheck.remainingConsults - 1,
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

  // Generate welcome message with context from medical form and uploaded images
  app.post("/api/chat/session/:sessionId/welcome", async (req, res) => {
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

      // Check if welcome message was already sent (check for existing messages)
      if (session.messages && session.messages.length > 0) {
        res.status(200).json({ 
          alreadySent: true,
          message: session.messages[0] 
        });
        return;
      }

      // Get emergency number from session country code
      const countryCode = session.countryCode || "IT";
      const emergencyInfo = getEmergencyInfo(countryCode);
      
      // Load session images for AI analysis (resize to max 1024px for API limits)
      const sessionImages = await storage.getSessionImages(sessionId);
      const imagesToSend: SessionImage[] = [];
      
      for (const img of sessionImages) {
        try {
          const imagePath = path.join(UPLOADS_PATH, img.filename);
          if (fs.existsSync(imagePath)) {
            // Skip PDFs - AI can't process them visually
            if (img.mimeType === "application/pdf") {
              continue;
            }
            
            // Resize image to max 1024px on longest side to stay within API limits
            const resizedBuffer = await sharp(imagePath)
              .resize(1024, 1024, { 
                fit: "inside", 
                withoutEnlargement: true 
              })
              .jpeg({ quality: 80 })
              .toBuffer();
            
            const base64 = resizedBuffer.toString("base64");
            imagesToSend.push({
              base64,
              mediaType: "image/jpeg",
              originalName: img.originalName,
            });
          }
        } catch (imgError) {
          console.error("Error loading image for AI:", imgError);
        }
      }

      // Build welcome prompt based on form data
      const medicalData = session.medicalData;
      const nickname = medicalData.nickname || "Utente";
      const symptomDescription = medicalData.symptomDescription || "";
      const suspectedCondition = medicalData.suspectedCondition || "";
      const imageCount = imagesToSend.length;
      const pdfCount = sessionImages.filter(img => img.mimeType === "application/pdf").length;
      
      // Build file summary for prompt
      let filesSummary = "";
      if (imageCount > 0 && pdfCount > 0) {
        filesSummary = `${imageCount} immagine/i e ${pdfCount} documento/i PDF`;
      } else if (imageCount > 0) {
        filesSummary = `${imageCount} immagine/i`;
      } else if (pdfCount > 0) {
        filesSummary = `${pdfCount} documento/i PDF (non posso visualizzarli direttamente, ma li ho ricevuti)`;
      } else {
        filesSummary = "nessun file";
      }
      
      const welcomePrompt = `ISTRUZIONI: Genera un messaggio di benvenuto personalizzato per ${nickname}.

CONTESTO FORNITO DALL'UTENTE NEL FORM:
- Nickname: ${nickname}
- Sintomi descritti: ${symptomDescription || "(non specificati nel form)"}
- Condizione sospettata dall'utente: ${suspectedCondition || "(nessuna)"}
- File allegati: ${filesSummary}

IL TUO MESSAGGIO DEVE:
1. Salutare ${nickname} in modo cordiale e professionale
2. Riconoscere i sintomi che ha descritto nel form (se presenti) - ripetili brevemente per confermare
3. Se ci sono immagini allegate, descrivile brevemente (cosa vedi nell'immagine: colore, forma, posizione, caratteristiche)
4. Se ci sono PDF allegati, conferma che li hai ricevuti ma spiega che non puoi visualizzarli
5. Chiedere se vuole aggiungere altri dettagli prima di procedere con l'orientamento
6. Essere breve e accogliente (max 5-6 frasi)

NON seguire il template a 7 sezioni per questo messaggio - è solo un saluto iniziale.
NON dare orientamento medico in questo messaggio - aspetta conferma dall'utente.

Esempio di struttura:
"Ciao ${nickname}! Ho ricevuto le informazioni che mi hai fornito. Vedo che descrivi [ripeti sintomi brevemente]. [Se immagini: Osservo nell'immagine che hai caricato...] [Se PDF: Ho ricevuto anche il documento PDF.] C'è qualcos'altro che vorresti aggiungere prima che ti fornisca delle informazioni di orientamento?"`;

      // Send welcome message to AI
      console.log("[WELCOME] Sending prompt to AI with", imagesToSend.length, "images");
      const aiResponse = await sendMessageToAssistant(welcomePrompt, {
        medicalData: session.medicalData,
        conversationHistory: [],
        images: imagesToSend.length > 0 ? imagesToSend : undefined,
      }, emergencyInfo.emergencyNumber);

      console.log("[WELCOME] AI Response received, length:", aiResponse.response?.length || 0);
      console.log("[WELCOME] AI Response preview:", aiResponse.response?.substring(0, 200));

      // Ensure we have a valid response
      if (!aiResponse.response || aiResponse.response.trim() === "") {
        console.error("[WELCOME] Empty AI response received!");
        res.status(500).json({ error: "L'AI non ha generato una risposta. Riprova." });
        return;
      }

      // Create welcome assistant message
      const welcomeMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: aiResponse.response,
        timestamp: new Date(),
        isEmergency: aiResponse.isEmergency,
      };

      // Save welcome message to session
      await storage.addMessageToSession(sessionId, welcomeMessage);

      console.log("[WELCOME] Message saved, returning to client");
      res.json({
        message: welcomeMessage,
        isEmergency: aiResponse.isEmergency,
      });
    } catch (error) {
      console.error("Error generating welcome message:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Errore nella generazione del messaggio di benvenuto" 
      });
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
      
      // Load session images for AI analysis (resize to max 1024px for API limits)
      const sessionImages = await storage.getSessionImages(sessionId);
      const imagesToSend: SessionImage[] = [];
      
      for (const img of sessionImages) {
        try {
          const imagePath = path.join(UPLOADS_PATH, img.filename);
          if (fs.existsSync(imagePath)) {
            // Skip PDFs - Claude can't process them visually
            if (img.mimeType === "application/pdf") {
              continue;
            }
            
            // Resize image to max 1024px on longest side to stay within API limits
            const resizedBuffer = await sharp(imagePath)
              .resize(1024, 1024, { 
                fit: "inside", 
                withoutEnlargement: true 
              })
              .jpeg({ quality: 80 })
              .toBuffer();
            
            const base64 = resizedBuffer.toString("base64");
            imagesToSend.push({
              base64,
              mediaType: "image/jpeg",
              originalName: img.originalName,
            });
          }
        } catch (imgError) {
          console.error("Error loading image for AI:", imgError);
        }
      }
      
      // Send message to AI assistant with country-specific emergency number and images
      const aiResponse = await sendMessageToAssistant(message, {
        medicalData: session.medicalData,
        conversationHistory,
        images: imagesToSend.length > 0 ? imagesToSend : undefined,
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

  // Upload images for session
  app.post("/api/chat/session/:sessionId/images", upload.array("images", 5), async (req, res) => {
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

      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        res.status(400).json({ error: "Nessuna immagine caricata" });
        return;
      }

      const savedImages = [];
      for (const file of files) {
        const savedImage = await storage.saveSessionImage(
          sessionId,
          file.filename,
          file.originalname,
          file.mimetype,
          file.size
        );
        savedImages.push({
          id: savedImage.id,
          filename: savedImage.filename,
          originalName: savedImage.originalName,
          url: `/api/chat/session/${sessionId}/images/${savedImage.id}`,
        });
      }

      res.json({ 
        images: savedImages,
        message: `${savedImages.length} immagine/i caricata/e con successo` 
      });
    } catch (error) {
      console.error("Error uploading images:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Errore nel caricamento delle immagini" 
      });
    }
  });

  // Get session images list
  app.get("/api/chat/session/:sessionId/images", async (req, res) => {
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

      const images = await storage.getSessionImages(sessionId);
      res.json({
        images: images.map(img => ({
          id: img.id,
          filename: img.filename,
          originalName: img.originalName,
          url: `/api/chat/session/${sessionId}/images/${img.id}`,
        }))
      });
    } catch (error) {
      console.error("Error getting images:", error);
      res.status(500).json({ error: "Errore nel recupero delle immagini" });
    }
  });

  // Serve individual image (with strict session expiry check)
  app.get("/api/chat/session/:sessionId/images/:imageId", async (req, res) => {
    try {
      const { sessionId, imageId } = req.params;
      const session = await storage.getSession(sessionId);
      
      if (!session) {
        // Session was already deleted - image should not be accessible
        res.status(404).json({ error: "Sessione non trovata - dati già cancellati" });
        return;
      }

      // CRITICAL: Enforce 15-minute data retention policy
      // If session is expired, delete ALL data and deny access
      if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
        await storage.deleteSession(sessionId);
        res.status(410).json({ error: "Sessione scaduta - tutti i dati sono stati cancellati per la tua privacy" });
        return;
      }

      const images = await storage.getSessionImages(sessionId);
      const image = images.find(img => img.id === imageId);
      
      if (!image) {
        res.status(404).json({ error: "Immagine non trovata" });
        return;
      }

      const imagePath = path.join(UPLOADS_PATH, image.filename);
      
      // Set headers to prevent caching of sensitive medical images
      res.set({
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
        "Pragma": "no-cache",
        "Expires": "0",
      });
      
      res.sendFile(imagePath);
    } catch (error) {
      console.error("Error serving image:", error);
      res.status(500).json({ error: "Errore nel recupero dell'immagine" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
