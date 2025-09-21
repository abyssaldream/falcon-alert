import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import AuthPage from "@/components/AuthPage";
import Dashboard from "@/components/Dashboard";
import PricingPage from "@/components/PricingPage";
import BlogPage from "@/components/BlogPage";
import CheckoutPage from "@/components/CheckoutPage";
import VerifyMagicLink from "@/components/VerifyMagicLink";
import CryptoTestPage from "@/pages/CryptoTestPage";
import ThemeToggle from "@/components/ThemeToggle";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isLoading, logout, sendMagicLink } = useAuth();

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
            <Route path="/" component={() => <AuthPage onSubmit={sendMagicLink} user={user || undefined} onLogout={logout} />} />
            <Route path="/verify" component={VerifyMagicLink} />
            <Route path="/test-crypto" component={CryptoTestPage} />
            <Route path="/pricing" component={() => <PricingPage onLogout={logout} />} />
            <Route path="/checkout" component={() => <CheckoutPage onLogout={logout} />} />
            <Route path="/blog" component={() => <BlogPage onLogout={logout} />} />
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
            <Route path="/" component={() => <Dashboard user={user} onLogout={logout} />} />
            <Route path="/dashboard" component={() => <Dashboard user={user} onLogout={logout} />} />
            <Route path="/pricing" component={() => <PricingPage user={user} onLogout={logout} />} />
            <Route path="/checkout" component={() => <CheckoutPage user={user} onLogout={logout} />} />
            <Route path="/blog" component={() => <BlogPage user={user} onLogout={logout} />} />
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
        <AuthProvider>
          <div className="fixed top-4 right-4 z-50">
            <ThemeToggle />
          </div>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
