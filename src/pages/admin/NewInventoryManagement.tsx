import React from 'react';
import Layout from '@/layout/Layout';
import NewInventoryDashboard from '@/components/inventory/NewInventoryDashboard';

export default function NewInventoryManagement() {
  return (
    <Layout title="Inventory Management">
      <NewInventoryDashboard />
    </Layout>
  );
}
