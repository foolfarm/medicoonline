import { randomUUID } from "crypto";
import type { MedicalData, ChatSession, ChatMessage } from "@shared/schema";

export interface IStorage {
  createSession(medicalData: MedicalData): Promise<ChatSession>;
  getSession(sessionId: string): Promise<ChatSession | undefined>;
  addMessageToSession(sessionId: string, message: ChatMessage): Promise<void>;
  getSessionMessages(sessionId: string): Promise<ChatMessage[]>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, ChatSession>;

  constructor() {
    this.sessions = new Map();
  }

  async createSession(medicalData: MedicalData): Promise<ChatSession> {
    const sessionId = randomUUID();
    const session: ChatSession = {
      id: sessionId,
      medicalData,
      messages: [],
      createdAt: new Date(),
      hasConsent: true,
    };
    this.sessions.set(sessionId, session);
    return session;
  }

  async getSession(sessionId: string): Promise<ChatSession | undefined> {
    return this.sessions.get(sessionId);
  }

  async addMessageToSession(sessionId: string, message: ChatMessage): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.messages.push(message);
    }
  }

  async getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
    const session = this.sessions.get(sessionId);
    return session ? session.messages : [];
  }
}

export const storage = new MemStorage();
