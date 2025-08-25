import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/sonner';
import { Plus, Edit, Trash2, Eye, EyeOff, Calendar, Percent, PoundSterling } from 'lucide-react';
import logger from '@/components/utils/logger';
import { useErrorHandler } from '@/components/hooks/useErrorHandler';

interface PromoCode {
  id: string;
  code: string;
  name: string;
  description?: string;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: number;
  scope: string;
  minimum_spend?: number;
  maximum_discount?: number;
  start_date: string;
  end_date: string;
  usage_limit?: number;
  usage_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface PromoCodeFormData {
  code: string;
  name: string;
  description: string;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: string;
  scope: string;
  minimum_spend: string;
  maximum_discount: string;
  start_date: string;
  end_date: string;
  usage_limit: string;
  is_active: boolean;
}

const PromoCodeManagement: React.FC = () => {
  const { handleError, handleSuccess } = useErrorHandler();
  
  // Mock admin user data
  const user = { id: 'admin1', role: 'admin', email: 'admin@demo.com' };
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPromoCode, setEditingPromoCode] = useState<PromoCode | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<PromoCodeFormData>({
    code: '',
    name: '',
    description: '',
    discount_type: 'percentage',
    discount_value: '',
    scope: 'order_total',
    minimum_spend: '',
    maximum_discount: '',
    start_date: '',
    end_date: '',
    usage_limit: '',
    is_active: true
  });

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    setIsLoading(true);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock promo codes data - replace external API call
      const mockPromoCodes: PromoCode[] = [
        {
          id: 'promo-1',
          code: 'SAVE20',
          name: 'Save 20%',
          description: '20% off on all items',
          discount_type: 'percentage',
          discount_value: 20,
          scope: 'order_total',
          minimum_spend: 25,
          maximum_discount: 50,
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          usage_limit: 100,
          usage_count: 15,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'promo-2',
          code: 'WELCOME10',
          name: 'Welcome Discount',
          description: 'Welcome new customers with 10% off',
          discount_type: 'percentage',
          discount_value: 10,
          scope: 'order_total',
          minimum_spend: 15,
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
          usage_limit: 500,
          usage_count: 87,
          is_active: true,
          created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'promo-3',
          code: 'FIXED5OFF',
          name: '£5 Off',
          description: 'Fixed £5 discount on orders',
          discount_type: 'fixed_amount',
          discount_value: 5,
          scope: 'order_total',
          minimum_spend: 30,
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          usage_limit: 200,
          usage_count: 42,
          is_active: true,
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'promo-4',
          code: 'SUMMER25',
          name: 'Summer Special',
          description: '25% off summer menu items',
          discount_type: 'percentage',
          discount_value: 25,
          scope: 'category',
          minimum_spend: 20,
          maximum_discount: 75,
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
          usage_limit: 300,
          usage_count: 12,
          is_active: true,
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'promo-5',
          code: 'EXPIRED50',
          name: 'Expired Test',
          description: 'This is an expired promo code for testing',
          discount_type: 'percentage',
          discount_value: 50,
          scope: 'order_total',
          minimum_spend: 10,
          start_date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          end_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          usage_limit: 50,
          usage_count: 45,
          is_active: false,
          created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      setPromoCodes(mockPromoCodes);
      logger.info('Mock promo codes loaded successfully', 'PromoCodeManagement', {
        count: mockPromoCodes.length
      });
      handleSuccess(
        `Successfully loaded ${mockPromoCodes.length} promo codes`,
        { component: 'PromoCodeManagement', operation: 'fetchPromoCodes' }
      );
    } catch (error) {
      handleError(
        error,
        { component: 'PromoCodeManagement', operation: 'fetchPromoCodes' },
        { customMessage: 'Failed to load promo codes' }
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      description: '',
      discount_type: 'percentage',
      discount_value: '',
      scope: 'order_total',
      minimum_spend: '',
      maximum_discount: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      usage_limit: '',
      is_active: true
    });
    setEditingPromoCode(null);
  };

