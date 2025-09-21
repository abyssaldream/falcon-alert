import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { loadStripe } from '@stripe/stripe-js';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, Zap, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import Navigation from "./Navigation";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface CheckoutPageProps {
  user?: { email: string };
  onLogout?: () => void;
}

export default function CheckoutPage({ user, onLogout }: CheckoutPageProps) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const planType = urlParams.get('plan') || 'monthly';
  const success = urlParams.get('success');
  const canceled = urlParams.get('canceled');

  // Plan configuration - these would be your actual Stripe Price IDs
  const planConfig = {
    monthly: {
      name: "Falcon Alert Pro - Monthly",
      price: "$1.99",
      period: "per month",
      priceId: "price_monthly_pro", // Replace with your actual Stripe Price ID
      billingPeriod: "monthly"
    },
    yearly: {
      name: "Falcon Alert Pro - Yearly", 
      price: "$11.99",
      period: "per year",
      savings: "50% OFF",
      priceId: "price_yearly_pro", // Replace with your actual Stripe Price ID
      billingPeriod: "yearly"
    }
  };

  const selectedPlan = planConfig[planType as keyof typeof planConfig] || planConfig.monthly;

  const features = [
    "Unlimited price alerts",
    "Email & SMS notifications",
    "Advanced coin search",
    "Priority Support",
    "Alert History"
  ];

  useEffect(() => {
    if (success) {
      toast({
        title: "Payment Successful!",
        description: "Welcome to Falcon Alert Pro! Your subscription is now active.",
      });
    }
    if (canceled) {
      toast({
        title: "Payment Canceled",
        description: "Your payment was canceled. No charges were made.",
        variant: "destructive",
      });
    }
  }, [success, canceled, toast]);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const stripe = await stripePromise;
      
      if (!stripe) {
        throw new Error('Stripe failed to initialize');
      }

      // Create checkout session
      const response = await apiRequest("POST", "/api/create-checkout-session", {
        priceId: selectedPlan.priceId,
        planName: selectedPlan.name,
        billingPeriod: selectedPlan.billingPeriod,
      });

      const data = await response.json();
      const { sessionId } = data;

      // Redirect to Stripe Checkout
      const result = await stripe.redirectToCheckout({
        sessionId: sessionId,
      });

      if (result.error) {
        throw new Error(result.error.message);
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast({
        title: "Checkout Error",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={user} onLogout={onLogout} />
      
      <main className="container max-w-4xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => setLocation('/pricing')}
            className="mb-8"
            data-testid="button-back-to-pricing"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Pricing
          </Button>

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Complete Your Purchase
            </h1>
            <p className="text-xl text-muted-foreground">
              You're one step away from unlimited crypto alerts
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Plan Summary */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="h-fit">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Zap className="w-5 h-5 text-primary" />
                    </div>
                    {selectedPlan.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-foreground">
                      {selectedPlan.price}
                    </span>
                    <span className="text-muted-foreground">
                      {selectedPlan.period}
                    </span>
{'savings' in selectedPlan && selectedPlan.savings && (
                      <Badge className="bg-green-600 text-white ml-2">
                        {selectedPlan.savings}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-foreground">What's included:</h3>
                    <ul className="space-y-3">
                      {features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <div className="w-5 h-5 bg-green-600/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                            <CheckCircle className="w-3 h-3 text-green-600" />
                          </div>
                          <span className="text-sm text-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Checkout Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Secure Checkout</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Powered by Stripe - Your payment information is secure and encrypted
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <h4 className="font-medium text-foreground mb-2">Order Summary</h4>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">
                          {selectedPlan.name}
                        </span>
                        <span className="font-medium text-foreground">
                          {selectedPlan.price}
                        </span>
                      </div>
                      {'savings' in selectedPlan && selectedPlan.savings && (
                        <div className="flex justify-between items-center mt-2 text-sm">
                          <span className="text-green-600">Yearly Discount</span>
                          <span className="text-green-600 font-medium">
                            {selectedPlan.savings}
                          </span>
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={handleCheckout}
                      disabled={loading}
                      size="lg"
                      className="w-full"
                      data-testid="button-checkout"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          Subscribe Now
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-muted-foreground text-center">
                      By subscribing, you agree to our Terms of Service and Privacy Policy.
                      Cancel anytime from your account dashboard.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}