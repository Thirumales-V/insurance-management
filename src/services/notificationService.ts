import axiosInstance from './axiosInstance';
import { dataFilter } from '../utils/dataFilter';
import type { Notification, User } from '../types';

export const notificationApi = {
  getAll: async (currentUser?: Omit<User, 'password'> | null): Promise<Notification[]> => {
    const response = await axiosInstance.get('/notifications');
    const notifications = response.data;
    
    if (!currentUser) return notifications;
    
    // Filter notifications based on user role
    return dataFilter.filterByUser(notifications, currentUser);
  },

  getByCustomerId: async (customerId: number, currentUser?: Omit<User, 'password'> | null): Promise<Notification[]> => {
    const response = await axiosInstance.get(`/notifications?customerId=${customerId}`);
    const notifications = response.data;
    
    if (!currentUser) return notifications;
    
    // Check if user can view these notifications
    return notifications.filter((notification: Notification) => 
      dataFilter.canModify(notification, currentUser)
    );
  },

  create: async (notification: Omit<Notification, 'id'>, currentUser?: Omit<User, 'password'> | null): Promise<Notification> => {
    // Check if user can create notifications
    if (currentUser && !dataFilter.canCreate(currentUser)) {
      throw new Error('Access denied: Cannot create notifications');
    }

    const notificationData = {
      ...notification,
      userId: currentUser?.id || null,
      dateCreated: new Date().toISOString(),
    };

    const response = await axiosInstance.post('/notifications', notificationData);
    return response.data;
  },

  markAsRead: async (id: number): Promise<Notification> => {
    const response = await axiosInstance.patch(`/notifications/${id}`, { read: true });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/notifications/${id}`);
  },
};
