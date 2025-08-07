import type { User } from '../types';

export const dataFilter = {
  // Filter data based on user role and permissions
  filterByUser: <T extends { userId?: number | null }>(
    data: T[], 
    currentUser: Omit<User, 'password'> | null
  ): T[] => {
    if (!currentUser) return [];

    // Admin can see all data
    if (currentUser.role === 'admin') {
      return data;
    }

    // Agent can see data they manage + unassigned data
    if (currentUser.role === 'agent') {
      return data.filter(item => 
        item.userId === currentUser.id || 
        item.userId === null || 
        item.userId === undefined
      );
    }

    // Customer can only see their own data
    if (currentUser.role === 'customer') {
      return data.filter(item => item.userId === currentUser.id);
    }

    return [];
  },

  // Check if user can modify specific data
  canModify: <T extends { userId?: number | null }>(
    item: T, 
    currentUser: Omit<User, 'password'> | null
  ): boolean => {
    if (!currentUser) return false;

    // Admin can modify everything
    if (currentUser.role === 'admin') return true;

    // Agent can modify their assigned data and unassigned data
    if (currentUser.role === 'agent') {
      return item.userId === currentUser.id || 
             item.userId === null || 
             item.userId === undefined;
    }

    // Customer can only modify their own data
    if (currentUser.role === 'customer') {
      return item.userId === currentUser.id;
    }

    return false;
  },

  // Check if user can create new data
  canCreate: (currentUser: Omit<User, 'password'> | null): boolean => {
    if (!currentUser) return false;
    return ['admin', 'agent'].includes(currentUser.role);
  },

  // Check if customer user can create claims
  canCreateClaim: (currentUser: Omit<User, 'password'> | null): boolean => {
    if (!currentUser) return false;
    return ['admin', 'agent', 'customer'].includes(currentUser.role);
  },

  // Add userId to new data based on current user
  addUserContext: <T extends object>(
    data: T, 
    currentUser: Omit<User, 'password'> | null
  ): T & { userId?: number | null } => {
    if (!currentUser) return { ...data, userId: null };

    // For customers, always assign to them
    if (currentUser.role === 'customer') {
      return { ...data, userId: currentUser.id };
    }

    // For agents and admins, they can choose or leave unassigned
    return { ...data, userId: currentUser.id };
  }
};
