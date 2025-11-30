import { randomUUID } from "crypto";
import type { MedicalData, ChatSession, ChatMessage, InsertAuditLog } from "@shared/schema";
import { sessions, messages, auditLogs, SESSION_DURATION_MINUTES } from "@shared/schema";
import { db } from "./db";
import { eq, lt } from "drizzle-orm";

export interface IStorage {
  createSession(medicalData: MedicalData, countryCode?: string): Promise<ChatSession & { expiresAt: Date }>;
  getSession(sessionId: string): Promise<(ChatSession & { countryCode?: string; expiresAt?: Date }) | undefined>;
  addMessageToSession(sessionId: string, message: ChatMessage): Promise<void>;
  getSessionMessages(sessionId: string): Promise<ChatMessage[]>;
  logAuditEvent(event: InsertAuditLog): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
  cleanupExpiredSessions(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async createSession(medicalData: MedicalData, countryCode: string = "IT"): Promise<ChatSession & { expiresAt: Date }> {
    const sessionId = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_DURATION_MINUTES * 60 * 1000);
    
    const [session] = await db
      .insert(sessions)
      .values({
        id: sessionId,
        medicalData,
        hasConsent: true,
        countryCode,
        expiresAt,
      })
      .returning();

    return {
      id: session.id,
      medicalData: session.medicalData,
      messages: [],
      createdAt: session.createdAt,
      hasConsent: session.hasConsent,
      expiresAt: session.expiresAt,
    };
  }

  async getSession(sessionId: string): Promise<(ChatSession & { countryCode?: string; expiresAt?: Date }) | undefined> {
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
      expiresAt: session.expiresAt,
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

  async deleteSession(sessionId: string): Promise<void> {
    await db.delete(messages).where(eq(messages.sessionId, sessionId));
    await db.delete(sessions).where(eq(sessions.id, sessionId));
    
    console.log(`Session ${sessionId} deleted - all data purged`);
  }

  async cleanupExpiredSessions(): Promise<number> {
    const now = new Date();
    
    const expiredSessions = await db
      .select({ id: sessions.id })
      .from(sessions)
      .where(lt(sessions.expiresAt, now));

    let deletedCount = 0;
    for (const session of expiredSessions) {
      await this.deleteSession(session.id);
      deletedCount++;
    }

    if (deletedCount > 0) {
      console.log(`Cleaned up ${deletedCount} expired sessions`);
    }

    return deletedCount;
  }
}

export const storage = new DatabaseStorage();
