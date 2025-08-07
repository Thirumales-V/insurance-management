export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  userId?: number | null;
}

export interface Policy {
  id: number;
  name: string;
  premiumAmount: number;
  coverageDetails: string;
  validityPeriod: string;
  customerId: number;
  agentId: number;
  userId?: number | null;
}

export interface Claim {
  id: number;
  policyId: number;
  customerId: number;
  claimAmount: number;
  status: 'pending' | 'approved' | 'rejected';
  description: string;
  dateCreated: string;
  userId?: number | null;
}

export interface Agent {
  id: number;
  name: string;
  contactInfo: string;
  assignedPolicies: number[];
  userId?: number | null;
}

export interface Notification {
  id: number;
  customerId: number;
  message: string;
  type: 'reminder' | 'approval' | 'alert';
  dateCreated: string;
  userId?: number | null;
}

export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'agent' | 'customer';
  createdAt: string;
  isActive: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  name: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  token: string;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}
