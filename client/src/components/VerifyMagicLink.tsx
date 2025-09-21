import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Loader2, ArrowRight } from "lucide-react";
import FalconLogo from "./FalconLogo";
import { useAuth } from "@/contexts/AuthContext";

interface VerificationState {
  status: 'loading' | 'success' | 'error';
  message: string;
  user?: {
    id: string;
    email: string;
    isSubscribed: boolean;
  };
}

export default function VerifyMagicLink() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const [state, setState] = useState<VerificationState>({
    status: 'loading',
    message: 'Verifying your magic link...'
  });

  useEffect(() => {
    const verifyToken = async () => {
      try {
        // Get token and email from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        const email = urlParams.get('email');

        if (!token || !email) {
          setState({
            status: 'error',
            message: 'Invalid verification link. Please try requesting a new one.'
          });
          return;
        }

        // Verify the magic link
        const response = await fetch('/api/auth/verify-magic-link', {
          method: 'POST',
          body: JSON.stringify({ token, email }),
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (data.success) {
          setState({
            status: 'success',
            message: data.user.isSubscribed 
              ? 'Welcome back! Redirecting to your dashboard...'
              : 'Account created successfully! Redirecting to your dashboard...',
            user: data.user
          });

          // Update auth context and redirect after a short delay
          login(data.user);
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
        } else {
          setState({
            status: 'error',
            message: 'Failed to verify magic link. Please try again.'
          });
        }
      } catch (error: any) {
        console.error('Verification error:', error);
        setState({
          status: 'error',
          message: error.message || 'Something went wrong. Please try again.'
        });
      }
    };

    verifyToken();
  }, [navigate]);

  const handleReturnHome = () => {
    navigate('/');
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="bg-background/50 backdrop-blur-sm border">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <FalconLogo className="w-16 h-16" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              Falcon Alert
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="flex items-center justify-center">
              {state.status === 'loading' && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Loader2 className="w-8 h-8 text-primary" />
                </motion.div>
              )}
              
              {state.status === 'success' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </motion.div>
              )}
              
              {state.status === 'error' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <XCircle className="w-8 h-8 text-red-600" />
                </motion.div>
              )}
            </div>

            <div className="text-center">
              <p className="text-muted-foreground" data-testid="verification-message">
                {state.message}
              </p>
              
              {state.user && state.status === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mt-4 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30 rounded-lg"
                >
                  <p className="text-sm text-green-700 dark:text-green-400 font-medium">
                    Signed in as {state.user.email}
                  </p>
                  {state.user.isSubscribed && (
                    <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                      Pro subscriber • Unlimited alerts
                    </p>
                  )}
                </motion.div>
              )}
            </div>

            <div className="space-y-3">
              {state.status === 'success' && (
                <Button 
                  onClick={handleGoToDashboard}
                  className="w-full gap-2"
                  data-testid="button-go-dashboard"
                >
                  Go to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}
              
              {state.status === 'error' && (
                <Button 
                  onClick={handleReturnHome}
                  variant="outline"
                  className="w-full"
                  data-testid="button-return-home"
                >
                  Return to Home
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}