  const handleCreate = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEdit = (promoCode: PromoCode) => {
    setFormData({
      code: promoCode.code,
      name: promoCode.name,
      description: promoCode.description || '',
      discount_type: promoCode.discount_type,
      discount_value: promoCode.discount_value.toString(),
      scope: promoCode.scope,
      minimum_spend: promoCode.minimum_spend?.toString() || '',
      maximum_discount: promoCode.maximum_discount?.toString() || '',
      start_date: promoCode.start_date.split('T')[0],
      end_date: promoCode.end_date.split('T')[0],
      usage_limit: promoCode.usage_limit?.toString() || '',
      is_active: promoCode.is_active
    });
    setEditingPromoCode(promoCode);
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      // Validation
      if (!formData.code || !formData.name || !formData.discount_value) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      const newCode: PromoCode = {
        id: editingPromoCode?.id || `promo-${Date.now()}`,
        code: formData.code.toUpperCase(),
        name: formData.name,
        description: formData.description || undefined,
        discount_type: formData.discount_type,
        discount_value: parseFloat(formData.discount_value),
        scope: formData.scope,
        minimum_spend: formData.minimum_spend ? parseFloat(formData.minimum_spend) : undefined,
        maximum_discount: formData.maximum_discount ? parseFloat(formData.maximum_discount) : undefined,
        start_date: new Date(formData.start_date).toISOString(),
        end_date: new Date(formData.end_date).toISOString(),
        usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : undefined,
        usage_count: editingPromoCode?.usage_count || 0,
        is_active: formData.is_active,
        created_at: editingPromoCode?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      if (editingPromoCode) {
        setPromoCodes(prev => prev.map(code => 
          code.id === editingPromoCode.id ? newCode : code
        ));
        toast.success('Promo code updated successfully');
        logger.info(`Promo code ${newCode.code} updated`, 'PromoCodeManagement');
      } else {
        setPromoCodes(prev => [newCode, ...prev]);
        toast.success('Promo code created successfully');
        logger.info(`Promo code ${newCode.code} created`, 'PromoCodeManagement');
      }

      setIsDialogOpen(false);
      resetForm();
      
      handleSuccess(
        editingPromoCode ? 'Promo code updated successfully' : 'Promo code created successfully',
        { component: 'PromoCodeManagement', operation: 'savePromoCode' }
      );
    } catch (error) {
      handleError(
        error,
        { component: 'PromoCodeManagement', operation: 'savePromoCode' },
        { customMessage: 'Failed to save promo code' }
      );
    }
  };

  const handleDelete = async (promoCode: PromoCode) => {
    if (!confirm(`Are you sure you want to delete the promo code "${promoCode.code}"?`)) {
      return;
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setPromoCodes(prev => prev.filter(code => code.id !== promoCode.id));
      toast.success('Promo code deleted successfully');
      logger.info(`Promo code ${promoCode.code} deleted`, 'PromoCodeManagement');
    } catch (error) {
      handleError(
        error,
        { component: 'PromoCodeManagement', operation: 'deletePromoCode' },
        { customMessage: 'Failed to delete promo code' }
      );
    }
  };

  const toggleActive = async (promoCode: PromoCode) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setPromoCodes(prev => prev.map(code => 
        code.id === promoCode.id 
          ? { ...code, is_active: !code.is_active, updated_at: new Date().toISOString() }
          : code
      ));
      
