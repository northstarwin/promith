import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertTriangle, ChevronLeft, ChevronRight, Plus, Minus, StickyNote, CheckCircle } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  allergens?: string[];
}

interface AddOn {
  id: string;
  name: string;
  price: number;
  isAvailable?: boolean;
}

interface ItemCustomizationFlowProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (customization: ItemCustomization) => void;
  item: MenuItem;
  availableAddOns?: AddOn[];
  existingCustomization?: {
    allergens?: string[];
    addOns?: Array<{id: string; name: string; price: number; quantity: number}>;
    serveWith?: 'starter' | 'main' | null;
    notes?: string;
  };
}

interface ItemCustomization {
  allergens: string[];
  addOns: AddOn[];
  serveWith: 'starter' | 'main' | null;
  notes: string;
}

const ALLERGENS = [
  { id: 'celery', name: 'Celery' },
  { id: 'gluten', name: 'Cereals containing gluten' },
  { id: 'crustaceans', name: 'Crustaceans' },
  { id: 'eggs', name: 'Eggs' },
  { id: 'fish', name: 'Fish' },
  { id: 'lupin', name: 'Lupin' },
  { id: 'milk', name: 'Milk' },
  { id: 'molluscs', name: 'Molluscs' },
  { id: 'mustard', name: 'Mustard' },
  { id: 'nuts', name: 'Nuts' },
  { id: 'peanuts', name: 'Peanuts' },
  { id: 'sesame', name: 'Sesame seeds' },
  { id: 'soya', name: 'Soya' },
  { id: 'sulphites', name: 'Sulphur dioxide (sulphites)' }
];

