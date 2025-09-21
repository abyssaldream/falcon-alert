import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { AlertTriangle, Trash2, TrendingUp, TrendingDown, Clock, CheckCircle } from "lucide-react";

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

export default function AlertsList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: alerts = [], isLoading, error } = useQuery<PriceAlert[]>({
    queryKey: ['/api/alerts'],
    staleTime: 30 * 1000, // 30 seconds
  });

  const updateAlertMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest('PATCH', `/api/alerts/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "Failed to update alert",
      });
    },
  });

  const deleteAlertMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('DELETE', `/api/alerts/${id}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Alert Deleted",
        description: "Your price alert has been removed.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: error.message || "Failed to delete alert",
      });
    },
  });

  const toggleAlert = (id: string, isActive: boolean) => {
    updateAlertMutation.mutate({ id, updates: { isActive } });
  };

  const deleteAlert = (id: string) => {
    if (confirm("Are you sure you want to delete this alert?")) {
      deleteAlertMutation.mutate(id);
    }
  };

  const formatPrice = (price: string) => {
    return Number(price).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Price Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Loading your alerts...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Price Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-destructive">
            Failed to load alerts. Please try again.
          </div>
        </CardContent>
      </Card>
    );
  }

  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Price Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No price alerts yet</p>
            <p className="text-sm">Create your first alert above to get started!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-primary" />
          Your Price Alerts ({alerts.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {alerts.map((alert: PriceAlert) => (
          <div
            key={alert.id}
            className={`p-4 border rounded-lg space-y-3 ${
              alert.isTriggered 
                ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20' 
                : alert.isActive 
                  ? 'border-border bg-background' 
                  : 'border-border bg-muted/50'
            }`}
            data-testid={`alert-card-${alert.id}`}
          >
            {/* Alert Header */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div>
                    <h3 className="font-semibold">{alert.coinName}</h3>
                    <p className="text-sm text-muted-foreground">{alert.coinSymbol.toUpperCase()}</p>
                  </div>
                  
                  {/* Alert Type Badge */}
                  <Badge variant={alert.alertType === "above" ? "default" : "secondary"} className="gap-1">
                    {alert.alertType === "above" ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {alert.alertType === "above" ? "Above" : "Below"} {formatPrice(alert.targetPrice)}
                  </Badge>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2">
                {alert.isTriggered ? (
                  <Badge variant="default" className="gap-1 bg-green-600 hover:bg-green-700">
                    <CheckCircle className="h-3 w-3" />
                    Triggered
                  </Badge>
                ) : alert.isActive ? (
                  <Badge variant="outline" className="gap-1 text-primary border-primary">
                    <Clock className="h-3 w-3" />
                    Active
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    Paused
                  </Badge>
                )}
              </div>
            </div>

            {/* Target Price Display */}
            <div className="text-lg font-mono font-semibold">
              Target: {formatPrice(alert.targetPrice)}
            </div>

            {/* Alert Controls */}
            <div className="flex items-center justify-between pt-2 border-t">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={alert.isActive}
                  onCheckedChange={(checked) => toggleAlert(alert.id, checked)}
                  disabled={alert.isTriggered || updateAlertMutation.isPending}
                  data-testid={`switch-alert-${alert.id}`}
                />
                <label className="text-sm">
                  {alert.isActive ? "Active" : "Paused"}
                </label>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteAlert(alert.id)}
                disabled={deleteAlertMutation.isPending}
                className="text-destructive hover:text-destructive"
                data-testid={`button-delete-${alert.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            {/* Triggered Info */}
            {alert.isTriggered && alert.triggeredAt && (
              <div className="text-xs text-muted-foreground pt-2 border-t">
                Triggered on {new Date(alert.triggeredAt).toLocaleDateString()} at{" "}
                {new Date(alert.triggeredAt).toLocaleTimeString()}
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}