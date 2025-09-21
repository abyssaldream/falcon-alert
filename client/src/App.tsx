import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import AuthPage from "@/components/AuthPage";
import Dashboard from "@/components/Dashboard";
import PricingPage from "@/components/PricingPage";
import BlogPage from "@/components/BlogPage";
import CheckoutPage from "@/components/CheckoutPage";
import ThemeToggle from "@/components/ThemeToggle";
import NotFound from "@/pages/not-found";

interface User {
  email: string;
}

function Router() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session with persistent authentication
    const checkAuth = async () => {
      setIsLoading(true);
      
      // Check if user was previously authenticated with persistent storage
      const savedUser = localStorage.getItem('falcon-user');
      const authTimestamp = localStorage.getItem('falcon-auth-timestamp');
      
      if (savedUser && authTimestamp) {
        // User remains authenticated permanently until manual logout
        setUser(JSON.parse(savedUser));
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = async (email: string) => {
    // todo: remove mock functionality - replace with real Supabase magic link auth
    console.log('Magic link authentication for:', email);
    
    // Simulate successful authentication
    setTimeout(() => {
      const newUser = { email };
      setUser(newUser);
      // Store user data and authentication timestamp for persistent login
      localStorage.setItem('falcon-user', JSON.stringify(newUser));
      localStorage.setItem('falcon-auth-timestamp', Date.now().toString());
    }, 2000); // Simulate user clicking magic link
  };

  const handleLogout = () => {
    setUser(null);
    // Clear all authentication data on manual logout
    localStorage.removeItem('falcon-user');
    localStorage.removeItem('falcon-auth-timestamp');
    console.log('User logged out');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading Falcon Alert...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {!user ? (
        <motion.div
          key="auth"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.3 }}
        >
          <Switch>
            <Route path="/" component={() => <AuthPage onSubmit={handleLogin} user={user || undefined} onLogout={handleLogout} />} />
            <Route path="/pricing" component={() => <PricingPage onLogout={handleLogout} />} />
            <Route path="/checkout" component={() => <CheckoutPage onLogout={handleLogout} />} />
            <Route path="/blog" component={() => <BlogPage onLogout={handleLogout} />} />
            <Route component={NotFound} />
          </Switch>
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Switch>
            <Route path="/" component={() => <Dashboard user={user} onLogout={handleLogout} />} />
            <Route path="/dashboard" component={() => <Dashboard user={user} onLogout={handleLogout} />} />
            <Route path="/pricing" component={() => <PricingPage user={user} onLogout={handleLogout} />} />
            <Route path="/checkout" component={() => <CheckoutPage user={user} onLogout={handleLogout} />} />
            <Route path="/blog" component={() => <BlogPage user={user} onLogout={handleLogout} />} />
            <Route component={NotFound} />
          </Switch>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="fixed top-4 right-4 z-50">
          <ThemeToggle />
        </div>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
