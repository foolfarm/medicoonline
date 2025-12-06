import { z } from "zod";
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, boolean, serial, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";

// Session duration in minutes
export const SESSION_DURATION_MINUTES = 15;

// Auth session storage table for Replit Auth (required)
// Reference: blueprint:javascript_log_in_with_replit
export const authSessions = pgTable(
  "auth_sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_auth_session_expire").on(table.expire)],
);

// User storage table for Replit Auth + Stripe subscription
// Reference: blueprint:javascript_log_in_with_replit
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  termsAcceptedAt: timestamp("terms_accepted_at"),
  subscriptionStatus: varchar("subscription_status", { 
    enum: ["none", "trialing", "active", "past_due", "canceled"] 
  }).default("none"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  trialEndsAt: timestamp("trial_ends_at"),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Drizzle database tables
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey(),
  medicalData: jsonb("medical_data").notNull().$type<MedicalData>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  hasConsent: boolean("has_consent").notNull().default(true),
  countryCode: varchar("country_code", { length: 2 }).notNull().default("IT"),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey(),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  role: varchar("role", { enum: ["user", "assistant"] }).notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  isEmergency: boolean("is_emergency"),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id").references(() => sessions.id, { onDelete: "set null" }),
  messageId: varchar("message_id").references(() => messages.id, { onDelete: "set null" }),
  eventType: varchar("event_type", { length: 50 }).notNull(),
  redFlags: jsonb("red_flags").$type<string[]>(),
  policyViolations: jsonb("policy_violations").$type<string[]>(),
  severity: varchar("severity", { enum: ["low", "medium", "high", "critical"] }).notNull(),
  metadata: jsonb("metadata").$type<Record<string, any>>(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Session images - photos uploaded by users (deleted with session)
export const sessionImages = pgTable("session_images", {
  id: varchar("id").primaryKey(),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  filename: varchar("filename", { length: 255 }).notNull(),
  originalName: varchar("original_name", { length: 255 }).notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  size: serial("size").notNull(),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
});

// Consult usage tracking - for limiting 3 consults per 30 days
// This table stores hashed contact info for rate limiting, deleted after 30 days
export const consultUsage = pgTable("consult_usage", {
  id: serial("id").primaryKey(),
  contactHash: varchar("contact_hash", { length: 64 }).notNull(), // SHA256 hash of email+phone
  consultedAt: timestamp("consulted_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(), // 30 days from consultedAt
}, (table) => [
  index("IDX_consult_usage_hash").on(table.contactHash),
  index("IDX_consult_usage_expires").on(table.expiresAt),
]);

// Relations
export const sessionsRelations = relations(sessions, ({ many }) => ({
  messages: many(messages),
  auditLogs: many(auditLogs),
  images: many(sessionImages),
}));

export const sessionImagesRelations = relations(sessionImages, ({ one }) => ({
  session: one(sessions, {
    fields: [sessionImages.sessionId],
    references: [sessions.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  session: one(sessions, {
    fields: [messages.sessionId],
    references: [sessions.id],
  }),
  auditLogs: many(auditLogs),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  session: one(sessions, {
    fields: [auditLogs.sessionId],
    references: [sessions.id],
  }),
  message: one(messages, {
    fields: [auditLogs.messageId],
    references: [messages.id],
  }),
}));

// Drizzle insert/select schemas
export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, timestamp: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, timestamp: true });
export const insertSessionImageSchema = createInsertSchema(sessionImages).omit({ id: true, uploadedAt: true });
export const insertConsultUsageSchema = createInsertSchema(consultUsage).omit({ id: true });

export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type SessionImage = typeof sessionImages.$inferSelect;
export type InsertSessionImage = z.infer<typeof insertSessionImageSchema>;
export type ConsultUsage = typeof consultUsage.$inferSelect;
export type InsertConsultUsage = z.infer<typeof insertConsultUsageSchema>;

// Session and message schemas for anonymous chat sessions
export const medicalDataSchema = z.object({
  nickname: z.string().min(2).max(30),
  email: z.string().email("Email non valida"),
  phone: z.string().min(8, "Numero di telefono non valido").max(20),
  age: z.number().min(16).max(120),
  sex: z.enum(["male", "female", "other"]),
  pregnancy: z.enum(["no", "yes", "possible"]),
  chronicConditions: z.string().optional(),
  medications: z.string().optional(),
  allergies: z.string().optional(),
  symptomDuration: z.string().optional(),
  symptomDescription: z.string().optional(),
  suspectedCondition: z.string().optional(),
});

// Max consults per user in 30 days
export const MAX_CONSULTS_PER_30_DAYS = 3;
export const CONSULT_TRACKING_DAYS = 30;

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
  expiresAt: z.string(),
});

export type CreateSessionResponse = z.infer<typeof createSessionResponseSchema>;
