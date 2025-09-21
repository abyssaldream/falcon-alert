import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import Stripe from "stripe";
import { insertMagicLinkTokenSchema } from "@shared/schema";
import { randomBytes, createHash } from "node:crypto";
import sgMail from "@sendgrid/mail";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || process.env.TESTING_STRIPE_SECRET_KEY;
if (!stripeSecretKey) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY or TESTING_STRIPE_SECRET_KEY');
}
const stripe = new Stripe(stripeSecretKey);

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Simple rate limiting store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

function isRateLimited(key: string, maxRequests = 3, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(key);
  
  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
    return false;
  }
  
  if (record.count >= maxRequests) {
    return true;
  }
  
  record.count++;
  return false;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Magic Link Authentication Routes
  
  // Send magic link to email
  app.post("/api/auth/send-magic-link", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }
      
      // Rate limiting by IP and email
      const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
      const emailKey = `email:${email.toLowerCase().trim()}`;
      const ipKey = `ip:${clientIp}`;
      
      if (isRateLimited(emailKey, 3, 15 * 60 * 1000) || isRateLimited(ipKey, 5, 15 * 60 * 1000)) {
        return res.status(429).json({ 
          error: "Too many requests. Please wait before requesting another magic link." 
        });
      }
      
      // Validate email format
      const validationResult = insertMagicLinkTokenSchema.safeParse({ email });
      if (!validationResult.success) {
        return res.status(400).json({ error: "Invalid email format" });
      }
      
      const normalizedEmail = validationResult.data.email;
      
      // Generate secure token
      const token = randomBytes(32).toString('hex');
      const tokenHash = createHash('sha256').update(token).digest('hex');
      
      // Token expires in 15 minutes
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      
      // Check if user exists
      const existingUser = await storage.getUserByEmail(normalizedEmail);
      
      // Create magic link token
      await storage.createMagicLinkToken({
        email: normalizedEmail,
        tokenHash,
        expiresAt,
        userId: existingUser?.id
      });
      
      // Create magic link URL with trusted base URL
      const baseUrl = process.env.APP_URL || 'http://localhost:5000';
      const magicLink = `${baseUrl}/verify?token=${token}&email=${encodeURIComponent(normalizedEmail)}`;
      
      // Send email via SendGrid
      if (process.env.SENDGRID_API_KEY) {
        const msg = {
          to: normalizedEmail,
          from: 'noreply@falcon-alert.com', // Replace with your verified sender
          subject: 'Your Falcon Alert sign-in link',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: linear-gradient(135deg, #8C52FF 0%, #6B46C1 100%); padding: 40px 20px; text-align: center; border-radius: 8px 8px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 24px;">Falcon Alert</h1>
                <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your crypto price alerts</p>
              </div>
              <div style="background: white; padding: 40px 20px; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb;">
                <h2 style="color: #1f2937; margin: 0 0 20px 0;">Sign in to your account</h2>
                <p style="color: #6b7280; margin: 0 0 30px 0;">Click the button below to securely sign in to your Falcon Alert account.</p>
                
                <div style="text-align: center; margin: 40px 0;">
                  <a href="${magicLink}" style="background: #8C52FF; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">
                    Sign In to Falcon Alert
                  </a>
                </div>
                
                <p style="color: #9ca3af; font-size: 14px; margin: 30px 0 0 0;">
                  This link will expire in 15 minutes. If you didn't request this, you can safely ignore this email.
                </p>
                
                <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                  Falcon Alert - Never miss a crypto move again
                </p>
              </div>
            </div>
          `
        };
        
        await sgMail.send(msg);
      } else {
        console.log('SendGrid not configured. Magic link would be:', magicLink);
      }
      
      res.json({ 
        success: true, 
        message: "If an account exists with this email, you'll receive a sign-in link shortly."
      });
      
    } catch (error: any) {
      console.error('Error sending magic link:', error);
      res.status(500).json({ error: "Failed to send magic link" });
    }
  });
  
  // Verify magic link and create/authenticate user
  app.post("/api/auth/verify-magic-link", async (req, res) => {
    try {
      const { token, email } = req.body;
      
      if (!token || !email) {
        return res.status(400).json({ error: "Token and email are required" });
      }
      
      // Hash the token for lookup
      const tokenHash = createHash('sha256').update(token).digest('hex');
      const normalizedEmail = email.toLowerCase().trim();
      
      // Get token first to validate without consuming
      const magicLinkToken = await storage.getTokenByHash(tokenHash);
      
      if (!magicLinkToken || magicLinkToken.email !== normalizedEmail) {
        return res.status(400).json({ error: "Invalid or expired magic link" });
      }
      
      // Now consume the token since validation passed
      const consumedToken = await storage.consumeToken(tokenHash);
      
      if (!consumedToken) {
        return res.status(400).json({ error: "Magic link has already been used" });
      }
      
      let user;
      
      if (magicLinkToken.userId) {
        // Existing user - just get their data
        user = await storage.getUser(magicLinkToken.userId);
      } else {
        // New user - create account
        user = await storage.createUser({ email: magicLinkToken.email });
      }
      
      if (!user) {
        return res.status(500).json({ error: "Failed to create or retrieve user" });
      }
      
      // TODO: Create session/JWT token here for persistent auth
      // For now, just return user data
      
      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          isSubscribed: user.isSubscribed
        }
      });
      
    } catch (error: any) {
      console.error('Error verifying magic link:', error);
      res.status(500).json({ error: "Failed to verify magic link" });
    }
  });
  
  // Get current user (placeholder for session-based auth)
  app.get("/api/auth/me", async (req, res) => {
    // TODO: Implement session/JWT verification
    res.status(401).json({ error: "Not authenticated" });
  });
  
  // Logout
  app.post("/api/auth/logout", async (req, res) => {
    // TODO: Implement session cleanup
    res.json({ success: true });
  });
  // Stripe checkout session for Pro plan subscriptions
  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const { priceId, planName, billingPeriod } = req.body;
      
      if (!priceId || !planName || !billingPeriod) {
        return res.status(400).json({ error: "Missing required parameters" });
      }

      // For now, we'll create a checkout session without requiring authentication
      // In a real app, you'd want to authenticate the user first
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${req.headers.origin}/dashboard?success=true`,
        cancel_url: `${req.headers.origin}/pricing?canceled=true`,
        metadata: {
          planName,
          billingPeriod,
        },
      });

      res.json({ sessionId: session.id });
    } catch (error: any) {
      console.error('Error creating checkout session:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Webhook endpoint for Stripe events (optional for basic functionality)
  app.post('/api/stripe-webhook', express.raw({type: 'application/json'}), (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    let event;

    try {
      // Note: STRIPE_WEBHOOK_SECRET would need to be configured for production
      if (process.env.STRIPE_WEBHOOK_SECRET) {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
      } else {
        console.log('Webhook secret not configured, skipping verification');
        return res.status(200).json({received: true});
      }
    } catch (err: any) {
      console.log('Webhook signature verification failed.', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        console.log('Checkout session completed:', session.id);
        // TODO: Create user account, send welcome email, etc.
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({received: true});
  });

  const httpServer = createServer(app);

  return httpServer;
}
