import { int, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * User sessions table for tracking active logins
 */
export const sessions = mysqlTable("sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sessionToken: varchar("sessionToken", { length: 255 }).notNull().unique(),
  deviceInfo: text("deviceInfo"), // Browser, OS, device type
  ipAddress: varchar("ipAddress", { length: 45 }), // IPv4 or IPv6
  location: varchar("location", { length: 255 }), // City, Country from IP
  userAgent: text("userAgent"),
  isActive: boolean("isActive").default(true).notNull(),
  lastActivity: timestamp("lastActivity").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

/**
 * Consent preferences table for GDPR compliance
 */
export const consentPreferences = mysqlTable("consentPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  sessionId: varchar("sessionId", { length: 255 }), // For non-logged-in users
  
  // Consent categories
  necessary: boolean("necessary").default(true).notNull(), // Always true, cannot be disabled
  analytics: boolean("analytics").default(false).notNull(),
  marketing: boolean("marketing").default(false).notNull(),
  personalization: boolean("personalization").default(false).notNull(),
  
  // Metadata
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  consentVersion: varchar("consentVersion", { length: 50 }).default("1.0").notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ConsentPreference = typeof consentPreferences.$inferSelect;
export type InsertConsentPreference = typeof consentPreferences.$inferInsert;
