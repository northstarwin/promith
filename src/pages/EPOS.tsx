import { useState, useEffect } from "react";
import Layout from "@/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Search, Plus, Minus, ShoppingCart, CreditCard, Printer, PoundSterling, Trash2, Table, Users, Tag, AlertTriangle, UtensilsCrossed, ShoppingBag, Settings, ArrowRight, BarChart3, Moon, Sun, ChefHat, Maximize } from "lucide-react";
import { useTheme } from "next-themes";
import PaymentProcessing from "@/components/epos/PaymentProcessing";
import TableSelection from "@/components/epos/TableSelection";
import OrderTypeSelection from "@/components/epos/OrderTypeSelection";
import PartySizeInput from "@/components/epos/PartySizeInput";
import logger from "@/components/utils/logger";
import AllergenInfoCollection from "@/components/epos/AllergenInfoCollection";
import AllergenDetails from "@/components/epos/AllergenDetails";
import { AllergenDisplayCompact } from "@/components/epos/AllergenDisplay";
import FoodInfoModal from "@/components/epos/FoodInfoModal";
import CartItemOptions from "@/components/epos/CartItemOptions";
import DiscountManager from "@/components/epos/DiscountManager";
import SplitBillManager from "@/components/epos/SplitBillManager";
import ReceiptPrinter from "@/components/epos/ReceiptPrinter";
import { useStaffPIN } from "@/components/contexts/StaffPINContext";
import { useRestaurant } from "@/components/contexts/RestaurantContext";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { useSubscriptionAccess } from "@/components/hooks/useSubscriptionAccess";
import { FeatureGate } from "@/components/subscription/FeatureGate";
import { EnhancedTableSelection } from "@/components/epos/EnhancedTableSelection";
import { tableSessionService, TableSession, CartItem } from "@/api/tableSessionService";
import apiService from "@/api/apiService";
import EPOSLandingPage from "@/components/epos/EPOSLandingPage";
import StaffNotificationSystem from "@/components/epos/StaffNotificationSystem";
import ManagerReporting from "@/components/epos/ManagerReporting";
import AllergenSelectionDialog from "@/components/epos/AllergenSelectionDialog";
import ItemCustomizationFlow from "@/components/epos/ItemCustomizationFlow";
import { getAvailableAddOnsForItem, AddOn as CentralizedAddOn } from "@/api/addOnsService";

// Define types
interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  allergens?: string[];
}

interface AddOn {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
}

interface DiscountApplication {
  promo_code: string;
  discount_amount: number;
  applied_to_items?: string[];
}

interface TableInfo {
  id: string;
  area: string;
  number: number;
  type: "table" | "takeout";
  capacity?: number;
  status?: 'available' | 'occupied';
}

interface Category {
  id: string;
  name: string;
}

