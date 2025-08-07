import axiosInstance from './axiosInstance';
import type { Claim } from '../types';
import { dataFilter } from '../utils/dataFilter';

export const claimApi = {
  getAll: async (currentUser?: any): Promise<Claim[]> => {
    const response = await axiosInstance.get('/claims');
    const data = response.data;
    
    // Filter data based on user permissions
    return currentUser ? dataFilter.filterByUser(data, currentUser) : data;
  },

  getById: async (id: number): Promise<Claim> => {
    const response = await axiosInstance.get(`/claims/${id}`);
    return response.data;
  },

  getByCustomerId: async (customerId: number, currentUser?: any): Promise<Claim[]> => {
    const response = await axiosInstance.get(`/claims?customerId=${customerId}`);
    const data = response.data;
    
    // Filter data based on user permissions
    return currentUser ? dataFilter.filterByUser(data, currentUser) : data;
  },

  getByPolicyId: async (policyId: number, currentUser?: any): Promise<Claim[]> => {
    const response = await axiosInstance.get(`/claims?policyId=${policyId}`);
    const data = response.data;
    
    // Filter data based on user permissions
    return currentUser ? dataFilter.filterByUser(data, currentUser) : data;
  },

  create: async (claim: Omit<Claim, 'id'>, currentUser?: any): Promise<Claim> => {
    // Add user context to the data
    const claimData = currentUser ? 
      dataFilter.addUserContext(claim, currentUser) : 
      claim;
    
    const response = await axiosInstance.post('/claims', claimData);
    return response.data;
  },

  update: async (id: number, claim: Partial<Claim>): Promise<Claim> => {
    const response = await axiosInstance.put(`/claims/${id}`, claim);
    return response.data;
  },

  updateStatus: async (id: number, status: Claim['status']): Promise<Claim> => {
    const response = await axiosInstance.patch(`/claims/${id}`, { status });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/claims/${id}`);
  },
};
