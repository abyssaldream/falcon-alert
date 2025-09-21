import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, Mail, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface AuthPageProps {
  onSubmit?: (email: string) => void;
}

export default function AuthPage({ onSubmit }: AuthPageProps) {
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
      {/* Header */}
      <header className="border-b border-border">
        <div className="container max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <Bell className="w-4 h-4 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">
              Falcon Alert
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Hero Text */}
            <div className="text-center mb-6">
              <h2 className="text-3xl font-semibold text-foreground mb-3">
                Never miss a price move
              </h2>
              <p className="text-muted-foreground text-lg">
                Get instant alerts when your favorite cryptocurrencies cross your target prices
              </p>
            </div>

            {/* Free Benefits Highlight */}
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
              <h3 className="text-lg font-semibold text-foreground mb-3 text-center">
                🎉 Start Free Today!
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                  <span>1 free price alert to get started</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                  <span>Email notifications included</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                  <span>Access to 777+ cryptocurrencies</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                  <span>No credit card required</span>
                </li>
              </ul>
            </div>

            {/* Auth Card */}
            <Card>
              <CardHeader className="text-center pb-4">
                <CardTitle>Get Started</CardTitle>
                <CardDescription>
                  {isEmailSent 
                    ? "Check your email for the magic link to sign in"
                    : "Enter your email to receive a secure sign-in link"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!isEmailSent ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Input
                        type="email"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        data-testid="input-email"
                        className="text-base"
                      />
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full gap-2"
                      disabled={isLoading || !email}
                      data-testid="button-send-magic-link"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4" />
                          Send Magic Link
                        </>
                      )}
                    </Button>
                  </form>
                ) : (
                  <motion.div 
                    className="text-center py-8"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Mail className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Magic link sent to <strong className="text-foreground">{email}</strong>
                    </p>
                    <Button 
                      variant="ghost" 
                      onClick={() => setIsEmailSent(false)}
                      data-testid="button-back"
                      className="gap-2"
                    >
                      <ArrowRight className="w-4 h-4 rotate-180" />
                      Try different email
                    </Button>
                  </motion.div>
                )}
              </CardContent>
            </Card>

            {/* Features */}
            <div className="mt-12 space-y-4">
              <div className="flex items-start gap-3 text-sm">
                <div className="w-5 h-5 bg-chart-1/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 bg-chart-1 rounded-full" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Instant Notifications</p>
                  <p className="text-muted-foreground">Get alerts via email and SMS when prices cross your targets</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <div className="w-5 h-5 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                </div>
                <div>
                  <p className="font-medium text-foreground">777+ Cryptocurrencies</p>
                  <p className="text-muted-foreground">Track all major coins powered by CoinGecko data</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <div className="w-5 h-5 bg-chart-2/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 bg-chart-2 rounded-full" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Ultra Fast & Reliable</p>
                  <p className="text-muted-foreground">60-second price checks with smart deduplication</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}