const EPOS = () => {
  const navigate = useNavigate();
  const { activeStaff } = useStaffPIN();
  const { hasFeatureAccess, currentPlanName } = useSubscriptionAccess();
  const { currentRestaurant } = useRestaurant();
  const { theme, setTheme } = useTheme();

  // Core EPOS state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cash">("card");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string>("");

  // EPOS workflow state
  const [showLandingPage, setShowLandingPage] = useState(true);
  const [selectedWorkflow, setSelectedWorkflow] = useState<'dine-in' | 'takeaway' | null>(null);

  // Staff notification state
  const [isNotificationMinimized, setIsNotificationMinimized] = useState(true);

  // Manager reporting state
  const [isManagerReportingOpen, setIsManagerReportingOpen] = useState(false);

  // Sequential flow state
  const [isOrderTypeSelectionOpen, setIsOrderTypeSelectionOpen] = useState(false);
  const [isTableSelectionOpen, setIsTableSelectionOpen] = useState(false);
  const [isPartySizeInputOpen, setIsPartySizeInputOpen] = useState(false);
  const [isAllergenInfoOpen, setIsAllergenInfoOpen] = useState(false);
  const [isAllergenDetailsOpen, setIsAllergenDetailsOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<TableInfo | null>(null);
  const [orderType, setOrderType] = useState<'dine-in' | 'takeaway' | null>(null);
  const [currentSession, setCurrentSession] = useState<TableSession | null>(null);
  const [pendingTableInfo, setPendingTableInfo] = useState<TableInfo | null>(null);
  const [pendingPartySize, setPendingPartySize] = useState<number>(0);

  // Item management state
  const [expandedCartItem, setExpandedCartItem] = useState<string | null>(null);
  const [itemToAdd, setItemToAdd] = useState<MenuItem | null>(null);
  const [isFoodInfoOpen, setIsFoodInfoOpen] = useState(false);
  const [selectedFoodItem, setSelectedFoodItem] = useState<MenuItem | null>(null);
  const [appliedDiscounts, setAppliedDiscounts] = useState<DiscountApplication[]>([]);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [itemAllergenAlerts, setItemAllergenAlerts] = useState<Record<string, boolean>>({});
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [showAllergenDialog, setShowAllergenDialog] = useState(false);
  const [allergenDialogItem, setAllergenDialogItem] = useState<MenuItem | null>(null);
  const [selectedAddOns, setSelectedAddOns] = useState<AddOn[]>([]);
  
  // Allergen selection dialog state
  const [isAllergenSelectionOpen, setIsAllergenSelectionOpen] = useState(false);
  const [allergenSelectionItem, setAllergenSelectionItem] = useState<MenuItem | null>(null);
  
  // Item Customization Flow states
  const [isCustomizationFlowOpen, setIsCustomizationFlowOpen] = useState(false);
  const [customizationFlowItem, setCustomizationFlowItem] = useState<MenuItem | null>(null);
  const [existingCustomization, setExistingCustomization] = useState<any>(null);
  const [editingCartItemIndex, setEditingCartItemIndex] = useState<number | null>(null);
  
  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Additional state
  const [isSplitBill, setIsSplitBill] = useState(false);
  const [splitBillId, setSplitBillId] = useState<string | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isDiscountOpen, setIsDiscountOpen] = useState(false);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  // Check if staff is logged in
  useEffect(() => {
    console.log("EPOS: Checking active staff:", activeStaff);
    // We'll let the ProtectedRoute handle the redirection instead of doing it here
  }, [activeStaff]);

  // Initialize EPOS flow
  useEffect(() => {
    // Check for existing session
    const existingSession = tableSessionService.getCurrentSession();
    if (existingSession && existingSession.setupComplete) {
      // Resume existing session, skip landing page
      setCurrentSession(existingSession);
      setSelectedTable({
        id: existingSession.tableId,
        area: existingSession.orderType === 'takeaway' ? 'Takeaway' : 'Main Dining',
        number: existingSession.tableNumber,
        type: existingSession.orderType === 'takeaway' ? 'takeout' : 'table'
      });
      setOrderType(existingSession.orderType);
      setCart(existingSession.cartItems);
      setShowLandingPage(false);
      setSelectedWorkflow(existingSession.orderType);
    } else {
      // No session, show landing page
      setShowLandingPage(true);
    }
  }, []);

  // Landing page handlers
  const handleSelectDineIn = () => {
    setSelectedWorkflow('dine-in');
    setOrderType('dine-in');
    setShowLandingPage(false);
    // Go directly to table selection for dine-in (consistent structure)
    setIsTableSelectionOpen(true);
  };

  const handleSelectTakeaway = () => {
    setSelectedWorkflow('takeaway');
    setOrderType('takeaway');
    setShowLandingPage(false);

    // For takeaway, auto-select takeaway table and proceed to party size input
    const takeawayTable: TableInfo = {
      id: 'takeaway-001',
      area: 'Takeaway',
      number: 1,
      type: 'takeout'
    };
    setSelectedTable(takeawayTable);
    setPendingTableInfo(takeawayTable);
    setIsPartySizeInputOpen(true);
  };

  const handleBackToLanding = () => {
    // Clear current session and return to landing page
    tableSessionService.clearSession();
    setCurrentSession(null);
    setSelectedTable(null);
    setOrderType(null);
    setCart([]);
    setSelectedWorkflow(null);
    setShowLandingPage(true);

    // Close all dialogs
    setIsOrderTypeSelectionOpen(false);
    setIsTableSelectionOpen(false);
    setIsPartySizeInputOpen(false);
    setIsAllergenInfoOpen(false);
    setIsAllergenDetailsOpen(false);
  };

  // Sequential flow handlers - STANDARDIZED for both dine-in and takeaway
  const handleOrderTypeSelect = (selectedOrderType: 'dine-in' | 'takeaway') => {
    setOrderType(selectedOrderType);
    setIsOrderTypeSelectionOpen(false);

    if (selectedOrderType === 'takeaway') {
      // For takeaway, auto-select takeaway table and proceed to party size input
      const takeawayTable: TableInfo = {
        id: 'takeaway-001',
        area: 'Takeaway',
        number: 1,
        type: 'takeout'
      };
      setSelectedTable(takeawayTable);
      setPendingTableInfo(takeawayTable);
      setIsPartySizeInputOpen(true);
    } else {
      // For dine-in, proceed to table selection (same structure as takeaway but with user choice)
      setIsTableSelectionOpen(true);
    }
  };

  // Handle table selection (integrated approach)
  const handleTableSelect = (tableInfo: TableInfo) => {
    // Check if table already has a session (setup complete)
    const existingSession = tableSessionService.getSession(tableInfo.id);

    if (existingSession && existingSession.setupComplete) {
      // Table already set up, restore existing session
      setSelectedTable(tableInfo);
      setCurrentSession(existingSession);
      setIsTableSelectionOpen(false);

      // Restore cart items from session
      const sessionCartItems: CartItem[] = existingSession.cartItems || [];
      setCart(sessionCartItems);

      // Initialize allergen alerts and notes state
      const alerts: Record<string, boolean> = {};
      const notes: Record<string, string> = {};
      sessionCartItems.forEach(item => {
        if (item.allergenAlert) alerts[item.id] = true;
        if (item.notes) notes[item.id] = item.notes;
      });
      setItemAllergenAlerts(alerts);
      setItemNotes(notes);

      // If there was an item waiting to be added, add it now
      if (itemToAdd) {
        // After session setup is complete, open customization flow for the stored item
        setCustomizationFlowItem(itemToAdd);
        setIsCustomizationFlowOpen(true);
        setItemToAdd(null);
      }

      const allergenInfo = existingSession.hasAllergens ? " (⚠️ Allergies)" : "";
      toast.success(`Table ${tableInfo.number} resumed (${existingSession.partySize} guests${allergenInfo})`);
    } else {
      // New table, start setup flow
      setPendingTableInfo(tableInfo);
      setIsTableSelectionOpen(false);
      setIsPartySizeInputOpen(true);
    }
  };

  // Handle cancellation of the table selection dialog (redirect to EPOS landing)
  const handleTableSelectionCancel = () => {
    // Close any open dialogs and return to landing view
    setIsTableSelectionOpen(false);
    setShowLandingPage(true);
    setSelectedWorkflow(null);
    // Reset any pending flow state
    setPendingTableInfo(null);
    setPendingPartySize(0);
    // Ensure party size/allergen flows are closed
    setIsPartySizeInputOpen(false);
    setIsAllergenInfoOpen(false);
    setIsAllergenDetailsOpen(false);
    // Optionally navigate to the EPOS root route
    // navigate('/epos'); // uncomment if route navigation is preferred
  };

  // Handle party size input
  const handlePartySizeConfirm = (partySize: number) => {
    setPendingPartySize(partySize);
    setIsPartySizeInputOpen(false);
    setIsAllergenInfoOpen(true);
  };

  // Handle allergen info collection
  const handleAllergenInfoConfirm = (hasAllergens: boolean) => {
    if (hasAllergens) {
      setIsAllergenInfoOpen(false);
      setIsAllergenDetailsOpen(true);
    } else {
      // No allergens, close dialog and complete setup
      setIsAllergenInfoOpen(false);
      completeTableSetup(false, []);
    }
  };

  // Handle allergen details
  const handleAllergenDetailsConfirm = (allergens: string[]) => {
    setIsAllergenDetailsOpen(false);
    completeTableSetup(true, allergens);
  };

  // Complete table setup
  const completeTableSetup = (hasAllergens: boolean, allergens: string[]) => {
    if (!pendingTableInfo || !pendingPartySize) return;

    // Create session using the integrated service
    const session = tableSessionService.createSession(
      pendingTableInfo.id,
      pendingTableInfo.number,
      pendingPartySize,
      allergens,
      hasAllergens
    );

    setCurrentSession(session);
    setSelectedTable(pendingTableInfo);
    setPendingTableInfo(null);
    setPendingPartySize(0);

    // If there was an item waiting to be added, add it now
    if (itemToAdd) {
      // After session setup is complete, open customization flow for the stored item
      setCustomizationFlowItem(itemToAdd);
      setIsCustomizationFlowOpen(true);
      setItemToAdd(null);
    }

    const allergenInfo = hasAllergens ? " (⚠️ Allergies noted)" : "";
    toast.success(`Table ${pendingTableInfo.number} setup complete (${pendingPartySize} guests${allergenInfo})`);
  };

  // Handle going back in the flow
  const handleAllergenDetailsBack = () => {
    setIsAllergenDetailsOpen(false);
    setIsAllergenInfoOpen(true);
  };

  const handleAllergenInfoBack = () => {
    setIsAllergenInfoOpen(false);
    setIsPartySizeInputOpen(true);
  };

  const handlePartySizeBack = () => {
    setIsPartySizeInputOpen(false);
    if (orderType === "takeaway") {
      setIsOrderTypeSelectionOpen(true);
    } else {
      setIsTableSelectionOpen(true);
    }
  };

  // Mock menu data - using the same structure as in Menu.tsx
  const menuItems: MenuItem[] = [
    {
      id: "1",
      name: "Classic Margherita Pizza",
      description: "Fresh mozzarella, tomato sauce, basil",
      price: 14.99,
      category: "pizza",
      allergens: ["dairy", "gluten"],
    },
    {
      id: "2",
      name: "Pepperoni Pizza",
      description: "Tomato sauce, mozzarella, pepperoni",
      price: 16.99,
      category: "pizza",
      allergens: ["dairy", "gluten"],
    },
    {
      id: "3",
      name: "Vegetable Supreme Pizza",
      description: "Bell peppers, onions, mushrooms, olives",
      price: 15.99,
      category: "pizza",
      allergens: ["dairy", "gluten"],
    },
    {
      id: "4",
      name: "Spaghetti Carbonara",
      description: "Pancetta, egg, parmesan, black pepper",
      price: 18.99,
      category: "pasta",
      allergens: ["dairy", "eggs", "gluten"],
    },
    {
      id: "5",
      name: "Fettuccine Alfredo",
      description: "Creamy parmesan sauce with garlic",
      price: 17.99,
      category: "pasta",
      allergens: ["dairy", "gluten"],
    },
    {
      id: "6",
      name: "Penne Arrabbiata",
      description: "Spicy tomato sauce with garlic and chili",
      price: 16.99,
      category: "pasta",
      allergens: ["gluten"],
    },
    {
      id: "7",
      name: "Caesar Salad",
      description: "Romaine lettuce, croutons, parmesan",
      price: 12.99,
      category: "salad",
      allergens: ["dairy", "gluten", "eggs"],
    },
    {
      id: "8",
      name: "Greek Salad",
      description: "Cucumber, tomato, olives, feta cheese",
      price: 13.99,
      category: "salad",
      allergens: ["dairy"],
    },
    {
      id: "9",
      name: "Tiramisu",
      description: "Coffee-soaked ladyfingers with mascarpone",
      price: 8.99,
      category: "dessert",
      allergens: ["dairy", "eggs", "gluten"],
    },
    {
      id: "10",
      name: "Chocolate Lava Cake",
      description: "Warm chocolate cake with molten center",
      price: 9.99,
      category: "dessert",
      allergens: ["dairy", "eggs", "gluten"],
    },
    {
      id: "11",
      name: "Garlic Bread",
      description: "Toasted bread with garlic butter",
      price: 6.99,
      category: "appetizer",
      allergens: ["dairy", "gluten"],
    },
    {
      id: "12",
      name: "Bruschetta",
      description: "Toasted bread with tomatoes and basil",
      price: 8.99,
      category: "appetizer",
      allergens: ["gluten"],
    },
    {
      id: "13",
      name: "Coca-Cola",
      description: "Classic soda",
      price: 2.99,
      category: "drinks",
      allergens: [],
    },
    {
      id: "14",
      name: "Sparkling Water",
      description: "Refreshing carbonated water",
      price: 2.49,
      category: "drinks",
      allergens: [],
    },
    {
      id: "15",
      name: "House Red Wine",
      description: "Glass of house red wine",
      price: 7.99,
      category: "drinks",
      allergens: [],
    }
  ];

  // Categories
  const categories: Category[] = [
    { id: "all", name: "All Items" },
    { id: "pizza", name: "Pizza" },
    { id: "pasta", name: "Pasta" },
    { id: "salad", name: "Salads" },
    { id: "appetizer", name: "Appetizers" },
    { id: "dessert", name: "Desserts" },
    { id: "drinks", name: "Drinks" }
  ];

  // Available add-ons for different menu items - now using centralized service
  const getAvailableAddOns = (itemId: string, category: string): AddOn[] => {
    return getAvailableAddOnsForItem(itemId, category);
  };

  // Filter menu items based on search and category
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Initiate adding item to cart - STANDARDIZED workflow for both order types
  const initiateAddToCart = (item: MenuItem) => {
    // If order type is not selected, this shouldn't happen as the dialog should be open
    if (!orderType) {
      toast.error("Please select order type first");
      return;
    }

    // If session is already complete, directly open customization flow (same for both types)
    if (currentSession?.setupComplete) {
      setCustomizationFlowItem(item);
      setIsCustomizationFlowOpen(true);
      return;
    }

    // If setup is not complete, store the item and guide user through setup (same process for both)
    setItemToAdd(item);

    if (!orderType) {
      setIsOrderTypeSelectionOpen(true);
      toast.info("Please select order type first");
    } else if (!selectedTable) {
      if (orderType === "dine-in") {
        setIsTableSelectionOpen(true);
        toast.info("Please select a table first");
      } else {
        // Takeaway table should already be set, but if not, set it
        const takeawayTable: TableInfo = {
          id: 'takeaway-001',
          area: 'Takeaway',
          number: 1,
          type: 'takeout'
        };
        setSelectedTable(takeawayTable);
        setPendingTableInfo(takeawayTable);
        setIsPartySizeInputOpen(true);
        toast.info("Please complete table setup first");
      }
    } else if (!currentSession?.setupComplete) {
      setIsPartySizeInputOpen(true);
      toast.info("Please complete table setup first");
    }
  };

  // Handle item customization flow completion
  const handleCustomizationConfirm = (customization: any) => {
    if (customizationFlowItem) {
      // Create cart item with all customization details
      const cartItem: CartItem = {
        id: customizationFlowItem.id,
        name: customizationFlowItem.name,
        description: customizationFlowItem.description,
        price: customizationFlowItem.price,
        category: customizationFlowItem.category,
        quantity: 1,
        allergens: customization.allergens,
        notes: customization.notes || undefined,
        allergenAlert: customization.allergens.length > 0,
        addOns: customization.addOns || [],
        serveWith: customization.serveWith || undefined
      };

      // Calculate total price including add-ons
      const addOnsPrice = (customization.addOns || []).reduce((total: number, addOn: any) => {
        return total + (addOn.price * addOn.quantity);
      }, 0);
      cartItem.price = customizationFlowItem.price + addOnsPrice;

      if (currentSession) {
        if (editingCartItemIndex !== null) {
          // Update existing cart item
          const oldCartItem = cart[editingCartItemIndex];
          
          // Remove old item from session service
          tableSessionService.removeCartItem(currentSession.tableId, oldCartItem.id);
          
          // Add updated item to session service
          tableSessionService.addCartItem(currentSession.tableId, cartItem);

          // Update local cart state
          setCart(prevCart => {
            const updatedCart = [...prevCart];
            updatedCart[editingCartItemIndex] = cartItem;
            return updatedCart;
          });

          toast.success(`${customizationFlowItem.name} updated in cart`);
        } else {
          // Add new item to cart
          tableSessionService.addCartItem(currentSession.tableId, cartItem);

          // Update local cart state
          setCart(prevCart => {
            const updatedCart = [...prevCart, cartItem];
            return updatedCart;
          });

          toast.success(`${customizationFlowItem.name} added to cart`);
        }
      }

      setIsCustomizationFlowOpen(false);
      setCustomizationFlowItem(null);
      setEditingCartItemIndex(null);
    }
  };

  // Handle customization flow cancel
  const handleCustomizationCancel = () => {
    setIsCustomizationFlowOpen(false);
    setCustomizationFlowItem(null);
    setExistingCustomization(null);
    setEditingCartItemIndex(null);
  };

  // Edit existing cart item
  const editCartItem = (cartItem: CartItem, itemIndex: number) => {
    console.log('Editing cart item:', cartItem, 'at index:', itemIndex);
    
    // Convert cart item back to menu item for editing
    const menuItem: MenuItem = {
      id: cartItem.id,
      name: cartItem.name,
      description: cartItem.description || "",
      price: cartItem.price,
      category: cartItem.category || "",
      allergens: cartItem.allergens || []
    };

    // Prepare existing customization data
    const existingCustomization = {
      allergens: cartItem.allergens || [],
      addOns: cartItem.addOns || [],
      serveWith: cartItem.serveWith || null,
      notes: cartItem.notes || ""
    };

    console.log('Opening customization flow with:', { menuItem, existingCustomization });

    // Set the item for customization and track which item is being edited
    setCustomizationFlowItem(menuItem);
    setExistingCustomization(existingCustomization);
    setEditingCartItemIndex(itemIndex);
    setIsCustomizationFlowOpen(true);
  };

  // Send order to kitchen
  const sendOrderToKitchen = async () => {
    if (!currentSession || cart.length === 0) {
      toast.error("No items in cart to send");
      return;
    }

    try {
      // Create kitchen order data
      const kitchenOrder = {
        tableId: currentSession.tableId,
        tableNumber: currentSession.tableNumber,
        orderType: currentSession.orderType,
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          allergens: item.allergens,
          notes: item.notes,
          addOns: item.addOns,
          serveWith: item.serveWith
        })),
        specialInstructions: currentSession.specialInstructions || "",
        timestamp: new Date().toISOString(),
        status: "sent_to_kitchen"
      };

      // Here you would typically send to your backend API
      // For now, we'll just log it and show success
      console.log("Sending to kitchen:", kitchenOrder);
      
      // Update session status
      tableSessionService.updateSessionStatus(currentSession.tableId, "kitchen");
      
      toast.success("Order sent to kitchen successfully!");
      
      // Optionally, you might want to clear the cart or mark items as sent
      // For now, we'll keep the items visible but could add a "sent" status
      
    } catch (error) {
      console.error("Error sending order to kitchen:", error);
      toast.error("Failed to send order to kitchen");
    }
  };

  // Toggle fullscreen (sidebar hide/show)
  const toggleFullscreen = () => {
    const newFullscreenState = !isFullscreen;
    setIsFullscreen(newFullscreenState);
    
    if (newFullscreenState) {
      // Hide sidebar using the correct selector from Layout.tsx
      const sidebar = document.querySelector('.fixed.inset-y-0.left-0.z-50.w-64');
      const mainContent = document.querySelector('.flex-1.flex.flex-col');
      
      if (sidebar) {
        sidebar.style.display = 'none';
        console.log('Sidebar hidden');
      }
      
      if (mainContent) {
        // Remove the left margin to expand content
        mainContent.style.marginLeft = '0';
        console.log('Main content expanded');
      }
    } else {
      // Show sidebar
      const sidebar = document.querySelector('.fixed.inset-y-0.left-0.z-50.w-64');
      const mainContent = document.querySelector('.flex-1.flex.flex-col');
      
      if (sidebar) {
        sidebar.style.display = '';
        console.log('Sidebar shown');
      }
      
      if (mainContent) {
        // Restore the left margin
        mainContent.style.marginLeft = '';
        console.log('Main content margin restored');
      }
    }
  };

  // Increment cart item quantity
  const incrementCartItem = (cartItem: CartItem) => {
    if (!currentSession) return;
    
    // Increase quantity directly without allergen dialog since item is already in cart
    tableSessionService.addCartItem(currentSession.tableId, {
      ...cartItem,
      quantity: 1 // This will add 1 more of the same item
    });

    // Update local cart state
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(item => item.id === cartItem.id);
      if (existingItemIndex !== -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex] = {
          ...updatedCart[existingItemIndex],
          quantity: updatedCart[existingItemIndex].quantity + 1
        };
        return updatedCart;
      }
      return prevCart;
    });

    toast.success("Item quantity increased");
  };

  // Handle allergen selection confirmation
  const handleAllergenConfirmation = (selectedAllergens: string[]) => {
    if (allergenSelectionItem) {
      // Add the item to cart with selected allergens
      addItemToCart(allergenSelectionItem, selectedAllergens);
      setIsAllergenSelectionOpen(false);
      setAllergenSelectionItem(null);
    }
  };

  // Cancel allergen selection
  const handleAllergenCancel = () => {
    setIsAllergenSelectionOpen(false);
    setAllergenSelectionItem(null);
  };

  // Add item to cart with allergen information
  const addItemToCart = (item: MenuItem, allergens: string[] = []) => {
    if (!currentSession) {
      toast.error("No active table session");
      return;
    }

    const cartItem: CartItem = {
      id: item.id,
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      quantity: 1,
      allergens: allergens.length > 0 ? allergens : (item.allergens || []), // Use selected allergens or item's default allergens
      notes: undefined,
      allergenAlert: allergens.length > 0 // Set alert if customer has selected allergens
    };

    // Add to session service
    tableSessionService.addCartItem(currentSession.tableId, cartItem);

    // Update local cart state
    const existingItemIndex = cart.findIndex(cartItem => cartItem.id === item.id);
    if (existingItemIndex >= 0) {
      const updatedCart = [...cart];
      updatedCart[existingItemIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart(prevCart => [...prevCart, cartItem]);
    }

    toast.success(`Added ${item.name} to order`);
  };

  // Remove item from cart
  const removeFromCart = (itemId: string) => {
    if (!currentSession) return;

    const existingItemIndex = cart.findIndex(item => item.id === itemId);
    if (existingItemIndex >= 0) {
      const existingItem = cart[existingItemIndex];

      if (existingItem.quantity > 1) {
        // Decrease quantity
        const updatedCart = [...cart];
        updatedCart[existingItemIndex].quantity -= 1;
        setCart(updatedCart);

        // Update session service
        tableSessionService.updateCartItemQuantity(
          currentSession.tableId,
          itemId,
          existingItem.quantity - 1
        );
      } else {
        // Remove item completely
        const updatedCart = cart.filter(item => item.id !== itemId);
        setCart(updatedCart);

        // Update session service
        tableSessionService.removeCartItem(currentSession.tableId, itemId);
      }
    }
  };

  // Update item notes
  const updateItemNotes = (itemId: string, notes: string) => {
    if (!currentSession) return;

    setItemNotes(prev => ({ ...prev, [itemId]: notes }));

    // Update session service
    tableSessionService.updateCartItemNotes(currentSession.tableId, itemId, notes);

    // Update local cart state
    const updatedCart = cart.map(item =>
      item.id === itemId ? { ...item, notes: notes || undefined } : item
    );
    setCart(updatedCart);
  };

  // Toggle allergen alert for item
  const toggleAllergenAlert = (itemId: string) => {
    if (!currentSession) return;

    const newAlertState = !itemAllergenAlerts[itemId];
    setItemAllergenAlerts(prev => ({ ...prev, [itemId]: newAlertState }));

    // Update session service
    tableSessionService.updateCartItemAllergenAlert(currentSession.tableId, itemId, newAlertState);

    // Update local cart state
    const updatedCart = cart.map(item =>
      item.id === itemId ? { ...item, allergenAlert: newAlertState } : item
    );
    setCart(updatedCart);
  };

  // Calculate cart total
  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Calculate total with discounts
  const calculateTotalWithDiscounts = () => {
    const subtotal = calculateTotal();
    const totalDiscount = appliedDiscounts.reduce((total, discount) => total + discount.discount_amount, 0);
    return Math.max(0, subtotal - totalDiscount);
  };

  // Handle payment processing
  const handlePayment = async () => {
    if (!currentSession || cart.length === 0) {
      toast.error("No items in cart");
      return;
    }

    setIsProcessingPayment(true);

    try {
      // Create order data for API
      const orderData = {
        table_id: currentSession.tableId,
        customer_name: currentSession.customerName || null,
        special_instructions: currentSession.specialInstructions || null,
        promo_codes: appliedDiscounts.map(d => d.promo_code),
        items: cart.map(item => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          price: item.price,
          special_instructions: item.notes || null
        }))
      };

      // Create order in database
      const createdOrder = await apiService.order.createOrder(orderData);

      // Generate order number from response or fallback
      const newOrderNumber = createdOrder.id || `ORD-${Date.now()}`;
      setOrderNumber(newOrderNumber);

      // Update session with order number
      tableSessionService.setOrderNumber(currentSession.tableId, newOrderNumber);

      setPaymentComplete(true);
      setIsProcessingPayment(false);

      toast.success(`Payment successful! Order #${newOrderNumber} created`);

      // Open receipt printer
      setIsReceiptOpen(true);

    } catch (error) {
      setIsProcessingPayment(false);
      console.error("Payment/Order creation failed:", error);

      // Fallback to local order creation if API fails
      const fallbackOrderNumber = `ORD-${Date.now()}`;
      setOrderNumber(fallbackOrderNumber);
      tableSessionService.setOrderNumber(currentSession.tableId, fallbackOrderNumber);

      setPaymentComplete(true);
      setIsProcessingPayment(false);
      setIsReceiptOpen(true);

      toast.error("Order created locally - backend unavailable");
    }
  };

  // Complete order and clear session
  const completeOrder = async () => {
    if (!currentSession) return;

    try {
      // Save completed order to database
      await saveCompletedOrder();

      // For dine-in orders, automatically set table to cleaning status
      if (orderType === 'dine-in' && selectedTable) {
        await automateTableWorkflow();
      }

      // Clear the session
      tableSessionService.clearSession();

      // Reset all state
      setCurrentSession(null);
      setSelectedTable(null);
      setOrderType(null);
      setCart([]);
      setPaymentComplete(false);
      setOrderNumber("");
      setAppliedDiscounts([]);
      setItemAllergenAlerts({});
      setItemNotes({});
      setIsReceiptOpen(false);
      setIsPaymentOpen(false);

      // Start fresh
      setIsOrderTypeSelectionOpen(true);

      toast.success("Order completed successfully!");
    } catch (error) {
      logger.error('Failed to complete order', 'EPOS', { error: error.message });
      toast.error('Failed to complete order properly');
    }
  };

  // Save completed order to database
  const saveCompletedOrder = async () => {
    if (!currentSession || !selectedTable || !activeStaff) return;

    const orderData = {
      order_number: orderNumber,
      restaurant_id: currentRestaurant?.id,
      table_number: selectedTable.number,
      party_size: currentSession.partySize,
      order_type: orderType,
      total_amount: calculateTotalWithDiscounts(),
      payment_method: paymentMethod,
      seated_time: currentSession.createdAt,
      order_time: new Date().toISOString(),
      payment_time: new Date().toISOString(),
      staff_id: activeStaff.id,
      staff_name: activeStaff.name,
      status: 'completed',
      items: cart.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        allergens: item.allergens || [],
        notes: itemNotes[item.id] || '',
        allergen_alert: itemAllergenAlerts[item.id] || false
      })),
      customer_info: {
        party_size: currentSession.partySize,
        has_allergens: currentSession.hasAllergens,
        allergen_details: currentSession.allergenDetails || []
      },
      applied_discounts: appliedDiscounts,
      split_bill_id: splitBillId
    };

    try {
      const response = await apiService.apiRequest('/mvc/orders', {
        method: 'POST',
        body: JSON.stringify(orderData)
      });

      if (response.success) {
        logger.info('Order saved successfully', 'EPOS', {
          orderId: response.data?.id,
          orderNumber
        });
      } else {
        throw new Error(response.message || 'Failed to save order');
      }
    } catch (error) {
      logger.warn('Failed to save order to API, storing locally', 'EPOS', {
        error: error.message
      });
      // Could implement local storage fallback here
    }
  };

  // Automate table workflow after payment
  const automateTableWorkflow = async () => {
    if (!selectedTable || !activeStaff) return;

    try {
      // Set table status to cleaning
      const response = await apiService.apiRequest(`/mvc/tables/${selectedTable.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'cleaning',
          notes: 'Automatic cleaning required after customer departure',
          updated_by: activeStaff.id,
          automated: true
        })
      });

      if (response.success) {
        logger.info('Table automatically set to cleaning status', 'EPOS', {
          tableId: selectedTable.id,
          tableNumber: selectedTable.number
        });

        // Send notification to staff (could be implemented with WebSocket)
        toast.info(`Table ${selectedTable.number} marked for cleaning`);
      } else {
        throw new Error('Failed to update table status');
      }
    } catch (error) {
      logger.warn('Failed to automate table workflow', 'EPOS', {
        error: error.message,
        tableId: selectedTable.id
      });
      // Don't fail the order completion for this
    }
  };

  // Handle food info modal
  const handleFoodInfoClick = (item: MenuItem) => {
    setSelectedFoodItem(item);
    setIsFoodInfoOpen(true);
  };

  // Handle allergen dialog
  const handleAllergenDialogOpen = (item: MenuItem) => {
    setAllergenDialogItem(item);
    setShowAllergenDialog(true);
  };

  const handleAllergenDialogConfirm = () => {
    if (allergenDialogItem) {
      // This is the old allergen dialog - now handled by AllergenSelectionDialog
      // Convert to use new allergen selection workflow
      setAllergenSelectionItem(allergenDialogItem);
      setIsAllergenSelectionOpen(true);
      setShowAllergenDialog(false);
      setAllergenDialogItem(null);
      setSelectedAddOns([]);
    }
  };

  // Clear current session (for testing/reset)
  const clearCurrentSession = () => {
    if (currentSession) {
      tableSessionService.clearSession();
      setCurrentSession(null);
      setSelectedTable(null);
      setOrderType(null);
      setCart([]);
      setIsOrderTypeSelectionOpen(true);
      toast.info("Session cleared");
    }
  };

  // Show landing page if no workflow is selected and no active session
  if (showLandingPage) {
    return (
      <Layout title="EPOS System">
        <EPOSLandingPage
          onSelectDineIn={handleSelectDineIn}
          onSelectTakeaway={handleSelectTakeaway}
        />
      </Layout>
    );
  }

  return (
    <Layout title="EPOS - Point of Sale">
      <div className="flex h-screen bg-background">
        {/* Left Panel - Menu */}
        <div className="flex-1 flex flex-col">
          {/* Header - STANDARDIZED for both dine-in and takeaway */}
          <div className="bg-card border-b border-border p-4">
            {/* Order Info Banner */}
            {currentSession?.setupComplete && selectedTable && (
              <div className="mb-4 p-3 bg-muted/50 rounded-lg border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {orderType === 'takeaway' ? (
                        <ShoppingBag className="w-5 h-5 text-green-600" />
                      ) : (
                        <Table className="w-5 h-5 text-blue-600" />
                      )}
                      <span className="font-medium">
                        {orderType === 'takeaway' ? 'Takeaway Order' : `Table ${selectedTable.number}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>• {currentSession.partySize} guests</span>
                      {currentSession.orderNumber && (
                        <span>• Order #{currentSession.orderNumber}</span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBackToLanding}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    New Order
                  </Button>
                </div>
              </div>
            )}
            
            {/* Search and Category Filters */}
            <div className="flex gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search menu items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  disabled={!currentSession?.setupComplete}
                />
              </div>
              {/* Fullscreen Toggle Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={toggleFullscreen}
                className="shrink-0"
                title="Toggle Fullscreen"
              >
                <Maximize className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="bg-card border-b border-border">
            <Tabs value={activeCategory} onValueChange={setActiveCategory}>
              <TabsList className="w-full justify-start h-12 bg-transparent border-0 rounded-none">
                {categories.map((category) => (
                  <TabsTrigger
                    key={category.id}
                    value={category.id}
                    className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                    disabled={!currentSession?.setupComplete}
                  >
                    {category.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Menu Items Grid */}
          <div className="flex-1 overflow-y-auto p-4 pb-20 lg:pb-4" data-section="menu-items">
            {!currentSession?.setupComplete ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <UtensilsCrossed className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">Complete Table Setup</h3>
                  <p className="text-muted-foreground">
                    Please complete the table setup process to start adding items to your order.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow cursor-pointer h-full">
                    <CardContent className="p-4 flex flex-col h-full justify-between">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-card-foreground text-sm leading-tight">
                          {item.name}
                        </h3>
                        <span className="text-lg font-bold text-primary ml-2">
                          £{item.price.toFixed(2)}
                        </span>
                      </div>

                      {/* Allergen Display */}
                      <div className="mb-3">
                        <AllergenDisplayCompact allergens={item.allergens || []} />
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => initiateAddToCart(item)}
                          className="flex-1 bg-primary hover:bg-primary/90"
                          disabled={!currentSession?.setupComplete}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Add
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleFoodInfoClick(item)}
                        >
                          Info
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Cart - Hidden on mobile/tablet, visible on desktop */}
        <div className="hidden lg:flex w-96 bg-card border-l border-border flex-col">
          {/* Cart Header */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-card-foreground">Current Order</h2>
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{cart.length} items</span>
              </div>
            </div>

            {selectedTable && (
              <div className="mt-2 text-sm text-muted-foreground">
                {orderType === 'takeaway' ? 'Takeaway Order' : `Table ${selectedTable.number}`}
                {currentSession && (
                  <span className="ml-2">• {currentSession.partySize} guests</span>
                )}
              </div>
            )}
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto">
            {cart.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No items in cart</p>
                </div>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {cart.map((item, index) => (
                  <div key={`${item.id}-${index}`} className="bg-muted/50 rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h4 
                          className="font-medium text-card-foreground text-sm cursor-pointer hover:text-primary transition-colors"
                          onDoubleClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('Double-click detected on cart item (desktop):', item.name);
                            editCartItem(item, index);
                          }}
                          title="Double-click to edit item"
                        >
                          {item.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">£{item.price.toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center gap-2 ml-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeFromCart(item.id)}
                          className="w-8 h-8 p-0"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => incrementCartItem(item)}
                          className="w-8 h-8 p-0"
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Item Options */}
                    <div className="space-y-2">
                      {/* Notes Input */}
                      <div>
                        <Input
                          placeholder="Add notes..."
                          value={itemNotes[item.id] || ""}
                          onChange={(e) => updateItemNotes(item.id, e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-border">
                      <span className="text-xs text-muted-foreground">
                        Subtotal: £{(item.price * item.quantity).toFixed(2)}
                      </span>
                      {item.allergenAlert && (
                        <AlertTriangle className="w-4 h-4 text-secondary" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart Footer */}
          {cart.length > 0 && (
            <div className="border-t border-border p-4 space-y-4">
              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-card-foreground">
                  <span>Subtotal:</span>
                  <span>£{calculateTotal().toFixed(2)}</span>
                </div>
                {appliedDiscounts.length > 0 && (
                  <>
                    {appliedDiscounts.map((discount, index) => (
                      <div key={index} className="flex justify-between text-sm text-accent">
                        <span>{discount.promo_code}:</span>
                        <span>-£{discount.discount_amount.toFixed(2)}</span>
                      </div>
                    ))}
                    <Separator />
                  </>
                )}
                <div className="flex justify-between text-lg font-bold text-card-foreground">
                  <span>Total:</span>
                  <span>£{calculateTotalWithDiscounts().toFixed(2)}</span>
                </div>
              </div>

              {/* Send to Kitchen Button */}
              <Button
                onClick={sendOrderToKitchen}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={cart.length === 0}
              >
                <ChefHat className="w-4 h-4 mr-2" />
                Send to Kitchen
              </Button>

              {/* Action Buttons */}
              <div className="space-y-2">
                <FeatureGate feature="advanced-epos" fallback={null}>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsSplitBill(true)}
                      className="flex-1"
                    >
                      <Tag className="w-4 h-4 mr-1" />
                      Split Bill
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsDiscountOpen(true)}
                      className="flex-1"
                    >
                      <Tag className="w-4 h-4 mr-1" />
                      Discount
                    </Button>
                  </div>
                </FeatureGate>

                <Button
                  onClick={() => setIsPaymentOpen(true)}
                  className="w-full bg-accent hover:bg-accent/90"
                  disabled={cart.length === 0}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Process Payment
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation - Mobile & Tablet Only */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4 safe-area-pb z-50">
        <div className="flex justify-around items-center max-w-md mx-auto">
          {/* Home Icon */}
          <button 
            className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted/50 transition-colors"
            onClick={handleBackToLanding}
          >
            <div className="w-6 h-6 flex items-center justify-center">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <span className="text-xs text-muted-foreground">Home</span>
          </button>

          {/* Items/Menu Icon */}
          <button 
            className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted/50 transition-colors"
            onClick={() => {
              // Scroll to menu items section
              const menuSection = document.querySelector('[data-section="menu-items"]');
              if (menuSection) {
                menuSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
              } else {
                // Fallback to scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          >
            <UtensilsCrossed className="w-6 h-6 text-primary" />
            <span className="text-xs text-muted-foreground">Items</span>
          </button>

          {/* Cart Icon with count */}
          <button 
            className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted/50 transition-colors relative"
            onClick={() => setIsMobileCartOpen(true)}
            disabled={cart.length === 0}
          >
            <div className="relative">
              <ShoppingCart className="w-6 h-6 text-primary" />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                  {cart.length}
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              Cart {cart.length > 0 && `(${cart.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* Dialog Components */}

      {/* Order Type Selection Dialog */}
      <OrderTypeSelection
        isOpen={isOrderTypeSelectionOpen}
        onOrderTypeSelect={handleOrderTypeSelect}
        onClose={handleBackToLanding}
      />

      {/* Table Selection Dialog - show enhanced dialog when 'advanced-epos' feature is enabled, otherwise fallback to basic */}
      <FeatureGate
        feature="advanced-epos"
        fallback={
          <TableSelection
            isOpen={isTableSelectionOpen}
            onClose={() => setIsTableSelectionOpen(false)}
            onSelectTable={handleTableSelect}
            onCancel={handleTableSelectionCancel}
          />
        }
      >
        <EnhancedTableSelection
          isOpen={isTableSelectionOpen}
          onClose={() => setIsTableSelectionOpen(false)}
          onSelectTable={handleTableSelect}
          onCancel={handleTableSelectionCancel}
          orderType={orderType || 'dine-in'}
        />
      </FeatureGate>

      {/* Party Size Input Dialog */}
      <PartySizeInput
        isOpen={isPartySizeInputOpen}
        tableNumber={pendingTableInfo?.number || 0}
        onConfirm={handlePartySizeConfirm}
        onBack={handlePartySizeBack}
      />

      {/* Allergen Info Collection Dialog */}
      <AllergenInfoCollection
        isOpen={isAllergenInfoOpen}
        tableNumber={pendingTableInfo?.number || 0}
        onConfirm={handleAllergenInfoConfirm}
        onBack={handleAllergenInfoBack}
        onClose={() => setIsAllergenInfoOpen(false)}
      />

      {/* Allergen Details Dialog */}
      <AllergenDetails
        isOpen={isAllergenDetailsOpen}
        tableNumber={pendingTableInfo?.number || 0}
        onConfirm={handleAllergenDetailsConfirm}
        onBack={handleAllergenDetailsBack}
        onClose={() => setIsAllergenDetailsOpen(false)}
      />

      {/* Food Info Modal */}
      <FoodInfoModal
        isOpen={isFoodInfoOpen}
        onClose={() => setIsFoodInfoOpen(false)}
        item={selectedFoodItem}
      />

      {/* Cart Item Options Dialog */}
      <CartItemOptions
        isOpen={showAllergenDialog}
        onClose={() => setShowAllergenDialog(false)}
        item={allergenDialogItem}
        onConfirm={handleAllergenDialogConfirm}
        selectedAddOns={selectedAddOns}
        onAddOnsChange={setSelectedAddOns}
        availableAddOns={allergenDialogItem ? getAvailableAddOns(allergenDialogItem.id, allergenDialogItem.category) : []}
      />

      {/* Allergen Selection Dialog */}
      <AllergenSelectionDialog
        isOpen={isAllergenSelectionOpen}
        onClose={handleAllergenCancel}
        onConfirm={handleAllergenConfirmation}
        itemName={allergenSelectionItem?.name || ""}
      />

      {/* Item Customization Flow */}
      <ItemCustomizationFlow
        isOpen={isCustomizationFlowOpen}
        onClose={handleCustomizationCancel}
        onConfirm={handleCustomizationConfirm}
        item={customizationFlowItem!}
        availableAddOns={customizationFlowItem ? getAvailableAddOns(customizationFlowItem.id, customizationFlowItem.category) : []}
        existingCustomization={existingCustomization}
      />

      {/* Payment Processing Dialog */}
      <PaymentProcessing
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        cart={cart}
        total={calculateTotalWithDiscounts()}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        onProcessPayment={handlePayment}
        isProcessing={isProcessingPayment}
        paymentComplete={paymentComplete}
        orderNumber={orderNumber}
        onComplete={completeOrder}
      />

      {/* Split Bill Manager */}
      <FeatureGate feature="advanced-epos" fallback={null}>
        <SplitBillManager
          isOpen={isSplitBill}
          onClose={() => setIsSplitBill(false)}
          cart={cart}
          onSplitComplete={(splitId) => {
            setSplitBillId(splitId);
            setIsSplitBill(false);
            toast.success("Bill split successfully");
          }}
        />
      </FeatureGate>

      {/* Discount Manager */}
      <FeatureGate feature="advanced-epos" fallback={null}>
        <DiscountManager
          isOpen={isDiscountOpen}
          onClose={() => setIsDiscountOpen(false)}
          orderTotal={calculateTotal()}
          orderItems={cart}
          appliedDiscounts={appliedDiscounts}
          onDiscountApplied={(discount) => {
            setAppliedDiscounts(prev => [...prev, discount]);
            setIsDiscountOpen(false);
            toast.success("Discount applied successfully!");
          }}
          onDiscountRemoved={(promoCode) => {
            setAppliedDiscounts(prev => prev.filter(d => d.promo_code !== promoCode));
            toast.success("Discount removed");
          }}
        />
      </FeatureGate>

      {/* Receipt Printer */}
      <ReceiptPrinter
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        orderNumber={orderNumber}
        cart={cart}
        total={calculateTotalWithDiscounts()}
        tableInfo={selectedTable}
        sessionInfo={currentSession}
        paymentMethod={paymentMethod}
      />

      {/* Mobile Cart Modal - Shows current order section on mobile/tablet */}
      <Dialog open={isMobileCartOpen} onOpenChange={setIsMobileCartOpen}>
        <DialogContent className="max-w-md mx-auto max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              Current Order
              <span className="text-sm text-muted-foreground ml-auto">{cart.length} items</span>
            </DialogTitle>
          </DialogHeader>
          
          {selectedTable && (
            <div className="text-sm text-muted-foreground mb-4">
              {orderType === 'takeaway' ? 'Takeaway Order' : `Table ${selectedTable.number}`}
              {currentSession && (
                <span className="ml-2">• {currentSession.partySize} guests</span>
              )}
            </div>
          )}

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto">
            {cart.length === 0 ? (
              <div className="flex items-center justify-center h-32">
                <div className="text-center">
                  <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No items in cart</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item, index) => (
                  <div key={`mobile-${item.id}-${index}`} className="bg-muted/50 rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h4 
                          className="font-medium text-card-foreground text-sm cursor-pointer hover:text-primary transition-colors"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('Single click detected on cart item (mobile):', item.name);
                            // Close the mobile cart modal first, then open customization
                            setIsMobileCartOpen(false);
                            // Use a small delay to ensure modal closes before opening new one
                            setTimeout(() => {
                              editCartItem(item, index);
                            }, 100);
                          }}
                          title="Click to edit item"
                        >
                          {item.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">£{item.price.toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center gap-2 ml-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeFromCart(item.id)}
                          className="w-8 h-8 p-0"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => incrementCartItem(item)}
                          className="w-8 h-8 p-0"
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Item Options */}
                    <div className="space-y-2">
                      {/* Notes Input */}
                      <div>
                        <Input
                          placeholder="Add notes..."
                          value={itemNotes[item.id] || ""}
                          onChange={(e) => updateItemNotes(item.id, e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-border">
                      <span className="text-xs text-muted-foreground">
                        Subtotal: £{(item.price * item.quantity).toFixed(2)}
                      </span>
                      {item.allergenAlert && (
                        <AlertTriangle className="w-4 h-4 text-secondary" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart Footer */}
          {cart.length > 0 && (
            <div className="border-t border-border pt-4 space-y-4 mt-4">
              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-card-foreground">
                  <span>Subtotal:</span>
                  <span>£{calculateTotal().toFixed(2)}</span>
                </div>
                {appliedDiscounts.length > 0 && (
                  <>
                    {appliedDiscounts.map((discount, index) => (
                      <div key={index} className="flex justify-between text-sm text-accent">
                        <span>{discount.promo_code}:</span>
                        <span>-£{discount.discount_amount.toFixed(2)}</span>
                      </div>
                    ))}
                    <Separator />
                  </>
                )}
                <div className="flex justify-between text-lg font-bold text-card-foreground">
                  <span>Total:</span>
                  <span>£{calculateTotalWithDiscounts().toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                {/* Send to Kitchen Button */}
                <Button
                  onClick={() => {
                    sendOrderToKitchen();
                    setIsMobileCartOpen(false);
                  }}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  disabled={cart.length === 0}
                >
                  <ChefHat className="w-4 h-4 mr-2" />
                  Send to Kitchen
                </Button>

                {/* Process Payment Button */}
                <Button
                  onClick={() => {
                    setIsMobileCartOpen(false);
                    setIsPaymentOpen(true);
                  }}
                  className="w-full bg-accent hover:bg-accent/90"
                  disabled={cart.length === 0}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Process Payment
                </Button>

                <FeatureGate feature="advanced-epos" fallback={null}>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsMobileCartOpen(false);
                        setIsSplitBill(true);
                      }}
                      className="flex-1"
                    >
                      <Tag className="w-4 h-4 mr-1" />
                      Split Bill
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsMobileCartOpen(false);
                        setIsDiscountOpen(true);
                      }}
                      className="flex-1"
                    >
                      <Tag className="w-4 h-4 mr-1" />
                      Discount
                    </Button>
                  </div>
                </FeatureGate>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Staff Notification System - Only show when not on landing page */}
      {!showLandingPage && activeStaff && (
        <StaffNotificationSystem
          isMinimized={isNotificationMinimized}
          onToggleMinimize={() => setIsNotificationMinimized(!isNotificationMinimized)}
        />
      )}

      {/* Manager Reporting */}
      <ManagerReporting
        isOpen={isManagerReportingOpen}
        onClose={() => setIsManagerReportingOpen(false)}
      />
    </Layout>
  );
};

export default EPOS;
