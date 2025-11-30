import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";
import type { MedicalData, ChatSession, ChatMessage, InsertAuditLog, SessionImage, User, UpsertUser } from "@shared/schema";
import { sessions, messages, auditLogs, sessionImages, users, SESSION_DURATION_MINUTES } from "@shared/schema";
import { db } from "./db";
import { eq, lt, desc } from "drizzle-orm";

// Directory for storing uploaded images
const UPLOADS_DIR = path.join(process.cwd(), "uploads", "session-images");

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(userData: UpsertUser): Promise<User>;
  updateUserSubscription(userId: string, data: { 
    subscriptionStatus: string; 
    stripeCustomerId?: string; 
    stripeSubscriptionId?: string; 
    trialEndsAt?: Date;
  }): Promise<User | undefined>;
  updateUserTermsAccepted(userId: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  
  // Session operations
  createSession(medicalData: MedicalData, countryCode?: string): Promise<ChatSession & { expiresAt: Date }>;
  getSession(sessionId: string): Promise<(ChatSession & { countryCode?: string; expiresAt?: Date }) | undefined>;
  addMessageToSession(sessionId: string, message: ChatMessage): Promise<void>;
  getSessionMessages(sessionId: string): Promise<ChatMessage[]>;
  logAuditEvent(event: InsertAuditLog): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
  cleanupExpiredSessions(): Promise<number>;
  saveSessionImage(sessionId: string, filename: string, originalName: string, mimeType: string, size: number): Promise<SessionImage>;
  getSessionImages(sessionId: string): Promise<SessionImage[]>;
  deleteSessionImages(sessionId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  // Reference: blueprint:javascript_log_in_with_replit
  
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserSubscription(userId: string, data: { 
    subscriptionStatus: string; 
    stripeCustomerId?: string; 
    stripeSubscriptionId?: string; 
    trialEndsAt?: Date;
  }): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        subscriptionStatus: data.subscriptionStatus as any,
        stripeCustomerId: data.stripeCustomerId,
        stripeSubscriptionId: data.stripeSubscriptionId,
        trialEndsAt: data.trialEndsAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserTermsAccepted(userId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        termsAcceptedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  // Session operations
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
    // First, delete images from filesystem AND database
    await this.deleteSessionImages(sessionId);
    
    // Then delete messages and session from database
    await db.delete(messages).where(eq(messages.sessionId, sessionId));
    await db.delete(sessions).where(eq(sessions.id, sessionId));
    
    console.log(`Session ${sessionId} deleted - all data and images purged`);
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

  async saveSessionImage(sessionId: string, filename: string, originalName: string, mimeType: string, size: number): Promise<SessionImage> {
    const imageId = randomUUID();
    
    const [image] = await db
      .insert(sessionImages)
      .values({
        id: imageId,
        sessionId,
        filename,
        originalName,
        mimeType,
        size,
      })
      .returning();

    return image;
  }

  async getSessionImages(sessionId: string): Promise<SessionImage[]> {
    return await db
      .select()
      .from(sessionImages)
      .where(eq(sessionImages.sessionId, sessionId));
  }

  async deleteSessionImages(sessionId: string): Promise<void> {
    // Get all images for this session
    const images = await this.getSessionImages(sessionId);
    
    // Delete each image file from filesystem (continue even if some fail)
    const deletionErrors: string[] = [];
    for (const image of images) {
      const filePath = path.join(UPLOADS_DIR, image.filename);
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`Deleted image file: ${image.filename}`);
        }
      } catch (error) {
        console.error(`Error deleting image file ${image.filename}:`, error);
        deletionErrors.push(image.filename);
      }
    }
    
    // ALWAYS delete image metadata from database, regardless of filesystem errors
    // This ensures no orphaned records remain pointing to deleted/missing files
    await db.delete(sessionImages).where(eq(sessionImages.sessionId, sessionId));
    console.log(`Deleted ${images.length} image records from database for session ${sessionId}`);
    
    // Log any filesystem errors but don't throw (cleanup must complete)
    if (deletionErrors.length > 0) {
      console.error(`Warning: Failed to delete some image files: ${deletionErrors.join(", ")}`);
    }
  }
}

export const UPLOADS_PATH = UPLOADS_DIR;

export const storage = new DatabaseStorage();
