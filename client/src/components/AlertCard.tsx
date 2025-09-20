import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { TrendingUp, TrendingDown, MoreHorizontal, Pause, Play, Edit2, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface Alert {
  id: string;
  coinId: string;
  coinName: string;
  coinSymbol: string;
  currentPrice: number;
  targetPrice: number;
  type: 'above' | 'below';
  isActive: boolean;
  createdAt: string;
}

interface AlertCardProps {
  alert: Alert;
  onToggle?: (id: string, isActive: boolean) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function AlertCard({ alert, onToggle, onEdit, onDelete }: AlertCardProps) {
  const [isActive, setIsActive] = useState(alert.isActive);

  const handleToggle = (checked: boolean) => {
    setIsActive(checked);
    onToggle?.(alert.id, checked);
    console.log(`Alert ${alert.id} ${checked ? 'activated' : 'paused'}`);
  };

  const priceDirection = alert.type === 'above' ? 'above' : 'below';
  const isTriggered = alert.type === 'above' 
    ? alert.currentPrice >= alert.targetPrice
    : alert.currentPrice <= alert.targetPrice;

  const priceChange = ((alert.currentPrice - alert.targetPrice) / alert.targetPrice) * 100;
  const distanceFromTarget = Math.abs(priceChange);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`hover-elevate transition-all duration-200 ${isTriggered ? 'ring-2 ring-chart-1/20' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-primary uppercase">
                  {alert.coinSymbol}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-foreground" data-testid={`text-coin-name-${alert.id}`}>
                  {alert.coinName}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {alert.coinSymbol.toUpperCase()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {isTriggered && (
                <Badge variant="default" className="bg-chart-1 text-white gap-1">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                  Triggered
                </Badge>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-menu-${alert.id}`}>
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit?.(alert.id)} data-testid={`button-edit-${alert.id}`}>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit Alert
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => onDelete?.(alert.id)} 
                    className="text-destructive"
                    data-testid={`button-delete-${alert.id}`}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Alert
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="space-y-3">
            {/* Price Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Current Price</p>
                <p className="text-lg font-mono font-semibold text-foreground" data-testid={`text-current-price-${alert.id}`}>
                  ${alert.currentPrice.toLocaleString('en-US', { 
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 6
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Target Price</p>
                <p className="text-lg font-mono font-semibold text-foreground" data-testid={`text-target-price-${alert.id}`}>
                  ${alert.targetPrice.toLocaleString('en-US', { 
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 6
                  })}
                </p>
              </div>
            </div>

            {/* Alert Condition */}
            <div className="flex items-center gap-2 p-2 bg-muted/30 rounded-md">
              {alert.type === 'above' ? (
                <TrendingUp className="w-4 h-4 text-chart-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-destructive" />
              )}
              <span className="text-sm text-foreground">
                Alert when price goes {priceDirection}{' '}
                <span className="font-mono font-semibold">
                  ${alert.targetPrice.toLocaleString()}
                </span>
              </span>
            </div>

            {/* Distance from target */}
            {!isTriggered && (
              <div className="text-xs text-muted-foreground">
                Currently {distanceFromTarget.toFixed(1)}% away from target
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div className="flex items-center gap-2">
                <Switch
                  checked={isActive}
                  onCheckedChange={handleToggle}
                  data-testid={`switch-active-${alert.id}`}
                />
                <span className="text-sm text-foreground">
                  {isActive ? 'Active' : 'Paused'}
                </span>
              </div>
              
              <div className="text-xs text-muted-foreground">
                Created {new Date(alert.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}