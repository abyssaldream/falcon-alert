import { type User, type InsertUser, type PriceAlert, type InsertPriceAlert } from "@shared/schema";
import { randomUUID } from "crypto";

// Storage interface for users and price alerts
export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserSubscription(id: string, isSubscribed: boolean, stripeCustomerId?: string): Promise<User | undefined>;
  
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

  constructor() {
    this.users = new Map();
    this.priceAlerts = new Map();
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
}

export const storage = new MemStorage();
