import axiosInstance from './axiosInstance';
import { dataFilter } from '../utils/dataFilter';
import type { Agent, User } from '../types';

interface CreateAgentData {
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  department: string;
}

export const agentApi = {
  async getAll(currentUser?: Omit<User, 'password'> | null): Promise<Agent[]> {
    try {
      const response = await axiosInstance.get('/agents');
      const agents = response.data;
      
      if (!currentUser) return agents;
      
      // Filter agents based on user role
      return dataFilter.filterByUser(agents, currentUser);
    } catch (error) {
      console.error('Error fetching agents:', error);
      throw error;
    }
  },

  async getById(id: number, currentUser?: Omit<User, 'password'> | null): Promise<Agent> {
    try {
      const response = await axiosInstance.get(`/agents/${id}`);
      const agent = response.data;
      
      if (!currentUser) return agent;
      
      // Check if user can modify this agent (using as view permission)
      if (!dataFilter.canModify(agent, currentUser)) {
        throw new Error('Access denied');
      }
      
      return agent;
    } catch (error) {
      console.error('Error fetching agent:', error);
      throw error;
    }
  },

  async create(data: CreateAgentData, currentUser?: Omit<User, 'password'> | null): Promise<Agent> {
    try {
      // Check if user can create agents
      if (currentUser && !dataFilter.canCreate(currentUser)) {
        throw new Error('Access denied: Cannot create agents');
      }

      const agentData = {
        ...data,
        userId: currentUser?.id || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const response = await axiosInstance.post('/agents', agentData);
      return response.data;
    } catch (error) {
      console.error('Error creating agent:', error);
      throw error;
    }
  },

  async update(id: number, data: Partial<CreateAgentData>): Promise<Agent> {
    try {
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString(),
      };

      const response = await axiosInstance.put(`/agents/${id}`, updateData);
      return response.data;
    } catch (error) {
      console.error('Error updating agent:', error);
      throw error;
    }
  },

  async delete(id: number): Promise<void> {
    try {
      await axiosInstance.delete(`/agents/${id}`);
    } catch (error) {
      console.error('Error deleting agent:', error);
      throw error;
    }
  },

  async search(query: string, currentUser?: Omit<User, 'password'> | null): Promise<Agent[]> {
    try {
      const response = await axiosInstance.get(`/agents?q=${encodeURIComponent(query)}`);
      const agents = response.data;
      
      if (!currentUser) return agents;
      
      // Filter search results based on user role
      return dataFilter.filterByUser(agents, currentUser);
    } catch (error) {
      console.error('Error searching agents:', error);
      throw error;
    }
  },
};