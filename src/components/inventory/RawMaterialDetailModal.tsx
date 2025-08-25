import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Package, 
  MapPin, 
  Truck, 
  Calendar, 
  DollarSign,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

import { RawMaterial } from '@/types/inventory';

interface RawMaterialDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material: RawMaterial | null;
}

export default function RawMaterialDetailModal({
  open,
  onOpenChange,
  material
}: RawMaterialDetailModalProps) {
  if (!material) return null;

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {material.item_name} - Details
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-4 w-4" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Name</label>
                <p className="font-semibold">{material.item_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Item Number</label>
                <p>{material.item_number || 'Not assigned'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Category</label>
                <div className="mt-1">
                  <Badge variant="outline">{material.category}</Badge>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <div className="mt-1">
                  {getStatusBadge(material.stock_status)}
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
                <p className="text-2xl font-bold">{material.current_stock} {material.unit}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Minimum</label>
                  <p>{material.minimum_threshold} {material.unit}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Maximum</label>
                  <p>{material.maximum_capacity} {material.unit}</p>
                </div>
              </div>
              {material.stock_status === 'critical' && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-800">Critical stock level - immediate reorder required</span>
                </div>
              )}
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
                <p className="text-xl font-semibold">£{material.cost_per_unit.toFixed(2)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Total Value</label>
                <p className="text-xl font-semibold">£{material.total_value.toFixed(2)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">VAT Rate</label>
                <p>{material.vat_rate}%</p>
              </div>
            </CardContent>
          </Card>

          {/* Supplier & Location */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Supplier & Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Supplier</label>
                <p>{material.supplier || 'Not specified'}</p>
              </div>
              {material.supplier_contact && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Supplier Contact</label>
                  <p>{material.supplier_contact}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Storage Location</label>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {material.location || 'Not specified'}
                </p>
              </div>
              {material.expiry_date && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Expiry Date</label>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {new Date(material.expiry_date).toLocaleDateString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Audit Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Audit Trail</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="font-medium text-muted-foreground">Created</label>
                <p>{new Date(material.created_at).toLocaleString()}</p>
              </div>
              <div>
                <label className="font-medium text-muted-foreground">Last Updated</label>
                <p>{new Date(material.updated_at).toLocaleString()}</p>
              </div>
              {material.last_restocked && (
                <div>
                  <label className="font-medium text-muted-foreground">Last Restocked</label>
                  <p>{new Date(material.last_restocked).toLocaleString()}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
