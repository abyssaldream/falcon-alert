import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, ArrowRight, Zap, Target, Smartphone, Rocket } from "lucide-react";
import { motion } from "framer-motion";
import FalconLogo from "./FalconLogo";
import Navigation from "./Navigation";

interface AuthPageProps {
  onSubmit?: (email: string) => void;
  user?: { email: string };
  onLogout?: () => void;
}

export default function AuthPage({ onSubmit, user, onLogout }: AuthPageProps) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    
    // Simulate email sending
    setTimeout(() => {
      setIsLoading(false);
      setIsEmailSent(true);
      onSubmit?.(email);
      console.log('Magic link sent to:', email);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation user={user} onLogout={onLogout} />
      
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <FalconLogo className="w-16 h-16" />
            </div>

            {/* Hero Text */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4" data-testid="hero-title">
                Never Miss a Crypto Move Again
              </h1>
              <h2 className="text-xl text-muted-foreground mb-6" data-testid="hero-subtitle">
                Lightning-fast price alerts for 1,000+ cryptocurrencies
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Crypto moves 24/7. Set your buy/sell targets and get instant email & SMS alerts 
                the moment your prices hit. No charts to watch, no FOMO, just precision timing.
              </p>
            </div>

            {/* Key Benefits */}
            <div className="space-y-4 mb-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 text-center">
                  <div className="w-8 h-8 mx-auto mb-2 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Zap className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-sm font-medium text-foreground mb-1" data-testid="benefit-lightning-fast">Lightning Fast</div>
                  <div className="text-xs text-muted-foreground">Alerts in under 30 seconds</div>
                </div>
                <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 text-center">
                  <div className="w-8 h-8 mx-auto mb-2 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Target className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-sm font-medium text-foreground mb-1" data-testid="benefit-precision-targets">Precision Targets</div>
                  <div className="text-xs text-muted-foreground">Set exact buy/sell prices</div>
                </div>
                <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 text-center">
                  <div className="w-8 h-8 mx-auto mb-2 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Smartphone className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-sm font-medium text-foreground mb-1" data-testid="benefit-multi-channel">Multi-Channel</div>
                  <div className="text-xs text-muted-foreground">Email & SMS notifications</div>
                </div>
              </div>
              
              <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30 rounded-lg p-4">
                <div className="flex items-center justify-center gap-2 text-sm">
                  <div className="flex items-center gap-1">
                    <Rocket className="w-3 h-3 text-green-600 dark:text-green-400" />
                    <span className="text-green-600 dark:text-green-400 font-medium">Join thousands of traders</span>
                  </div>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-green-600 dark:text-green-400 font-medium">Start FREE</span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-green-600 dark:text-green-400 font-medium">No credit card</span>
                </div>
              </div>
            </div>

            {/* Auth Card */}
            <Card className="bg-background/50">
              <CardContent className="pt-6">
                {!isEmailSent ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      data-testid="input-email"
                      className="text-base h-12"
                    />
                    <Button 
                      type="submit" 
                      className="w-full h-12 text-base gap-2"
                      disabled={isLoading || !email}
                      data-testid="button-send-magic-link"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          Sending magic link...
                        </>
                      ) : (
                        <>
                          <Mail className="w-5 h-5" />
                          Send me my magic link
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      No password required • Instant access • Free 1 alert included
                    </p>
                  </form>
                ) : (
                  <motion.div 
                    className="py-8"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Mail className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Check your email</h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      We sent a magic link to <strong className="text-foreground">{email}</strong>
                    </p>
                    <Button 
                      variant="ghost" 
                      onClick={() => setIsEmailSent(false)}
                      data-testid="button-back"
                      className="gap-2"
                    >
                      <ArrowRight className="w-4 h-4 rotate-180" />
                      Use different email
                    </Button>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}