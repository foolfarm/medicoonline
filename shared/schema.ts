import { z } from "zod";

// Session and message schemas for anonymous chat sessions
export const medicalDataSchema = z.object({
  age: z.number().min(16).max(120),
  sex: z.enum(["male", "female", "other"]),
  pregnancy: z.enum(["no", "yes", "possible"]),
  chronicConditions: z.string().optional(),
  medications: z.string().optional(),
  allergies: z.string().optional(),
  symptomDuration: z.string().optional(),
});

export type MedicalData = z.infer<typeof medicalDataSchema>;

export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  timestamp: z.date(),
  isEmergency: z.boolean().optional(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatSessionSchema = z.object({
  id: z.string(),
  medicalData: medicalDataSchema,
  messages: z.array(chatMessageSchema),
  createdAt: z.date(),
  hasConsent: z.boolean(),
});

export type ChatSession = z.infer<typeof chatSessionSchema>;

// API request/response schemas
export const sendMessageRequestSchema = z.object({
  sessionId: z.string(),
  message: z.string(),
});

export type SendMessageRequest = z.infer<typeof sendMessageRequestSchema>;

export const sendMessageResponseSchema = z.object({
  message: chatMessageSchema,
  isEmergency: z.boolean(),
});

export type SendMessageResponse = z.infer<typeof sendMessageResponseSchema>;

export const createSessionRequestSchema = z.object({
  medicalData: medicalDataSchema,
});

export type CreateSessionRequest = z.infer<typeof createSessionRequestSchema>;

export const createSessionResponseSchema = z.object({
  sessionId: z.string(),
});

export type CreateSessionResponse = z.infer<typeof createSessionResponseSchema>;
