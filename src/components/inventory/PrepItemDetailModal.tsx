import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ChefHat, 
  Clock, 
  MapPin, 
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Utensils
} from 'lucide-react';

import { PrepItem } from '@/types/inventory';

interface PrepItemDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: PrepItem | null;
}

export default function PrepItemDetailModal({
  open,
  onOpenChange,
  item
}: PrepItemDetailModalProps) {
  if (!item) return null;

  const getStatusBadge = (status: string) => {
    const variants = {
      critical: 'destructive',
      low: 'secondary',
      normal: 'default',
      overstocked: 'outline'
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'default'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatShelfLife = (hours?: number) => {
    if (!hours) return 'Not specified';
    if (hours < 24) return `${hours} hours`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return remainingHours === 0 ? `${days} days` : `${days} days ${remainingHours} hours`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ChefHat className="h-5 w-5" />
            {item.item_name} - Details
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ChefHat className="h-4 w-4" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Name</label>
                <p className="font-semibold">{item.item_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Number</label>
                <p>{item.item_number || 'Not assigned'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Category</label>
                <div className="mt-1">
                  <Badge variant="outline">{item.category}</Badge>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <div className="mt-1">
                  {getStatusBadge(item.stock_status)}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stock Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Stock Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Current Stock</label>
                <p className="text-2xl font-bold">{item.current_stock} {item.unit}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Minimum</label>
                  <p>{item.minimum_threshold} {item.unit}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Maximum</label>
                  <p>{item.maximum_capacity} {item.unit}</p>
                </div>
              </div>
              {item.stock_status === 'critical' && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-800">Critical stock level - immediate preparation required</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Preparation Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Preparation Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Prep Time</label>
                <p className="flex items-center gap-2 text-lg font-semibold">
                  <Clock className="h-4 w-4" />
                  {item.prep_time_minutes} minutes
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Shelf Life</label>
                <p>{formatShelfLife(item.shelf_life_hours)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Storage Location</label>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {item.location || 'Not specified'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Financial Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Financial Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Cost per Unit</label>
                <p className="text-xl font-semibold">£{item.cost_per_unit.toFixed(2)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Total Value</label>
                <p className="text-xl font-semibold">£{item.total_value.toFixed(2)}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recipe Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Utensils className="h-4 w-4" />
              Recipe Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            {item.recipe && item.recipe.length > 0 ? (
              <div className="space-y-4">
                <h4 className="font-medium">Ingredients Required:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {item.recipe.map((ingredient, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">{ingredient.raw_material_id}</span>
                      <span className="text-muted-foreground">
                        {ingredient.quantity_needed} {ingredient.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground italic">No recipe ingredients specified</p>
            )}
          </CardContent>
        </Card>

        {/* Audit Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Audit Trail</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="font-medium text-muted-foreground">Created</label>
                <p>{new Date(item.created_at).toLocaleString()}</p>
              </div>
              <div>
                <label className="font-medium text-muted-foreground">Last Updated</label>
                <p>{new Date(item.updated_at).toLocaleString()}</p>
              </div>
              {item.last_prepared && (
                <div>
                  <label className="font-medium text-muted-foreground">Last Prepared</label>
                  <p>{new Date(item.last_prepared).toLocaleString()}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