      const action = !promoCode.is_active ? 'activated' : 'deactivated';
      toast.success(`Promo code ${action} successfully`);
      logger.info(`Promo code ${promoCode.code} ${action}`, 'PromoCodeManagement');
    } catch (error) {
      handleError(
        error,
        { component: 'PromoCodeManagement', operation: 'toggleActive' },
        { customMessage: 'Failed to update promo code status' }
      );
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const isExpired = (endDate: string) => {
    return new Date(endDate) < new Date();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Promo Code Management</h2>
          <p className="text-muted-foreground">Create and manage discount codes for your restaurant</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Create Promo Code
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Promo Codes ({promoCodes.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading promo codes...</p>
            </div>
          ) : promoCodes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No promo codes found. Create your first promo code to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Valid Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {promoCodes.map((promoCode) => (
                  <TableRow key={promoCode.id}>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {promoCode.code}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{promoCode.name}</div>
                        {promoCode.description && (
                          <div className="text-sm text-muted-foreground">
                            {promoCode.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {promoCode.discount_type === 'percentage' ? (
                          <Percent className="w-3 h-3" />
                        ) : (
                          <PoundSterling className="w-3 h-3" />
                        )}
                        <span className="font-medium">
                          {promoCode.discount_type === 'percentage' 
                            ? `${promoCode.discount_value}%`
                            : `£${promoCode.discount_value}`
                          }
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{promoCode.usage_count} used</div>
                        {promoCode.usage_limit && (
                          <div className="text-muted-foreground">
                            of {promoCode.usage_limit} limit
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{formatDate(promoCode.start_date)}</div>
                        <div className="text-muted-foreground">
                          to {formatDate(promoCode.end_date)}
                        </div>
                        {isExpired(promoCode.end_date) && (
                          <Badge variant="destructive" className="text-xs mt-1">
                            Expired
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={promoCode.is_active}
                          onCheckedChange={() => toggleActive(promoCode)}
                        />
                        {promoCode.is_active ? (
                          <Eye className="w-4 h-4 text-green-600" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(promoCode)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(promoCode)}
                          className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPromoCode ? 'Edit Promo Code' : 'Create New Promo Code'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="code">Code *</Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                placeholder="SAVE10"
                className="font-mono"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="10% Off Sale"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Get 10% off your entire order"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount_type">Discount Type *</Label>
              <Select
                value={formData.discount_type}
                onValueChange={(value: 'percentage' | 'fixed_amount') => 
                  setFormData(prev => ({ ...prev, discount_type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount_value">
                Discount Value * {formData.discount_type === 'percentage' ? '(%)' : '(£)'}
              </Label>
              <Input
                id="discount_value"
                type="number"
                step="0.01"
                min="0"
                max={formData.discount_type === 'percentage' ? '100' : undefined}
                value={formData.discount_value}
                onChange={(e) => setFormData(prev => ({ ...prev, discount_value: e.target.value }))}
                placeholder={formData.discount_type === 'percentage' ? '10' : '5.00'}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="minimum_spend">Minimum Spend (£)</Label>
              <Input
                id="minimum_spend"
                type="number"
                step="0.01"
                min="0"
                value={formData.minimum_spend}
                onChange={(e) => setFormData(prev => ({ ...prev, minimum_spend: e.target.value }))}
                placeholder="20.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maximum_discount">Maximum Discount (£)</Label>
              <Input
                id="maximum_discount"
                type="number"
                step="0.01"
                min="0"
                value={formData.maximum_discount}
                onChange={(e) => setFormData(prev => ({ ...prev, maximum_discount: e.target.value }))}
                placeholder="50.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="start_date">Start Date *</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_date">End Date *</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="usage_limit">Usage Limit</Label>
              <Input
                id="usage_limit"
                type="number"
                min="1"
                value={formData.usage_limit}
                onChange={(e) => setFormData(prev => ({ ...prev, usage_limit: e.target.value }))}
                placeholder="100"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="scope">Scope</Label>
              <Select
                value={formData.scope}
                onValueChange={(value) => setFormData(prev => ({ ...prev, scope: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="order_total">Entire Order</SelectItem>
                  <SelectItem value="specific_items">Specific Items</SelectItem>
                  <SelectItem value="category">Category</SelectItem>
                  <SelectItem value="minimum_spend">Minimum Spend</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 md:col-span-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
              <Label htmlFor="is_active">Active</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingPromoCode ? 'Update' : 'Create'} Promo Code
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PromoCodeManagement;