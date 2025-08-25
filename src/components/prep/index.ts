// Prep Module Components
export { default as PrepModule } from './PrepModule';
export { default as PrepDashboard } from './PrepDashboard';
export { default as PrepItemsManagement } from './PrepItemsManagement';
export { default as InventoryManagement } from './InventoryManagement';
export { default as ProductionPlanning } from './ProductionPlanning';

// Re-export types and services for convenience
export * from '@/api/prepDataService';

// Main entry point for the prep management system
export { default } from './PrepModule';
