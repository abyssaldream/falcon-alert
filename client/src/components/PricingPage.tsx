import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Check, Bell, Zap, Star } from "lucide-react";
import { motion } from "framer-motion";
import Navigation from "./Navigation";

interface PricingPageProps {
  user?: { email: string };
  onLogout?: () => void;
}

const plans = {
  monthly: [
    {
      name: "Starter",
      price: "Free",
      description: "Perfect for trying out Falcon Alert",
      features: [
        "1 price alert",
        "Email notifications", 
        "Basic coin search",
        "Community support"
      ],
      popular: false,
      cta: "Get Started",
      icon: Bell
    },
    {
      name: "Pro",
      price: "$1.99",
      period: "per month",
      description: "Everything you need for serious crypto tracking",
      features: [
        "Unlimited price alerts",
        "Email & SMS notifications",
        "Advanced coin search",
        "Priority Support",
        "Alert History"
      ],
      popular: true,
      cta: "Get Started",
      icon: Zap
    }
  ],
  yearly: [
    {
      name: "Starter", 
      price: "Free",
      description: "Perfect for trying out Falcon Alert",
      features: [
        "1 price alert",
        "Email notifications",
        "Basic coin search", 
        "Community support"
      ],
      popular: false,
      cta: "Get Started",
      icon: Bell
    },
    {
      name: "Pro",
      price: "$11.99", 
      period: "per year",
      savings: "50% OFF",
      description: "Everything you need for serious crypto tracking",
      features: [
        "Unlimited price alerts",
        "Email & SMS notifications", 
        "Advanced coin search",
        "Priority Support",
        "Alert History"
      ],
      popular: true,
      cta: "Get Started",
      icon: Zap
    }
  ]
};

export default function PricingPage({ user, onLogout }: PricingPageProps) {
  const [isYearly, setIsYearly] = useState(false);
  
  const currentPlans = isYearly ? plans.yearly : plans.monthly;

  const handlePlanSelect = (planName: string) => {
    if (planName === 'Starter') {
      console.log('Starter plan selected - no payment needed');
      // TODO: Create free account
      return;
    }
    
    // For Pro plan, redirect to checkout with billing period
    const billingPeriod = isYearly ? 'yearly' : 'monthly';
    window.location.href = `/checkout?plan=${billingPeriod}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={user} onLogout={onLogout} />
      
      <main className="container max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Pricing
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Choose the best plan for you. Start free and upgrade when you need more alerts.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={`text-sm font-medium ${!isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>
              Monthly
            </span>
            <div className="relative">
              <Switch
                checked={isYearly}
                onCheckedChange={setIsYearly}
                data-testid="switch-billing-period"
                className="data-[state=checked]:bg-primary scale-110"
              />
              {isYearly && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.5, 1, 0.5, 1] }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="absolute inset-0 pointer-events-none"
                >
                  <Zap className="w-3 h-3 text-yellow-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                </motion.div>
              )}
            </div>
            <span className={`text-sm font-medium ${isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>
              Yearly
            </span>
            <div className="w-20 flex justify-center">
              {isYearly && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  <Badge variant="default" className="bg-green-600 text-white">
                    <Star className="w-3 h-3 mr-1" />
                    50% OFF
                  </Badge>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {currentPlans.map((plan, index) => {
            const IconComponent = plan.icon;
            
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative"
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <Badge className="bg-primary text-primary-foreground px-4 py-1 text-sm font-medium">
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                <Card className={`h-full hover-elevate transition-all duration-300 ${
                  plan.popular ? 'ring-2 ring-primary/20 shadow-lg' : ''
                }`}>
                  <CardHeader className="text-center pb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                    <div className="py-4">
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-4xl font-bold text-foreground">
                          {plan.price}
                        </span>
                        {plan.period && (
                          <span className="text-muted-foreground text-sm">
                            {plan.period}
                          </span>
                        )}
                      </div>
                      {(plan as any).savings && (
                        <div className="mt-2">
                          <Badge variant="outline" className="text-green-600 border-green-600/20 bg-green-600/10">
                            {(plan as any).savings}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {plan.description}
                    </p>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    <ul className="space-y-3">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start gap-3">
                          <div className="w-5 h-5 bg-green-600/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="w-3 h-3 text-green-600" />
                          </div>
                          <span className="text-sm text-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    
                    <Button
                      className="w-full"
                      variant={plan.popular ? "default" : "outline"}
                      size="lg"
                      onClick={() => handlePlanSelect(plan.name)}
                      data-testid={`button-select-${plan.name.toLowerCase()}`}
                    >
                      {plan.cta}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-20"
        >
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="item-1" className="border border-border rounded-lg px-6 py-2">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="text-lg font-semibold text-foreground">
                    How do price alerts work?
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  We monitor cryptocurrency prices every 60 seconds using CoinGecko data. When your target price is reached, you'll get instant notifications via email and SMS. Our system is designed for reliability, ensuring you never miss important price movements.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2" className="border border-border rounded-lg px-6 py-2">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="text-lg font-semibold text-foreground">
                    Can I change plans anytime?
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  Yes! You can upgrade, downgrade, or cancel your subscription at any time. Changes take effect at your next billing cycle. There are no long-term commitments or hidden fees.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" className="border border-border rounded-lg px-6 py-2">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="text-lg font-semibold text-foreground">
                    Which cryptocurrencies are supported?
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  We support over 1,000 cryptocurrencies tracked by CoinGecko, including Bitcoin, Ethereum, and all major altcoins. Our database is constantly updated to include new tokens and coins as they become available.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4" className="border border-border rounded-lg px-6 py-2">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="text-lg font-semibold text-foreground">
                    Is there a free trial?
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  Yes! Start with our free plan that includes 1 price alert. Pro plans include a 7-day free trial with unlimited alerts. No credit card required to get started.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5" className="border border-border rounded-lg px-6 py-2">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="text-lg font-semibold text-foreground">
                    How reliable are the notifications?
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  Our notification system has a 99.9% delivery rate. We use multiple channels (email and SMS) and redundant systems to ensure you receive alerts promptly. All notifications are sent within seconds of price targets being hit.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6" className="border border-border rounded-lg px-6 py-2">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="text-lg font-semibold text-foreground">
                    Can I set multiple alerts for the same coin?
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  Absolutely! With our Pro plan, you can set unlimited alerts for any coin, including multiple price targets for the same cryptocurrency. This is perfect for implementing complex trading strategies.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </motion.div>
      </main>
    </div>
  );
}