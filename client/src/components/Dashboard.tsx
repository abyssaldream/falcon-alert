import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Bell, Activity, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "./Navigation";
import AlertCard, { type Alert } from "./AlertCard";
import CreateAlertModal from "./CreateAlertModal";
import { type Coin } from "./CoinSearch";

interface DashboardProps {
  user?: { email: string };
  onLogout?: () => void;
}

// Mock alerts data - todo: remove mock functionality
const mockAlerts: Alert[] = [
  {
    id: "1",
    coinId: "bitcoin",
    coinName: "Bitcoin",
    coinSymbol: "btc",
    currentPrice: 45230.50,
    targetPrice: 50000,
    type: "above",
    isActive: true,
    createdAt: "2024-01-15T10:00:00Z"
  },
  {
    id: "2", 
    coinId: "ethereum",
    coinName: "Ethereum",
    coinSymbol: "eth",
    currentPrice: 2840.20,
    targetPrice: 2500,
    type: "below",
    isActive: false,
    createdAt: "2024-01-14T15:30:00Z"
  },
  {
    id: "3",
    coinId: "solana",
    coinName: "Solana", 
    coinSymbol: "sol",
    currentPrice: 98.45,
    targetPrice: 100,
    type: "above",
    isActive: true,
    createdAt: "2024-01-13T09:15:00Z"
  }
];

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const handleCreateAlert = (alertData: { coin: Coin; targetPrice: number; type: 'above' | 'below' }) => {
    // todo: remove mock functionality - replace with real API call
    const newAlert: Alert = {
      id: Date.now().toString(),
      coinId: alertData.coin.id,
      coinName: alertData.coin.name,
      coinSymbol: alertData.coin.symbol,
      currentPrice: alertData.coin.current_price,
      targetPrice: alertData.targetPrice,
      type: alertData.type,
      isActive: true,
      createdAt: new Date().toISOString()
    };
    
    setAlerts(prev => [newAlert, ...prev]);
    console.log('New alert created:', newAlert);
  };

  const handleToggleAlert = (id: string, isActive: boolean) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, isActive } : alert
    ));
  };

  const handleEditAlert = (id: string) => {
    console.log('Edit alert:', id);
    // todo: implement edit functionality
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
    console.log('Delete alert:', id);
  };

  const activeAlerts = alerts.filter(alert => alert.isActive);
  const triggeredAlerts = alerts.filter(alert => 
    alert.type === 'above' 
      ? alert.currentPrice >= alert.targetPrice
      : alert.currentPrice <= alert.targetPrice
  );

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={user} onLogout={onLogout} />
      
      <main className="container max-w-6xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
                  <div className="w-10 h-10 bg-chart-1/10 rounded-md flex items-center justify-center">
                    <Activity className="w-5 h-5 text-chart-1" />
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
                  <div className="w-10 h-10 bg-chart-2/10 rounded-md flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-chart-2" />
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

        {/* Header Actions */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Your Alerts</h2>
            <p className="text-muted-foreground">
              Manage your cryptocurrency price alerts
            </p>
          </div>
          <Button 
            onClick={() => setIsCreateModalOpen(true)}
            className="gap-2"
            data-testid="button-create-alert"
          >
            <Plus className="w-4 h-4" />
            Create Alert
          </Button>
        </div>

        {/* Alerts List */}
        {alerts.length > 0 ? (
          <motion.div 
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            layout
          >
            <AnimatePresence mode="popLayout">
              {alerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onToggle={handleToggleAlert}
                  onEdit={handleEditAlert}
                  onDelete={handleDeleteAlert}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No alerts yet
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first price alert to get notified when cryptocurrencies reach your target prices
            </p>
            <Button 
              onClick={() => setIsCreateModalOpen(true)}
              className="gap-2"
              data-testid="button-create-first-alert"
            >
              <Plus className="w-4 h-4" />
              Create Your First Alert
            </Button>
          </motion.div>
        )}
      </main>

      {/* Create Alert Modal */}
      <CreateAlertModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateAlert}
      />
    </div>
  );
}