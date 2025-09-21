import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean, uuid, pgEnum, index, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const alertTypeEnum = pgEnum("alert_type", ["above", "below"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey(), // Generated in app code
  email: text("email").notNull(), // Uniqueness enforced by index only
  isSubscribed: boolean("is_subscribed").notNull().default(false),
  stripeCustomerId: text("stripe_customer_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  emailIdx: uniqueIndex("users_email_idx").on(sql`lower(${table.email})`),
}));

export const magicLinkTokens = pgTable("magic_link_tokens", {
  id: varchar("id").primaryKey(), // Generated in app code
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  email: text("email").notNull(), // Store email for signup flow where user might not exist yet
  expiresAt: timestamp("expires_at").notNull(),
  consumedAt: timestamp("consumed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  tokenHashIdx: index("magic_tokens_hash_idx").on(table.tokenHash),
  expiresAtIdx: index("magic_tokens_expires_idx").on(table.expiresAt),
}));

export const priceAlerts = pgTable("price_alerts", {
  id: varchar("id").primaryKey(), // Generated in app code
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  coinId: text("coin_id").notNull(), // CoinGecko coin ID (e.g., "bitcoin", "ethereum")
  coinName: text("coin_name").notNull(), // Human readable name (e.g., "Bitcoin", "Ethereum")
  coinSymbol: text("coin_symbol").notNull(), // Symbol (e.g., "BTC", "ETH")
  targetPrice: decimal("target_price", { precision: 20, scale: 8 }).notNull(),
  alertType: alertTypeEnum("alert_type").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  isTriggered: boolean("is_triggered").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  triggeredAt: timestamp("triggered_at"),
}, (table) => ({
  userIdIdx: index("alerts_user_id_idx").on(table.userId),
  activeTriggeredIdx: index("alerts_active_triggered_idx").on(table.isActive, table.isTriggered),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
}).extend({
  email: z.string().email().transform(email => email.toLowerCase().trim()),
});

export const insertMagicLinkTokenSchema = createInsertSchema(magicLinkTokens).pick({
  email: true,
}).extend({
  email: z.string().email().transform(email => email.toLowerCase().trim()),
});

export const insertPriceAlertSchema = createInsertSchema(priceAlerts).pick({
  coinId: true,
  coinName: true,
  coinSymbol: true,
  targetPrice: true,
  alertType: true,
}).extend({
  targetPrice: z.string().refine(val => Number(val) > 0, "Target price must be greater than 0"),
  alertType: z.enum(["above", "below"]),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertMagicLinkToken = z.infer<typeof insertMagicLinkTokenSchema>;
export type MagicLinkToken = typeof magicLinkTokens.$inferSelect;
export type InsertPriceAlert = z.infer<typeof insertPriceAlertSchema>;
export type PriceAlert = typeof priceAlerts.$inferSelect;
