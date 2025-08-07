import React, { useState, useEffect } from 'react';
import { notificationApi } from '../../services/notificationService';
import { customerApi } from '../../services/customerService';
import { useAuth } from '../../hooks/AuthContext';
import { dataFilter } from '../../utils/dataFilter';
import type { Notification, Customer } from '../../types';

const NotificationPage: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customerId: '',
    message: '',
    type: 'reminder' as Notification['type'],
  });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [notificationsData, customersData] = await Promise.all([
        notificationApi.getAll(user),
        customerApi.getAll(user),
      ]);
      setNotifications(notificationsData);
      setCustomers(customersData);
    } catch (err) {
      setError('Failed to fetch data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Check if user can create notifications
      if (!dataFilter.canCreate(user)) {
        setError('You do not have permission to create notifications');
        return;
      }

      const notificationData = {
        ...formData,
        customerId: parseInt(formData.customerId),
        dateCreated: new Date().toISOString().split('T')[0],
      };

      await notificationApi.create(notificationData, user);
      setShowForm(false);
      setFormData({
        customerId: '',
        message: '',
        type: 'reminder',
      });
      await fetchData();
    } catch (err) {
      setError('Failed to create notification');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      try {
        await notificationApi.delete(id);
        await fetchData();
      } catch (err) {
        setError('Failed to delete notification');
      }
    }
  };

  const getCustomerName = (customerId: number) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unknown';
  };

  const getTypeColor = (type: Notification['type']) => {
    switch (type) {
      case 'reminder':
        return 'bg-blue-100 text-blue-800';
      case 'approval':
        return 'bg-green-100 text-green-800';
      case 'alert':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: Notification['type']) => {
    switch (type) {
      case 'reminder':
        return '⏰';
      case 'approval':
        return '✅';
      case 'alert':
        return '⚠️';
      default:
        return '📢';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Notifications & Alerts</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Create Notification
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create New Notification</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as Notification['type'] })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="reminder">Reminder</option>
                <option value="approval">Approval</option>
                <option value="alert">Alert</option>
              </select>
              <textarea
                placeholder="Notification Message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                rows={4}
                required
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({
                      customerId: '',
                      message: '',
                      type: 'reminder',
                    });
                  }}
                  className="flex-1 bg-gray-600 text-white py-2 rounded-md hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div key={notification.id} className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="text-2xl">{getTypeIcon(notification.type)}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(notification.type)}`}>
                      {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                    </span>
                    <span className="text-sm text-gray-500">
                      {getCustomerName(notification.customerId)}
                    </span>
                    <span className="text-sm text-gray-400">•</span>
                    <span className="text-sm text-gray-500">
                      {notification.dateCreated}
                    </span>
                  </div>
                  <p className="text-gray-900">{notification.message}</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(notification.id)}
                className="text-red-600 hover:text-red-900 text-sm ml-4"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {notifications.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-6xl mb-4">📭</div>
          <p>No notifications found</p>
        </div>
      )}
    </div>
  );
};

export default NotificationPage;
