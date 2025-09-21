import { type User, type InsertUser, type PriceAlert, type InsertPriceAlert, type MagicLinkToken, type InsertMagicLinkToken } from "@shared/schema";
import { randomUUID } from "node:crypto";

// Storage interface for users, magic link tokens, and price alerts
export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserSubscription(id: string, isSubscribed: boolean, stripeCustomerId?: string): Promise<User | undefined>;
  
  // Magic link token methods
  createMagicLinkToken(tokenData: { email: string; tokenHash: string; expiresAt: Date; userId?: string }): Promise<MagicLinkToken>;
  getTokenByHash(tokenHash: string): Promise<MagicLinkToken | undefined>;
  getValidTokenByHash(tokenHash: string): Promise<MagicLinkToken | undefined>;
  consumeToken(tokenHash: string): Promise<MagicLinkToken | undefined>;
  cleanupExpiredTokens(): Promise<void>;
  
  // Price alert methods
  createPriceAlert(alert: InsertPriceAlert & { userId: string }): Promise<PriceAlert>;
  getUserPriceAlerts(userId: string): Promise<PriceAlert[]>;
  getActivePriceAlerts(): Promise<PriceAlert[]>;
  updatePriceAlert(id: string, updates: Partial<PriceAlert>): Promise<PriceAlert | undefined>;
  deletePriceAlert(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private priceAlerts: Map<string, PriceAlert>;
  private magicLinkTokens: Map<string, MagicLinkToken>;

  constructor() {
    this.users = new Map();
    this.priceAlerts = new Map();
    this.magicLinkTokens = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      isSubscribed: false,
      stripeCustomerId: null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserSubscription(id: string, isSubscribed: boolean, stripeCustomerId?: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { 
      ...user, 
      isSubscribed, 
      stripeCustomerId: stripeCustomerId || user.stripeCustomerId 
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Price alert methods
  async createPriceAlert(alertData: InsertPriceAlert & { userId: string }): Promise<PriceAlert> {
    const id = randomUUID();
    const alert: PriceAlert = {
      ...alertData,
      id,
      isActive: true,
      isTriggered: false,
      createdAt: new Date(),
      triggeredAt: null
    };
    this.priceAlerts.set(id, alert);
    return alert;
  }

  async getUserPriceAlerts(userId: string): Promise<PriceAlert[]> {
    return Array.from(this.priceAlerts.values()).filter(
      (alert) => alert.userId === userId
    );
  }

  async getActivePriceAlerts(): Promise<PriceAlert[]> {
    return Array.from(this.priceAlerts.values()).filter(
      (alert) => alert.isActive && !alert.isTriggered
    );
  }

  async updatePriceAlert(id: string, updates: Partial<PriceAlert>): Promise<PriceAlert | undefined> {
    const alert = this.priceAlerts.get(id);
    if (!alert) return undefined;
    
    const updatedAlert = { ...alert, ...updates };
    this.priceAlerts.set(id, updatedAlert);
    return updatedAlert;
  }

  async deletePriceAlert(id: string): Promise<boolean> {
    return this.priceAlerts.delete(id);
  }

  // Magic link token methods
  async createMagicLinkToken(tokenData: { email: string; tokenHash: string; expiresAt: Date; userId?: string }): Promise<MagicLinkToken> {
    const id = randomUUID();
    const token: MagicLinkToken = {
      id,
      userId: tokenData.userId || null,
      tokenHash: tokenData.tokenHash,
      email: tokenData.email,
      expiresAt: tokenData.expiresAt,
      consumedAt: null,
      createdAt: new Date()
    };
    this.magicLinkTokens.set(tokenData.tokenHash, token);
    return token;
  }

  async getTokenByHash(tokenHash: string): Promise<MagicLinkToken | undefined> {
    return this.magicLinkTokens.get(tokenHash);
  }

  async getValidTokenByHash(tokenHash: string): Promise<MagicLinkToken | undefined> {
    const token = this.magicLinkTokens.get(tokenHash);
    if (!token || token.consumedAt || token.expiresAt < new Date()) {
      return undefined;
    }
    return token;
  }

  async consumeToken(tokenHash: string): Promise<MagicLinkToken | undefined> {
    const token = this.magicLinkTokens.get(tokenHash);
    if (!token || token.consumedAt || token.expiresAt < new Date()) {
      return undefined;
    }
    
    const consumedToken = { ...token, consumedAt: new Date() };
    this.magicLinkTokens.set(tokenHash, consumedToken);
    return consumedToken;
  }

  async cleanupExpiredTokens(): Promise<void> {
    const now = new Date();
    const tokensToDelete: string[] = [];
    this.magicLinkTokens.forEach((token, hash) => {
      if (token.expiresAt < now) {
        tokensToDelete.push(hash);
      }
    });
    tokensToDelete.forEach(hash => this.magicLinkTokens.delete(hash));
  }
}

// Now create a database-backed storage implementation
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { users, priceAlerts, magicLinkTokens } from "@shared/schema";
import { eq, and, lt, gt, isNull } from "drizzle-orm";

export class PgStorage implements IStorage {
  private db;

  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL environment variable is required");
    }
    try {
      const sql = neon(databaseUrl);
      this.db = drizzle(sql);
    } catch (error) {
      throw new Error(`Failed to initialize database connection: ${error}`);
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const normalizedEmail = email.toLowerCase().trim();
    const result = await this.db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    return result[0] || undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const userData = { ...user, id: randomUUID() };
    const result = await this.db.insert(users).values(userData).returning();
    return result[0];
  }

  async updateUserSubscription(id: string, isSubscribed: boolean, stripeCustomerId?: string): Promise<User | undefined> {
    const updateData: any = { isSubscribed };
    if (stripeCustomerId !== undefined) {
      updateData.stripeCustomerId = stripeCustomerId;
    }
    
    const result = await this.db.update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return result[0] || undefined;
  }

  // Magic link token methods
  async createMagicLinkToken(tokenData: { email: string; tokenHash: string; expiresAt: Date; userId?: string }): Promise<MagicLinkToken> {
    const tokenPayload = {
      id: randomUUID(),
      userId: tokenData.userId || null,
      tokenHash: tokenData.tokenHash,
      email: tokenData.email,
      expiresAt: tokenData.expiresAt,
    };
    const result = await this.db.insert(magicLinkTokens).values(tokenPayload).returning();
    return result[0];
  }

  async getTokenByHash(tokenHash: string): Promise<MagicLinkToken | undefined> {
    const result = await this.db.select().from(magicLinkTokens)
      .where(eq(magicLinkTokens.tokenHash, tokenHash))
      .limit(1);
    return result[0] || undefined;
  }

  async getValidTokenByHash(tokenHash: string): Promise<MagicLinkToken | undefined> {
    const result = await this.db.select().from(magicLinkTokens)
      .where(and(
        eq(magicLinkTokens.tokenHash, tokenHash),
        isNull(magicLinkTokens.consumedAt),
        gt(magicLinkTokens.expiresAt, new Date())
      ))
      .limit(1);
    return result[0] || undefined;
  }

  async consumeToken(tokenHash: string): Promise<MagicLinkToken | undefined> {
    const result = await this.db.update(magicLinkTokens)
      .set({ consumedAt: new Date() })
      .where(and(
        eq(magicLinkTokens.tokenHash, tokenHash),
        isNull(magicLinkTokens.consumedAt),
        gt(magicLinkTokens.expiresAt, new Date())
      ))
      .returning();
    return result[0] || undefined;
  }

  async cleanupExpiredTokens(): Promise<void> {
    await this.db.delete(magicLinkTokens)
      .where(lt(magicLinkTokens.expiresAt, new Date()));
  }

  // Price alert methods
  async createPriceAlert(alertData: InsertPriceAlert & { userId: string }): Promise<PriceAlert> {
    const alertPayload = { ...alertData, id: randomUUID() };
    const result = await this.db.insert(priceAlerts).values(alertPayload).returning();
    return result[0];
  }

  async getUserPriceAlerts(userId: string): Promise<PriceAlert[]> {
    return await this.db.select().from(priceAlerts)
      .where(eq(priceAlerts.userId, userId))
      .orderBy(priceAlerts.createdAt);
  }

  async getActivePriceAlerts(): Promise<PriceAlert[]> {
    return await this.db.select().from(priceAlerts)
      .where(and(
        eq(priceAlerts.isActive, true),
        eq(priceAlerts.isTriggered, false)
      ));
  }

  async updatePriceAlert(id: string, updates: Partial<PriceAlert>): Promise<PriceAlert | undefined> {
    const result = await this.db.update(priceAlerts)
      .set(updates)
      .where(eq(priceAlerts.id, id))
      .returning();
    return result[0] || undefined;
  }

  async deletePriceAlert(id: string): Promise<boolean> {
    const result = await this.db.delete(priceAlerts)
      .where(eq(priceAlerts.id, id))
      .returning();
    return result.length > 0;
  }
}

// Use database storage in production, memory storage for testing
export const storage: IStorage = process.env.NODE_ENV === 'test' ? new MemStorage() : new PgStorage();
