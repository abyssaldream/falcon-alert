import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  isSubscribed: boolean("is_subscribed").default(false),
  stripeCustomerId: text("stripe_customer_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const priceAlerts = pgTable("price_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  coinId: text("coin_id").notNull(), // CoinGecko coin ID (e.g., "bitcoin", "ethereum")
  coinName: text("coin_name").notNull(), // Human readable name (e.g., "Bitcoin", "Ethereum")
  coinSymbol: text("coin_symbol").notNull(), // Symbol (e.g., "BTC", "ETH")
  targetPrice: decimal("target_price", { precision: 20, scale: 8 }).notNull(),
  alertType: text("alert_type").notNull(), // "above" or "below"
  isActive: boolean("is_active").default(true),
  isTriggered: boolean("is_triggered").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  triggeredAt: timestamp("triggered_at"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
});

export const insertPriceAlertSchema = createInsertSchema(priceAlerts).pick({
  coinId: true,
  coinName: true,
  coinSymbol: true,
  targetPrice: true,
  alertType: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPriceAlert = z.infer<typeof insertPriceAlertSchema>;
export type PriceAlert = typeof priceAlerts.$inferSelect;
