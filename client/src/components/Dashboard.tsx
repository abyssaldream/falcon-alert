import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Bell, CreditCard, Zap, Users, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import CreateAlertForm from "./CreateAlertForm";
import AlertsList from "./AlertsList";

interface DashboardProps {
  onLogout: () => void;
}

interface PriceAlert {
  id: string;
  coinId: string;
  coinName: string;
  coinSymbol: string;
  targetPrice: string;
  alertType: "above" | "below";
  isActive: boolean;
  isTriggered: boolean;
  createdAt: string;
  triggeredAt?: string;
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const { user } = useAuth();
  
  const { data: alerts = [] } = useQuery<PriceAlert[]>({
    queryKey: ['/api/alerts'],
    staleTime: 30 * 1000, // 30 seconds
  });

  const activeAlerts = alerts.filter(alert => alert.isActive && !alert.isTriggered);
  const triggeredAlerts = alerts.filter(alert => alert.isTriggered);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                <Bell className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">Falcon Alert</h1>
                <p className="text-xs text-muted-foreground">Crypto Price Alerts</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {user && (
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-medium">{user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.isSubscribed ? "Pro User" : "Free User"}
                    </p>
                  </div>
                  {!user.isSubscribed && (
                    <Button size="sm" variant="outline" data-testid="button-upgrade">
                      <Zap className="h-3 w-3 mr-1" />
                      Upgrade
                    </Button>
                  )}
                </div>
              )}
              <Button variant="ghost" size="sm" onClick={onLogout} data-testid="button-logout">
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <main className="container max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Welcome Section */}
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Welcome to Falcon Alert
          </h2>
          <p className="text-muted-foreground">
            Set up cryptocurrency price alerts and never miss important price movements again.
            {!user?.isSubscribed && " Free users can create 1 alert, upgrade to Pro for unlimited alerts."}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center">
                    <Bell className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-foreground" data-testid="text-total-alerts">
                      {alerts.length}
                    </p>
                    <p className="text-sm text-muted-foreground">Total Alerts</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card className="hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-md flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-foreground" data-testid="text-active-alerts">
                      {activeAlerts.length}
                    </p>
                    <p className="text-sm text-muted-foreground">Active Alerts</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card className="hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-md flex items-center justify-center">
                    <Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-foreground" data-testid="text-triggered-alerts">
                      {triggeredAlerts.length}
                    </p>
                    <p className="text-sm text-muted-foreground">Triggered</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Alert Creation and Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Create Alert Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <CreateAlertForm />
          </motion.div>

          {/* Alerts List */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <AlertsList />
          </motion.div>
        </div>

        {/* Pro Upgrade CTA for Free Users */}
        {!user?.isSubscribed && alerts.length >= 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
          >
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <Zap className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Upgrade to Pro</h3>
                      <p className="text-sm text-muted-foreground">
                        Create unlimited price alerts for just $1.99/month
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-lg font-semibold text-primary">$1.99/mo</p>
                      <p className="text-xs text-muted-foreground">or $11.99/year</p>
                    </div>
                    <Button className="gap-2" data-testid="button-upgrade-pro">
                      <CreditCard className="h-4 w-4" />
                      Upgrade Now
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  );
}