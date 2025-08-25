import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2 } from "lucide-react";

interface PrepItem {
  id: string;
  prep_item_name: string;
  category: string;
  yield_quantity: number;
  yield_unit: string;
  portion_size: number;
  portion_unit: string;
}

interface PrepIngredient {
  prepItemId: string;
  name: string;
  quantity: number;
  unit: string;
}

interface PrepItemSelectorProps {
  prepItems: PrepItem[];
  selectedPrepItems: PrepIngredient[];
  onChange: (prepItems: PrepIngredient[]) => void;
}

const PrepItemSelector = ({
  prepItems,
  selectedPrepItems,
  onChange
}: PrepItemSelectorProps) => {
  const [selectedItemId, setSelectedItemId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(0);
  const [unit, setUnit] = useState<string>("g");

  const handleAddPrepItem = () => {
    if (!selectedItemId || quantity <= 0) return;

    const selectedItem = prepItems.find(item => item.id === selectedItemId);
    if (!selectedItem) return;

    const newPrepIngredient: PrepIngredient = {
      prepItemId: selectedItem.id,
      name: selectedItem.prep_item_name,
      quantity,
      unit
    };

    onChange([...selectedPrepItems, newPrepIngredient]);

    // Reset form
    setSelectedItemId("");
    setQuantity(0);
    setUnit("g");
  };

  const handleRemovePrepItem = (index: number) => {
    const updatedPrepItems = [...selectedPrepItems];
    updatedPrepItems.splice(index, 1);
    onChange(updatedPrepItems);
  };

  const availablePrepItems = prepItems.filter(
    item => !selectedPrepItems.some(prep => prep.prepItemId === item.id)
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="prep-item">Prep Item</Label>
          <Select
            value={selectedItemId}
            onValueChange={setSelectedItemId}
          >
            <SelectTrigger id="prep-item">
              <SelectValue placeholder="Select prep item" />
            </SelectTrigger>
            <SelectContent>
              {availablePrepItems.map(item => (
                <SelectItem key={item.id} value={item.id}>
                  {item.prep_item_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="prep-quantity">Quantity</Label>
          <Input
            id="prep-quantity"
            type="number"
            min="0.1"
            step="0.1"
            value={quantity || ""}
            onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="prep-unit">Unit</Label>
          <Select
            value={unit}
            onValueChange={setUnit}
          >
            <SelectTrigger id="prep-unit">
              <SelectValue placeholder="Select unit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="g">g (grams)</SelectItem>
              <SelectItem value="ml">ml (milliliters)</SelectItem>
              <SelectItem value="pieces">pieces</SelectItem>
              <SelectItem value="portions">portions</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end">
          <Button
            onClick={handleAddPrepItem}
            disabled={!selectedItemId || quantity <= 0}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" /> Add
          </Button>
        </div>
      </div>

      {selectedPrepItems.length > 0 && (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Prep Item</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedPrepItems.map((prepItem, index) => (
                <TableRow key={index}>
                  <TableCell>{prepItem.name}</TableCell>
                  <TableCell>{prepItem.quantity}</TableCell>
                  <TableCell>{prepItem.unit}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemovePrepItem(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default PrepItemSelector;
