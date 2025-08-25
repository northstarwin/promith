import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/components/ui/sonner";
import { tableSessionService } from "@/api/tableSessionService";

// Generate all tables (1-20) with status based on session service
const generateTables = () => {
  return Array.from({ length: 20 }, (_, i) => {
    const tableId = `table-${i + 1}`;
    const status = tableSessionService.getTableStatus(tableId);

    return {
      id: tableId,
      number: i + 1,
      status: status,
    };
  });
};

interface TableSelectionProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTable: (tableInfo: { id: string; area: string; number: number; type: "table" | "takeout" }) => void;
  onCancel?: () => void;
}

const TableSelection: React.FC<TableSelectionProps> = ({ isOpen, onClose, onSelectTable }) => {
  const [customTableNumber, setCustomTableNumber] = useState("");
  const [tables, setTables] = useState(generateTables());
  const [searchTable, setSearchTable] = useState("");
  const [didSelect, setDidSelect] = useState(false);

  // Refresh tables when dialog opens
  useEffect(() => {
    if (isOpen) {
      setTables(generateTables());
      setSearchTable(""); // Reset search when opening
    }
  }, [isOpen]);

  // Filter tables based on search
  const filteredTables = tables.filter(table => 
    table.number.toString().includes(searchTable) ||
    searchTable === ""
  );

  const handleTableSelect = (tableId: string, number: number, status: string) => {
    setDidSelect(true);
    // Allow selection of both available and occupied tables
    // Occupied tables will resume existing orders
    onSelectTable({
      id: tableId,
      area: "Table",
      number,
      type: "table"
    });
    onClose();
  };

  const getTableButtonClass = (status: string) => {
    const baseClass = "h-20 flex flex-col justify-center items-center transition-all duration-200 border-2 rounded-lg shadow-sm hover:shadow-md";

    switch (status) {
      case 'available':
        // Available tables - clean green theme
        return `${baseClass} bg-green-50/80 dark:bg-green-950/50 text-green-800 dark:text-green-200 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/70 hover:border-green-300 dark:hover:border-green-700 hover:scale-105`;
      case 'occupied':
        // Occupied tables - clean red theme
        return `${baseClass} bg-red-50/80 dark:bg-red-950/50 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/70 hover:border-red-300 dark:hover:border-red-700 hover:scale-105`;
      default:
        return `${baseClass} bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800`;
    }
  };

  const handleCustomTableSubmit = () => {
    const tableNum = parseInt(customTableNumber);
    if (isNaN(tableNum) || tableNum <= 0) {
      toast.error("Please enter a valid table number");
      return;
    }

    onSelectTable({
      id: `custom-${tableNum}`,
      area: "Table",
      number: tableNum,
      type: "table"
    });
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          // Dialog was closed (via outside click or X)
          if (!didSelect) {
            // Only treat as cancellation if user did not select a table
            // call onCancel if provided
            (typeof (TableSelection as any) !== 'undefined');
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            (onCancel && onCancel());
          }
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-6xl w-[95vw] h-[90vh] max-h-[90vh] flex flex-col p-0 m-2 sm:m-4 overflow-hidden fixed inset-0 mx-auto my-auto">
        {/* Header - Fixed */}
        <div className="flex-shrink-0 p-4 sm:p-6 pb-4 border-b bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-950/30 dark:to-indigo-950/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <span className="text-xl">🪑</span>
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Select Table for Dine-In Order
                </DialogTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Choose a table to start your order
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="p-4 sm:p-6 pb-4 flex-shrink-0">
            {/* Search Bar */}
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Input
                    placeholder="Search table number..."
                    value={searchTable}
                    onChange={(e) => setSearchTable(e.target.value)}
                    className="pl-4 h-10"
                    type="number"
                  />
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => setSearchTable("")}
                  className="px-4 h-10"
                  disabled={!searchTable}
                >
                  Clear
                </Button>
              </div>
            </div>          {/* Tables Grid - Properly Constrained Scrollable Area */}
          <div className="flex-1 min-h-0 px-4 sm:px-6 overflow-hidden">
            <div className="h-full border border-gray-200 dark:border-gray-700 rounded-lg bg-white/50 dark:bg-gray-800/50">
              <ScrollArea className="h-full w-full">
                <div className="p-3 sm:p-4">
                  {filteredTables.length === 0 ? (
                    <div className="flex items-center justify-center h-40">
                      <div className="text-center text-gray-500">
                        <div className="text-3xl mb-2">🔍</div>
                        <p className="font-medium">No tables found</p>
                        <p className="text-sm">Try adjusting your search</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-2 sm:gap-3">
                      {filteredTables.map(table => {
                        const session = tableSessionService.getSession(table.id);
                        const statusText = table.status === 'available' ? 'Available' : 'Occupied';

                        return (
                          <div key={table.id} className="aspect-square">
                            <Button
                              variant="outline"
                              className={`${getTableButtonClass(table.status)} w-full h-full flex flex-col items-center justify-center text-xs font-semibold`}
                              onClick={() => handleTableSelect(table.id, table.number, table.status)}
                            >
                              <div className="text-sm sm:text-base font-bold">
                                {table.number}
                              </div>
                              <div className="text-xs opacity-80 mt-0.5">
                                {statusText}
                              </div>
                              {session && table.status === 'occupied' && (
                                <div className="text-xs opacity-75 flex items-center gap-1 mt-0.5">
                                  <span>👥</span>
                                  <span>{session.partySize}</span>
                                </div>
                              )}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>

          {/* Custom table input removed per request */}
        </div>

        {/* Footer - Fixed */}
        <div className="flex-shrink-0 p-6 pt-4 border-t bg-gray-50/50 dark:bg-gray-900/50">
          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose} className="px-6">
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TableSelection;
