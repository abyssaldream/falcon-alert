import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { motion } from "framer-motion";
import CoinSearch, { type Coin } from "./CoinSearch";

interface CreateAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (alert: {
    coin: Coin;
    targetPrice: number;
    type: 'above' | 'below';
  }) => void;
}

export default function CreateAlertModal({ isOpen, onClose, onSubmit }: CreateAlertModalProps) {
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
  const [targetPrice, setTargetPrice] = useState("");
  const [alertType, setAlertType] = useState<'above' | 'below'>('above');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoin || !targetPrice) return;

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      onSubmit?.({
        coin: selectedCoin,
        targetPrice: parseFloat(targetPrice),
        type: alertType
      });
      console.log('Alert created:', { selectedCoin, targetPrice, alertType });
      setIsSubmitting(false);
      handleClose();
    }, 1000);
  };

  const handleClose = () => {
    setSelectedCoin(null);
    setTargetPrice("");
    setAlertType('above');
    onClose();
  };

  const isValid = selectedCoin && targetPrice && parseFloat(targetPrice) > 0;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Create Price Alert
          </DialogTitle>
          <DialogDescription>
            Get notified when your selected cryptocurrency reaches your target price
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Coin Selection */}
          <div className="space-y-2">
            <Label htmlFor="coin-search">Cryptocurrency</Label>
            <CoinSearch
              selectedCoin={selectedCoin}
              onSelect={setSelectedCoin}
              placeholder="Search for a cryptocurrency..."
            />
            {selectedCoin && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-muted/30 rounded-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-xs font-semibold text-primary uppercase">
                        {selectedCoin.symbol}
                      </span>
                    </div>
                    <span className="font-medium">{selectedCoin.name}</span>
                  </div>
                  <span className="text-sm font-mono text-muted-foreground">
                    Current: ${selectedCoin.current_price.toLocaleString()}
                  </span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Alert Type */}
          <div className="space-y-3">
            <Label>Alert Type</Label>
            <RadioGroup value={alertType} onValueChange={(value: 'above' | 'below') => setAlertType(value)}>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="above" id="above" data-testid="radio-above" />
                <Label htmlFor="above" className="flex items-center gap-2 cursor-pointer">
                  <TrendingUp className="w-4 h-4 text-chart-1" />
                  Alert when price goes <strong>above</strong> target
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="below" id="below" data-testid="radio-below" />
                <Label htmlFor="below" className="flex items-center gap-2 cursor-pointer">
                  <TrendingDown className="w-4 h-4 text-destructive" />
                  Alert when price goes <strong>below</strong> target
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Target Price */}
          <div className="space-y-2">
            <Label htmlFor="target-price">Target Price (USD)</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                id="target-price"
                type="number"
                step="0.000001"
                min="0"
                placeholder="0.00"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="pl-10"
                data-testid="input-target-price"
              />
            </div>
            {selectedCoin && targetPrice && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-muted-foreground"
              >
                {alertType === 'above' ? 'Above' : 'Below'} current price of ${selectedCoin.current_price.toLocaleString()}
              </motion.div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={handleClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!isValid || isSubmitting}
              data-testid="button-create-alert"
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  Create Alert
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}