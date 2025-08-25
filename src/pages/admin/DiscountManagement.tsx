import React from 'react';
import Layout from '@/layout/Layout';
import AdminDiscountManagement from '@/components/admin/AdminDiscountManagement';

const DiscountManagement: React.FC = () => {
  return (
    <Layout title="Discount Management" requiredRoles={["admin", "manager"]} requiresFullAccess>
      <AdminDiscountManagement />
    </Layout>
  );
};

export default DiscountManagement;
