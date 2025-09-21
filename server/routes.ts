import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || process.env.TESTING_STRIPE_SECRET_KEY;
if (!stripeSecretKey) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY or TESTING_STRIPE_SECRET_KEY');
}
const stripe = new Stripe(stripeSecretKey);

export async function registerRoutes(app: Express): Promise<Server> {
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
