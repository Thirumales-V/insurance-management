import axiosInstance from '../services/axiosInstance';
import type { User, LoginCredentials, SignupData, AuthResponse } from '../types';

export const authApi = {
  // Login
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    try {
      // Get all users and find matching credentials
      const response = await axiosInstance.get('/users');
      const users: User[] = response.data;
      
      const user = users.find(
        (u) => u.email === credentials.email && u.password === credentials.password && u.isActive
      );
      
      if (!user) {
        throw new Error('Invalid credentials');
      }
      
      // Create a mock token
      const token = btoa(JSON.stringify({ userId: user.id, email: user.email, role: user.role }));
      
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      
      return {
        user: userWithoutPassword,
        token
      };
    } catch (error) {
      throw new Error('Login failed');
    }
  },

  // Register new user (default role: customer)
  signup: async (signupData: SignupData): Promise<AuthResponse> => {
    try {
      // Check if user already exists
      const response = await axiosInstance.get('/users');
      const users: User[] = response.data;
      
      const existingUser = users.find((u) => u.email === signupData.email);
      if (existingUser) {
        throw new Error('User already exists');
      }
      
      // Create new user
      const newUser: Omit<User, 'id'> = {
        email: signupData.email,
        password: signupData.password,
        name: signupData.name,
        role: 'customer', // Default role
        createdAt: new Date().toISOString().split('T')[0],
        isActive: true
      };
      
      const createResponse = await axiosInstance.post('/users', newUser);
      const createdUser: User = createResponse.data;
      
      // Create token
      const token = btoa(JSON.stringify({ 
        userId: createdUser.id, 
        email: createdUser.email, 
        role: createdUser.role 
      }));
      
      // Return user without password
      const { password, ...userWithoutPassword } = createdUser;
      
      return {
        user: userWithoutPassword,
        token
      };
    } catch (error) {
      throw new Error('Signup failed');
    }
  },

  // Get all users (admin only)
  getUsers: async (): Promise<Omit<User, 'password'>[]> => {
    const response = await axiosInstance.get('/users');
    return response.data.map(({ password, ...user }: User) => user);
  },

  // Update user role (admin only)
  updateUserRole: async (userId: number, role: User['role']): Promise<User> => {
    const response = await axiosInstance.patch(`/users/${userId}`, { role });
    return response.data;
  },

  // Update user status (admin only)
  updateUserStatus: async (userId: number, isActive: boolean): Promise<User> => {
    const response = await axiosInstance.patch(`/users/${userId}`, { isActive });
    return response.data;
  },

  // Delete user (admin only)
  deleteUser: async (userId: number): Promise<void> => {
    await axiosInstance.delete(`/users/${userId}`);
  },

  // Validate token
  validateToken: (token: string): { userId: number; email: string; role: string } | null => {
    try {
      return JSON.parse(atob(token));
    } catch {
      return null;
    }
  }
};
