import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import CryptoSearch from "./CryptoSearch";
import { apiRequest } from "@/lib/queryClient";
import { AlertTriangle, DollarSign, TrendingUp, TrendingDown } from "lucide-react";

// Form schema matching the backend validation
const createAlertSchema = z.object({
  coinId: z.string().min(1, "Please select a cryptocurrency"),
  coinName: z.string().min(1, "Coin name is required"),
  coinSymbol: z.string().min(1, "Coin symbol is required"),
  targetPrice: z.string().refine(val => Number(val) > 0, "Target price must be greater than 0"),
  alertType: z.enum(["above", "below"], { required_error: "Please select alert type" }),
});

type CreateAlertFormData = z.infer<typeof createAlertSchema>;

interface SelectedCoin {
  id: string;
  name: string;
  symbol: string;
  current_price?: number;
  price_change_percentage_24h?: number;
}

interface CreateAlertFormProps {
  onSuccess?: () => void;
}

export default function CreateAlertForm({ onSuccess }: CreateAlertFormProps) {
  const [selectedCoin, setSelectedCoin] = useState<SelectedCoin | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CreateAlertFormData>({
    resolver: zodResolver(createAlertSchema),
    defaultValues: {
      coinId: "",
      coinName: "",
      coinSymbol: "",
      targetPrice: "",
      alertType: undefined,
    },
  });

  const createAlertMutation = useMutation({
    mutationFn: async (data: CreateAlertFormData) => {
      const response = await apiRequest('POST', '/api/alerts', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Alert Created!",
        description: `${selectedCoin?.name} price alert has been set up successfully.`,
      });
      
      // Reset form and selected coin
      form.reset();
      setSelectedCoin(null);
      
      // Invalidate alerts cache to refresh the list
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
      
      // Call success callback if provided
      onSuccess?.();
    },
    onError: (error: any) => {
      if (error.code === 'LIMIT_EXCEEDED') {
        toast({
          variant: "destructive",
          title: "Upgrade Required",
          description: error.message || "Free users can only create 1 price alert. Upgrade to Pro for unlimited alerts.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Failed to Create Alert",
          description: error.message || "Something went wrong. Please try again.",
        });
      }
    },
  });

  const handleCoinSelect = (coin: SelectedCoin) => {
    setSelectedCoin(coin);
    form.setValue("coinId", coin.id);
    form.setValue("coinName", coin.name);
    form.setValue("coinSymbol", coin.symbol);
    
    // Pre-fill target price with current price if available
    if (coin.current_price) {
      form.setValue("targetPrice", coin.current_price.toString());
    }
  };

  const onSubmit = (data: CreateAlertFormData) => {
    createAlertMutation.mutate(data);
  };

  const getCurrentPrice = () => selectedCoin?.current_price;
  const getTargetPrice = () => {
    const target = form.watch("targetPrice");
    return target ? Number(target) : null;
  };

  const isPriceAboveCurrent = () => {
    const current = getCurrentPrice();
    const target = getTargetPrice();
    return current && target ? target > current : false;
  };

  const isPriceBelowCurrent = () => {
    const current = getCurrentPrice();
    const target = getTargetPrice();
    return current && target ? target < current : false;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-primary" />
          Create Price Alert
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Cryptocurrency Selection */}
        <div className="space-y-2">
          <Label>Select Cryptocurrency</Label>
          <CryptoSearch
            onCoinSelect={handleCoinSelect}
            selectedCoinId={selectedCoin?.id}
            showPrices={true}
            placeholder="Search for Bitcoin, Ethereum, BTC, ETH..."
            data-testid="input-crypto-search"
          />
          {selectedCoin && (
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg mt-3">
              <div className="flex-1">
                <div className="font-medium">{selectedCoin.name}</div>
                <div className="text-sm text-muted-foreground">{selectedCoin.symbol.toUpperCase()}</div>
              </div>
              {selectedCoin.current_price && (
                <div className="text-right">
                  <div className="font-mono font-medium">
                    ${selectedCoin.current_price.toLocaleString()}
                  </div>
                  {selectedCoin.price_change_percentage_24h !== undefined && (
                    <div className={`text-sm ${
                      selectedCoin.price_change_percentage_24h >= 0 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {selectedCoin.price_change_percentage_24h >= 0 ? '+' : ''}
                      {selectedCoin.price_change_percentage_24h.toFixed(2)}%
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {selectedCoin && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Target Price */}
              <FormField
                control={form.control}
                name="targetPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Target Price (USD)
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        step="0.00000001"
                        min="0"
                        placeholder="Enter target price"
                        className="font-mono"
                        data-testid="input-target-price"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Alert Type */}
              <FormField
                control={form.control}
                name="alertType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alert Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} data-testid="select-alert-type">
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose when to alert you" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="above" data-testid="option-alert-above">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            <span>Alert when price goes <strong>above</strong> target</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="below" data-testid="option-alert-below">
                          <div className="flex items-center gap-2">
                            <TrendingDown className="h-4 w-4 text-red-600" />
                            <span>Alert when price goes <strong>below</strong> target</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Price Comparison Helper */}
              {getCurrentPrice() && getTargetPrice() && (
                <div className="p-3 bg-muted rounded-lg">
                  <div className="text-sm space-y-1">
                    <div>Current Price: <span className="font-mono">${getCurrentPrice()?.toLocaleString()}</span></div>
                    <div>Target Price: <span className="font-mono">${getTargetPrice()?.toLocaleString()}</span></div>
                    {isPriceAboveCurrent() && (
                      <div className="text-green-600 dark:text-green-400 font-medium">
                        ↗ Target is {(((getTargetPrice()! - getCurrentPrice()!) / getCurrentPrice()!) * 100).toFixed(1)}% above current price
                      </div>
                    )}
                    {isPriceBelowCurrent() && (
                      <div className="text-red-600 dark:text-red-400 font-medium">
                        ↘ Target is {(((getCurrentPrice()! - getTargetPrice()!) / getCurrentPrice()!) * 100).toFixed(1)}% below current price
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button 
                type="submit" 
                disabled={createAlertMutation.isPending}
                className="w-full"
                data-testid="button-create-alert"
              >
                {createAlertMutation.isPending ? "Creating Alert..." : "Create Price Alert"}
              </Button>
            </form>
          </Form>
        )}

        {!selectedCoin && (
          <div className="text-center py-8 text-muted-foreground">
            Search and select a cryptocurrency above to create a price alert
          </div>
        )}
      </CardContent>
    </Card>
  );
}