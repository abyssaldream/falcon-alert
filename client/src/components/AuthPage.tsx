import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, ArrowRight } from "lucide-react";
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
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Falcon Alert
              </h1>
              <h2 className="text-xl text-muted-foreground mb-6">
                Get instant crypto price alerts
              </h2>
              <p className="text-muted-foreground">
                Set your target prices. Get notified instantly via email when they're hit.
              </p>
            </div>

            {/* Simple Benefits */}
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 mb-8">
              <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                <span>✨ Start free</span>
                <span>•</span>
                <span>📧 Email alerts</span>
                <span>•</span>
                <span>🚀 1,000+ coins</span>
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
                          Get started free
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      No password required • Click the link in your email to sign in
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