const ItemCustomizationFlow: React.FC<ItemCustomizationFlowProps> = ({
  isOpen,
  onClose,
  onConfirm,
  item,
  availableAddOns = [],
  existingCustomization
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>(existingCustomization?.allergens || []);
  const [selectedAddOns, setSelectedAddOns] = useState<{[key: string]: number}>(() => {
    if (existingCustomization?.addOns) {
      const addOnsMap: {[key: string]: number} = {};
      existingCustomization.addOns.forEach(addOn => {
        addOnsMap[addOn.id] = addOn.quantity;
      });
      return addOnsMap;
    }
    return {};
  });
  const [serveWith, setServeWith] = useState<'starter' | 'main' | null>(existingCustomization?.serveWith || null);
  const [notes, setNotes] = useState(existingCustomization?.notes || '');

  const totalSteps = 4;

  // Reset state when dialog opens with existing customization
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(1);
      setSelectedAllergens(existingCustomization?.allergens || []);
      setSelectedAddOns(() => {
        if (existingCustomization?.addOns) {
          const addOnsMap: {[key: string]: number} = {};
          existingCustomization.addOns.forEach(addOn => {
            addOnsMap[addOn.id] = addOn.quantity;
          });
          return addOnsMap;
        }
        return {};
      });
      setServeWith(existingCustomization?.serveWith || null);
      setNotes(existingCustomization?.notes || '');
    }
  }, [isOpen, existingCustomization]);

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleAllergenToggle = (allergenId: string) => {
    setSelectedAllergens(prev => {
      if (prev.includes(allergenId)) {
        return prev.filter(id => id !== allergenId);
      } else {
        return [...prev, allergenId];
      }
    });
  };

  const handleAddOnQuantityChange = (addOnId: string, change: number) => {
    setSelectedAddOns(prev => {
      const currentQty = prev[addOnId] || 0;
      const newQty = Math.max(0, currentQty + change);
      
      if (newQty === 0) {
        const { [addOnId]: removed, ...rest } = prev;
        return rest;
      }
      
      return { ...prev, [addOnId]: newQty };
    });
  };

  const handleConfirm = () => {
    const selectedAddOnsList = Object.entries(selectedAddOns)
      .filter(([_, qty]) => qty > 0)
      .map(([addOnId, qty]) => {
        const addOn = availableAddOns.find(a => a.id === addOnId);
        return addOn ? { ...addOn, quantity: qty } : null;
      })
      .filter(Boolean) as (AddOn & { quantity: number })[];

    const customization: ItemCustomization = {
      allergens: selectedAllergens,
      addOns: selectedAddOnsList,
      serveWith,
      notes: notes.trim()
    };

    onConfirm(customization);
    handleCancel();
  };

  const handleCancel = () => {
    setCurrentStep(1);
    setSelectedAllergens([]);
    setSelectedAddOns({});
    setServeWith(null);
    setNotes('');
    onClose();
  };

  const getTotalPrice = () => {
    const addOnsPrice = Object.entries(selectedAddOns).reduce((total, [addOnId, qty]) => {
      const addOn = availableAddOns.find(a => a.id === addOnId);
      return total + (addOn ? addOn.price * qty : 0);
    }, 0);
    return item.price + addOnsPrice;
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Allergen Information';
      case 2: return 'Add-Ons';
      case 3: return 'Serving Options';
      case 4: return 'Review & Notes';
      default: return '';
    }
  };

  const canProceed = () => {
    // Can always proceed from any step (allergens and add-ons are optional)
    return true;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        {item && (
          <>
            <DialogHeader className="flex-shrink-0">
              <DialogTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  {currentStep === 1 && <AlertTriangle className="w-5 h-5 text-orange-500" />}
                  {currentStep === 2 && <Plus className="w-5 h-5 text-blue-500" />}
                  {currentStep === 3 && <StickyNote className="w-5 h-5 text-green-500" />}
                  {currentStep === 4 && <CheckCircle className="w-5 h-5 text-purple-500" />}
                  {getStepTitle()}
                </span>
                <Badge variant="outline" className="text-xs">
                  Step {currentStep} of {totalSteps}
                </Badge>
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-hidden">
              <div className="h-full flex flex-col space-y-4">
                <div className="text-center flex-shrink-0">
                  <h3 className="font-semibold text-lg">{item.name}</h3>
                  <p className="text-sm text-muted-foreground">£{getTotalPrice().toFixed(2)}</p>
                </div>

          {/* Step 1: Allergens */}
          {currentStep === 1 && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="space-y-4 flex-1 flex flex-col min-h-0">
                <p className="text-sm text-muted-foreground flex-shrink-0">
                  Please select any allergens that are present in this item. This information will be stored with the order for customer safety.
                </p>

                <ScrollArea className="h-[300px] pr-4 flex-shrink-0">
                  <div className="space-y-3 pb-4">
                    {ALLERGENS.map((allergen) => (
                      <div key={allergen.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                        <Checkbox
                          id={allergen.id}
                          checked={selectedAllergens.includes(allergen.id)}
                          onCheckedChange={() => handleAllergenToggle(allergen.id)}
                        />
                        <label
                          htmlFor={allergen.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                        >
                          {allergen.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                {selectedAllergens.length > 0 && (
                  <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3 mt-4 flex-shrink-0">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-1">
                          Selected Allergens
                        </p>
                        <p className="text-sm text-orange-700 dark:text-orange-300">
                          {selectedAllergens.map(id => ALLERGENS.find(a => a.id === id)?.name).join(', ')}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Add-Ons */}
          {currentStep === 2 && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="space-y-4 flex-1 flex flex-col min-h-0">
                <p className="text-sm text-muted-foreground flex-shrink-0">
                  Customize your order with additional items.
                </p>

                {availableAddOns.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No add-ons available for this item.</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[300px] pr-4 flex-shrink-0">
                    <div className="space-y-3 pb-4">
                      {availableAddOns.map((addOn) => (
                        <div key={addOn.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium">{addOn.name}</h4>
                            <p className="text-sm text-muted-foreground">£{addOn.price.toFixed(2)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAddOnQuantityChange(addOn.id, -1)}
                              disabled={!selectedAddOns[addOn.id]}
                              className="w-8 h-8 p-0"
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium">
                              {selectedAddOns[addOn.id] || 0}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAddOnQuantityChange(addOn.id, 1)}
                              className="w-8 h-8 p-0"
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}

                {Object.keys(selectedAddOns).length > 0 && (
                  <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mt-4 flex-shrink-0">
                    <div className="flex items-start gap-2">
                      <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
                          Selected Add-ons
                        </p>
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          {Object.entries(selectedAddOns)
                            .filter(([_, qty]) => qty > 0)
                            .map(([addOnId, qty]) => {
                              const addOn = availableAddOns.find(a => a.id === addOnId);
                              return addOn ? `${addOn.name} (${qty})` : null;
                            })
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Serve With */}
          {currentStep === 3 && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="space-y-4 flex-1">
                <p className="text-sm text-muted-foreground">
                  How would you like this item to be served?
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant={serveWith === 'starter' ? 'default' : 'outline'}
                    onClick={() => setServeWith('starter')}
                    className="h-20 flex flex-col gap-2"
                  >
                    <span className="font-medium">With Starter</span>
                    <span className="text-xs text-muted-foreground">Serve alongside starter course</span>
                  </Button>
                  <Button
                    variant={serveWith === 'main' ? 'default' : 'outline'}
                    onClick={() => setServeWith('main')}
                    className="h-20 flex flex-col gap-2"
                  >
                    <span className="font-medium">With Main</span>
                    <span className="text-xs text-muted-foreground">Serve alongside main course</span>
                  </Button>
                </div>

                <div className="text-center">
                  <Button
                    variant="ghost"
                    onClick={() => setServeWith(null)}
                    className="text-sm text-muted-foreground"
                  >
                    No specific timing required
                  </Button>
                </div>

                {serveWith && (
                  <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mt-4 flex-shrink-0">
                    <div className="flex items-start gap-2">
                      <StickyNote className="w-4 h-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">
                          Serving Preference
                        </p>
                        <p className="text-sm text-green-700 dark:text-green-300">
                          Will be served with {serveWith}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Review & Notes */}
          {currentStep === 4 && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="space-y-6 flex-1 flex flex-col min-h-0">
                <div className="space-y-4 flex-shrink-0">
                  <h4 className="font-medium">Order Summary</h4>
                  
                  <ScrollArea className="max-h-[200px] pr-4">
                    <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{item.name}</span>
                        <span>£{item.price.toFixed(2)}</span>
                      </div>

                      {selectedAllergens.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-orange-600">Allergens:</p>
                          <p className="text-sm text-muted-foreground">
                            {selectedAllergens.map(id => ALLERGENS.find(a => a.id === id)?.name).join(', ')}
                          </p>
                        </div>
                      )}

                      {Object.keys(selectedAddOns).length > 0 && (
                        <div>
                          <p className="text-sm font-medium">Add-ons:</p>
                          {Object.entries(selectedAddOns)
                            .filter(([_, qty]) => qty > 0)
                            .map(([addOnId, qty]) => {
                              const addOn = availableAddOns.find(a => a.id === addOnId);
                              if (!addOn) return null;
                              return (
                                <div key={addOnId} className="flex justify-between text-sm text-muted-foreground">
                                  <span>{addOn.name} x{qty}</span>
                                  <span>£{(addOn.price * qty).toFixed(2)}</span>
                                </div>
                              );
                            })}
                        </div>
                      )}

                      {serveWith && (
                        <div>
                          <p className="text-sm font-medium text-green-600">Serving:</p>
                          <p className="text-sm text-muted-foreground">With {serveWith}</p>
                        </div>
                      )}

                      <Separator />
                      <div className="flex justify-between items-center font-medium">
                        <span>Total:</span>
                        <span>£{getTotalPrice().toFixed(2)}</span>
                      </div>
                    </div>
                  </ScrollArea>
                </div>

                <div className="space-y-2 flex-shrink-0">
                  <label className="text-sm font-medium">Special Instructions (Optional)</label>
                  <Textarea
                    placeholder="Any special requests or modifications..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <DialogFooter className="flex-shrink-0 flex justify-between">
        <div>
          {currentStep > 1 && (
            <Button variant="outline" onClick={handleBack}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          )}
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          
          {currentStep < totalSteps ? (
            <Button onClick={handleNext} disabled={!canProceed()}>
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleConfirm}>
              Add to Cart
            </Button>
          )}
        </div>
      </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ItemCustomizationFlow;
