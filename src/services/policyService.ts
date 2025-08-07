import axiosInstance from './axiosInstance';
import type { Policy } from '../types';
import { dataFilter } from '../utils/dataFilter';

export const policyApi = {
  getAll: async (currentUser?: any): Promise<Policy[]> => {
    const response = await axiosInstance.get('/policies');
    const data = response.data;
    
    // Filter data based on user permissions
    return currentUser ? dataFilter.filterByUser(data, currentUser) : data;
  },

  getById: async (id: number): Promise<Policy> => {
    const response = await axiosInstance.get(`/policies/${id}`);
    return response.data;
  },

  getByCustomerId: async (customerId: number, currentUser?: any): Promise<Policy[]> => {
    const response = await axiosInstance.get(`/policies?customerId=${customerId}`);
    const data = response.data;
    
    // Filter data based on user permissions
    return currentUser ? dataFilter.filterByUser(data, currentUser) : data;
  },

  getByAgentId: async (agentId: number, currentUser?: any): Promise<Policy[]> => {
    const response = await axiosInstance.get(`/policies?agentId=${agentId}`);
    const data = response.data;
    
    // Filter data based on user permissions
    return currentUser ? dataFilter.filterByUser(data, currentUser) : data;
  },

  create: async (policy: Omit<Policy, 'id'>, currentUser?: any): Promise<Policy> => {
    // Add user context to the data
    const policyData = currentUser ? 
      dataFilter.addUserContext(policy, currentUser) : 
      policy;
    
    const response = await axiosInstance.post('/policies', policyData);
    return response.data;
  },

  update: async (id: number, policy: Partial<Policy>): Promise<Policy> => {
    const response = await axiosInstance.put(`/policies/${id}`, policy);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/policies/${id}`);
  },
};
