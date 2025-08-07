import axiosInstance from './axiosInstance';
import type { Customer } from '../types';
import { dataFilter } from '../utils/dataFilter';

export const customerApi = {
  getAll: async (currentUser?: any): Promise<Customer[]> => {
    const response = await axiosInstance.get('/customers');
    const data = response.data;
    
    // Filter data based on user permissions
    return currentUser ? dataFilter.filterByUser(data, currentUser) : data;
  },

  getById: async (id: number): Promise<Customer> => {
    const response = await axiosInstance.get(`/customers/${id}`);
    return response.data;
  },

  create: async (customer: Omit<Customer, 'id'>, currentUser?: any): Promise<Customer> => {
    // Add user context to the data
    const customerData = currentUser ? 
      dataFilter.addUserContext(customer, currentUser) : 
      customer;
    
    const response = await axiosInstance.post('/customers', customerData);
    return response.data;
  },

  update: async (id: number, customer: Partial<Customer>): Promise<Customer> => {
    const response = await axiosInstance.put(`/customers/${id}`, customer);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/customers/${id}`);
  },

  search: async (query: string, currentUser?: any): Promise<Customer[]> => {
    const response = await axiosInstance.get(`/customers?q=${query}`);
    const data = response.data;
    
    // Filter search results based on user permissions
    return currentUser ? dataFilter.filterByUser(data, currentUser) : data;
  },
};
