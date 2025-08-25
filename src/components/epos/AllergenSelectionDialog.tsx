import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle } from 'lucide-react';

interface AllergenSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedAllergens: string[]) => void;
  itemName: string;
}

const ALLERGENS = [
  {
    id: 'celery',
    name: 'Celery',
    description: 'This includes celery stalks, leaves, seeds and the root called celeriac. You can find celery in celery salt, salads, some meat products, soups and stock cubes.'
  },
  {
    id: 'gluten',
    name: 'Cereals containing gluten',
    description: 'Wheat (such as spelt and Khorasan wheat/Kamut), rye, barley and oats is often found in foods containing flour, such as some types of baking powder, batter, breadcrumbs, bread, cakes, couscous, meat products, pasta, pastry, sauces, soups and fried foods which are dusted with flour.'
  },
  {
    id: 'crustaceans',
    name: 'Crustaceans',
    description: 'Crabs, lobster, prawns and scampi are crustaceans. Shrimp paste, often used in Thai and south-east Asian curries or salads, is an ingredient to look out for.'
  },
  {
    id: 'eggs',
    name: 'Eggs',
    description: 'Eggs are often found in cakes, some meat products, mayonnaise, mousses, pasta, quiche, sauces and pastries or foods brushed or glazed with egg.'
  },
  {
    id: 'fish',
    name: 'Fish',
    description: 'You will find this in some fish sauces, pizzas, relishes, salad dressings, stock cubes and Worcestershire sauce.'
  },
  {
    id: 'lupin',
    name: 'Lupin',
    description: 'Yes, lupin is a flower, but it\'s also found in flour! Lupin flour and seeds can be used in some types of bread, pastries and even in pasta.'
  },
  {
    id: 'milk',
    name: 'Milk',
    description: 'Milk is a common ingredient in butter, cheese, cream, milk powders and yoghurt. It can also be found in foods brushed or glazed with milk, and in powdered soups and sauces.'
  },
  {
    id: 'molluscs',
    name: 'Molluscs',
    description: 'These include mussels, land snails, squid and whelks, but can also be commonly found in oyster sauce or as an ingredient in fish stews'
  },
  {
    id: 'mustard',
    name: 'Mustard',
    description: 'Liquid mustard, mustard powder and mustard seeds fall into this category. This ingredient can also be found in breads, curries, marinades, meat products, salad dressings, sauces and soups.'
  },
  {
    id: 'nuts',
    name: 'Nuts',
    description: 'Not to be mistaken with peanuts (which are actually a legume and grow underground), this ingredient refers to nuts which grow on trees, like cashew nuts, almonds and hazelnuts. You can find nuts in breads, biscuits, crackers, desserts, nut powders (often used in Asian curries), stir-fried dishes, ice cream, marzipan (almond paste), nut oils and sauces.'
  },
  {
    id: 'peanuts',
    name: 'Peanuts',
    description: 'Peanuts are actually a legume and grow underground, which is why it\'s sometimes called a groundnut. Peanuts are often used as an ingredient in biscuits, cakes, curries, desserts, sauces (such as satay sauce), as well as in groundnut oil and peanut flour.'
  },
  {
    id: 'sesame',
    name: 'Sesame seeds',
    description: 'These seeds can often be found in bread (sprinkled on hamburger buns for example), breadsticks, houmous, sesame oil and tahini. They are sometimes toasted and used in salads.'
  },
  {
    id: 'soya',
    name: 'Soya',
    description: 'Often found in bean curd, edamame beans, miso paste, textured soya protein, soya flour or tofu, soya is a staple ingredient in oriental food. It can also be found in desserts, ice cream, meat products, sauces and vegetarian products.'
  },
  {
    id: 'sulphites',
    name: 'Sulphur dioxide (sulphites)',
    description: 'Sulphur dioxide and sulphites are preservatives commonly found in dried fruits, wine, beer, and processed foods.'
  }
];

const AllergenSelectionDialog: React.FC<AllergenSelectionDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  itemName
}) => {
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);

  const handleAllergenToggle = (allergenId: string) => {
    setSelectedAllergens(prev => {
      if (prev.includes(allergenId)) {
        return prev.filter(id => id !== allergenId);
      } else {
        return [...prev, allergenId];
      }
    });
  };

  const handleConfirm = () => {
    onConfirm(selectedAllergens);
    setSelectedAllergens([]);
  };

  const handleCancel = () => {
    setSelectedAllergens([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Allergen Information for {itemName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Please select any allergens that are present in this item. This information will be stored with the order for customer safety.
          </p>

          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {ALLERGENS.map((allergen) => (
                <div key={allergen.id} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <Checkbox
                    id={allergen.id}
                    checked={selectedAllergens.includes(allergen.id)}
                    onCheckedChange={() => handleAllergenToggle(allergen.id)}
                    className="mt-0.5"
                  />
                  <div className="flex-1 space-y-1">
                    <label
                      htmlFor={allergen.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {allergen.name}
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {selectedAllergens.length > 0 && (
            <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
              <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                Selected allergens: {selectedAllergens.map(id => ALLERGENS.find(a => a.id === id)?.name).join(', ')}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>
            Add to Order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AllergenSelectionDialog;
