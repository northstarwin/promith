import { useState, useMemo } from 'react';
import { Task } from '@/data/types';

export const useTaskFilters = (tasks: Task[]) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<Task['status'] | 'all'>('all');
  const [stationFilter, setStationFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<{ start: Date | null; end: Date | null }>({
    start: null,
    end: null
  });

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Search filter
      const matchesSearch = searchTerm === '' || 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;

      // Station filter
      const matchesStation = stationFilter === 'all' || task.stationId === stationFilter;

      // Assignee filter
      const matchesAssignee = assigneeFilter === 'all' || (task.assignedTo && task.assignedTo.includes(assigneeFilter));

      // Date range filter
      const taskDate = new Date(task.createdAt);
      const matchesDateRange = (!dateRange.start || taskDate >= dateRange.start) &&
                              (!dateRange.end || taskDate <= dateRange.end);

      return matchesSearch && matchesStatus && matchesStation && matchesAssignee && matchesDateRange;
    });
  }, [tasks, searchTerm, statusFilter, stationFilter, assigneeFilter, dateRange]);

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setStationFilter('all');
    setAssigneeFilter('all');
    setDateRange({ start: null, end: null });
  };

  return {
    filteredTasks,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    stationFilter,
    setStationFilter,
    assigneeFilter,
    setAssigneeFilter,
    dateRange,
    setDateRange,
    resetFilters
  };
};
