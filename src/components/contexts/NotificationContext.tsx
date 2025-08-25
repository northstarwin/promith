import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Notification, NotificationType, NotificationPriority } from '@/data/notification';
import { 
  getAllNotifications, 
  addNotification as addNotificationService, 
  markNotificationAsRead, 
  markAllNotificationsAsRead, 
  deleteNotification, 
  deleteAllNotifications,
  initializeMockNotifications
} from '@/api/notificationService';
import { toast } from '@/components/ui/sonner';

// Define context type
interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (notificationId: string) => void;
  clearAllNotifications: () => void;
  showToast: (type: NotificationType, title: string, message: string) => void;
}

// Create context with default values
const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  unreadCount: 0,
  addNotification: () => {},
  markAsRead: () => {},
  markAllAsRead: () => {},
  deleteNotification: () => {},
  clearAllNotifications: () => {},
  showToast: () => {}
});

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider = ({ children }: NotificationProviderProps) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // Load notifications from localStorage on mount
  useEffect(() => {
    // Initialize mock notifications for testing
    initializeMockNotifications();
    
    // Load all notifications
    const loadedNotifications = getAllNotifications();
    setNotifications(loadedNotifications);
    
    // Calculate unread count
    const unreadNotifications = loadedNotifications.filter(n => !n.isRead);
    setUnreadCount(unreadNotifications.length);
  }, []);

  // Add a new notification
  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
    const newNotification = addNotificationService(notification);
    setNotifications(prev => [newNotification, ...prev]);
    setUnreadCount(prev => prev + 1);
    
    // Optionally show a toast for high priority notifications
    if (notification.priority === 'high') {
      showToast(notification.type, notification.title, notification.message);
    }
  };

  // Mark a notification as read
  const markAsRead = (notificationId: string) => {
    markNotificationAsRead(notificationId);
    
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, isRead: true } 
          : notification
      )
    );
    
    // Recalculate unread count
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    markAllNotificationsAsRead();
    
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, isRead: true }))
    );
    
    setUnreadCount(0);
  };

  // Delete a notification
  const deleteNotificationHandler = (notificationId: string) => {
    deleteNotification(notificationId);
    
    const notificationToDelete = notifications.find(n => n.id === notificationId);
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    
    // Update unread count if the deleted notification was unread
    if (notificationToDelete && !notificationToDelete.isRead) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    deleteAllNotifications();
    setNotifications([]);
    setUnreadCount(0);
  };

  // Show a toast notification
  const showToast = (type: NotificationType, title: string, message: string) => {
    switch (type) {
      case 'success':
        toast.success(title, { description: message });
        break;
      case 'error':
        toast.error(title, { description: message });
        break;
      case 'warning':
        toast.warning(title, { description: message });
        break;
      default:
        toast.info(title, { description: message });
        break;
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification: deleteNotificationHandler,
        clearAllNotifications,
        showToast
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook for using notification context
export const useNotifications = () => useContext(NotificationContext);
