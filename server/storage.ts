import { randomUUID } from "crypto";
import type { MedicalData, ChatSession, ChatMessage, InsertAuditLog } from "@shared/schema";
import { sessions, messages, auditLogs } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  createSession(medicalData: MedicalData, countryCode?: string): Promise<ChatSession>;
  getSession(sessionId: string): Promise<ChatSession | undefined>;
  addMessageToSession(sessionId: string, message: ChatMessage): Promise<void>;
  getSessionMessages(sessionId: string): Promise<ChatMessage[]>;
  logAuditEvent(event: InsertAuditLog): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createSession(medicalData: MedicalData, countryCode: string = "IT"): Promise<ChatSession> {
    const sessionId = randomUUID();
    
    const [session] = await db
      .insert(sessions)
      .values({
        id: sessionId,
        medicalData,
        hasConsent: true,
        countryCode,
      })
      .returning();

    return {
      id: session.id,
      medicalData: session.medicalData,
      messages: [],
      createdAt: session.createdAt,
      hasConsent: session.hasConsent,
    };
  }

  async getSession(sessionId: string): Promise<(ChatSession & { countryCode?: string }) | undefined> {
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId));

    if (!session) return undefined;

    const sessionMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.sessionId, sessionId))
      .orderBy(messages.timestamp);

    return {
      id: session.id,
      medicalData: session.medicalData,
      messages: sessionMessages.map(msg => ({
        id: msg.id,
        role: msg.role as "user" | "assistant",
        content: msg.content,
        timestamp: msg.timestamp,
        isEmergency: msg.isEmergency || undefined,
      })),
      createdAt: session.createdAt,
      hasConsent: session.hasConsent,
      countryCode: session.countryCode,
    };
  }

  async addMessageToSession(sessionId: string, message: ChatMessage): Promise<void> {
    await db.insert(messages).values({
      id: message.id,
      sessionId,
      role: message.role,
      content: message.content,
      timestamp: message.timestamp,
      isEmergency: message.isEmergency,
    });
  }

  async getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
    const sessionMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.sessionId, sessionId))
      .orderBy(messages.timestamp);

    return sessionMessages.map(msg => ({
      id: msg.id,
      role: msg.role as "user" | "assistant",
      content: msg.content,
      timestamp: msg.timestamp,
      isEmergency: msg.isEmergency || undefined,
    }));
  }

  async logAuditEvent(event: InsertAuditLog): Promise<void> {
    await db.insert(auditLogs).values(event as typeof auditLogs.$inferInsert);
  }
}

export const storage = new DatabaseStorage();
