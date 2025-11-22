import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extended with role field for creator/buyer distinction.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  
  // Creator-specific fields
  isCreator: boolean("isCreator").default(false).notNull(),
  storeName: varchar("storeName", { length: 255 }),
  storeDescription: text("storeDescription"),
  storeLogo: varchar("storeLogo", { length: 500 }),
  
  // Multi-factor authentication fields
  mfaEnabled: boolean("mfaEnabled").default(false).notNull(),
  mfaSecret: varchar("mfaSecret", { length: 255 }),
  mfaBackupCodes: text("mfaBackupCodes"), // JSON array of backup codes
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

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
  necessary: boolean("necessary").default(true).notNull(), // Always true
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

/**
 * Product categories for organization and filtering
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Digital products listed by creators
 */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  categoryId: int("categoryId"),
  
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  coverImage: varchar("coverImage", { length: 500 }),
  
  // Pricing
  price: int("price").notNull(), // Store in cents to avoid decimal issues
  minPrice: int("minPrice"), // Minimum price for pay-what-you-want (in cents)
  suggestedPrice: int("suggestedPrice"), // Suggested price for pay-what-you-want (in cents)
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  pricingType: mysqlEnum("pricingType", ["one-time", "subscription", "pay-what-you-want"]).default("one-time").notNull(),
  
  // File storage
  fileKey: varchar("fileKey", { length: 500 }), // S3 key for the digital product
  fileUrl: varchar("fileUrl", { length: 500 }), // S3 URL for download
  fileSize: int("fileSize"), // in bytes
  
  // Metadata
  tags: text("tags"), // JSON array of tags
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  
  // Stats
  viewCount: int("viewCount").default(0).notNull(),
  purchaseCount: int("purchaseCount").default(0).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Purchase transactions
 */
export const purchases = mysqlTable("purchases", {
  id: int("id").autoincrement().primaryKey(),
  buyerId: int("buyerId").notNull(),
  productId: int("productId").notNull(),
  creatorId: int("creatorId").notNull(),
  
  amount: int("amount").notNull(), // Price paid in cents
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  
  status: mysqlEnum("status", ["pending", "completed", "refunded"]).default("completed").notNull(),
  
  // Access control
  downloadCount: int("downloadCount").default(0).notNull(),
  maxDownloads: int("maxDownloads").default(10).notNull(),
  
  purchasedAt: timestamp("purchasedAt").defaultNow().notNull(),
});

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = typeof purchases.$inferInsert;

/**
 * Product reviews and ratings
 */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  userId: int("userId").notNull(),
  
  rating: int("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  products: many(products),
  purchases: many(purchases),
  reviews: many(reviews),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  creator: one(users, {
    fields: [products.creatorId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  purchases: many(purchases),
  reviews: many(reviews),
}));

export const purchasesRelations = relations(purchases, ({ one }) => ({
  buyer: one(users, {
    fields: [purchases.buyerId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [purchases.productId],
    references: [products.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));


/**
 * Wishlist for users to save products they're interested in
 */
export const wishlists = mysqlTable("wishlists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Wishlist = typeof wishlists.$inferSelect;
export type InsertWishlist = typeof wishlists.$inferInsert;

/**
 * Followers system for creators
 */
export const followers = mysqlTable("followers", {
  id: int("id").autoincrement().primaryKey(),
  followerId: int("followerId").notNull(),
  followingId: int("followingId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Follower = typeof followers.$inferSelect;
export type InsertFollower = typeof followers.$inferInsert;


// Legal document versions and acceptance tracking
export const legalDocuments = mysqlTable("legalDocuments", {
  id: int("id").autoincrement().primaryKey(),
  type: mysqlEnum("type", ["terms_of_use", "privacy_policy", "cookie_policy"]).notNull(),
  version: varchar("version", { length: 20 }).notNull(),
  content: text("content").notNull(),
  effectiveDate: timestamp("effectiveDate").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const documentAcceptances = mysqlTable("documentAcceptances", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  documentId: int("documentId").notNull(),
  documentType: mysqlEnum("documentType", ["terms_of_use", "privacy_policy", "cookie_policy"]).notNull(),
  version: varchar("version", { length: 20 }).notNull(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  acceptedAt: timestamp("acceptedAt").defaultNow().notNull(),
});

export type LegalDocument = typeof legalDocuments.$inferSelect;
export type DocumentAcceptance = typeof documentAcceptances.$inferSelect;


/**
 * MFA backup codes for account recovery
 */
export const mfaBackupCodes = mysqlTable("mfaBackupCodes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  code: varchar("code", { length: 20 }).notNull(),
  used: boolean("used").default(false).notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MFABackupCode = typeof mfaBackupCodes.$inferSelect;
export type InsertMFABackupCode = typeof mfaBackupCodes.$inferInsert;

/**
 * Referral system for creators
 */
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(),
  referredId: int("referredId").notNull(),
  referralCode: varchar("referralCode", { length: 50 }).notNull().unique(),
  status: mysqlEnum("status", ["pending", "active", "inactive"]).default("pending").notNull(),
  commissionRate: int("commissionRate").default(10).notNull(),
  totalCommissionsEarned: int("totalCommissionsEarned").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  activatedAt: timestamp("activatedAt"),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

/**
 * Referral commissions tracking
 */
export const referralCommissions = mysqlTable("referralCommissions", {
  id: int("id").autoincrement().primaryKey(),
  referralId: int("referralId").notNull(),
  purchaseId: int("purchaseId").notNull(),
  amount: int("amount").notNull(),
  status: mysqlEnum("status", ["pending", "paid", "cancelled"]).default("pending").notNull(),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReferralCommission = typeof referralCommissions.$inferSelect;
export type InsertReferralCommission = typeof referralCommissions.$inferInsert;
