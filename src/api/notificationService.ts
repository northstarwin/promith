import { Notification, NotificationType, NotificationPriority } from "@/data/notification";

// Storage key for notifications
const NOTIFICATIONS_KEY = 'notifications';

// Get all notifications from localStorage
export const getAllNotifications = (): Notification[] => {
  const notificationsJson = localStorage.getItem(NOTIFICATIONS_KEY);
  return notificationsJson ? JSON.parse(notificationsJson) : [];
};

// Add a new notification
export const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>): Notification => {
  const allNotifications = getAllNotifications();
  
  // Create a new notification with generated ID and timestamp
  const newNotification: Notification = {
    ...notification,
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    isRead: false
  };
  
  // Add to the beginning of the array (newest first)
  allNotifications.unshift(newNotification);
  
  // Save to localStorage
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(allNotifications));
  
  return newNotification;
};

// Mark a notification as read
export const markNotificationAsRead = (notificationId: string): void => {
  const allNotifications = getAllNotifications();
  const index = allNotifications.findIndex(n => n.id === notificationId);
  
  if (index !== -1) {
    allNotifications[index].isRead = true;
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(allNotifications));
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = (): void => {
  const allNotifications = getAllNotifications();
  
  const updatedNotifications = allNotifications.map(notification => ({
    ...notification,
    isRead: true
  }));
  
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedNotifications));
};

// Delete a notification
export const deleteNotification = (notificationId: string): void => {
  const allNotifications = getAllNotifications();
  const filteredNotifications = allNotifications.filter(n => n.id !== notificationId);
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(filteredNotifications));
};

// Delete all notifications
export const deleteAllNotifications = (): void => {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([]));
};

// Get unread notification count
export const getUnreadNotificationCount = (): number => {
  const allNotifications = getAllNotifications();
  return allNotifications.filter(n => !n.isRead).length;
};

// Initialize mock notifications for testing
export const initializeMockNotifications = (): void => {
  // Only initialize if no notifications exist yet
  if (getAllNotifications().length === 0) {
    const mockNotifications: Omit<Notification, 'id' | 'timestamp' | 'isRead'>[] = [
      {
        title: 'Low inventory alert',
        message: 'Tomatoes are running low. Current stock: 5 units',
        type: 'inventory',
        priority: 'high',
        relatedId: 'inv-123'
      },
      {
        title: 'New reservation',
        message: 'New reservation for Smith party of 4 at 7:00 PM',
        type: 'reservation',
        priority: 'medium',
        link: '/reservations',
        relatedId: 'res-456'
      },
      {
        title: 'Staff schedule updated',
        message: 'The staff schedule for next week has been updated',
        type: 'staff',
        priority: 'low',
        link: '/staff'
      },
      {
        title: 'System update',
        message: 'The system will be updated tonight at 2:00 AM',
        type: 'info',
        priority: 'medium'
      }
    ];
    
    // Add each mock notification
    mockNotifications.forEach(notification => {
      addNotification(notification);
    });
    
    console.log('Initialized mock notifications');
  }
};
