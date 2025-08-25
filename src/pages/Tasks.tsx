import React from 'react';
import Layout from '@/layout/Layout';
import TaskModuleMain from '@/components/tasks/TaskModuleMain';
import { User } from '@/data/types';

const Tasks = () => {
  // Demo user for task management - replace with actual user context
  const demoUser: User = {
    id: 'user-1',
    name: 'John Manager',
    role: 'admin',
    permissions: ['task:create', 'task:review', 'task:assign', 'task:view_all'],
    hireDate: '2023-01-15'
  };

  return (
    <Layout title="Task Management">
      <TaskModuleMain user={demoUser} />
    </Layout>
  );
};

export default Tasks;