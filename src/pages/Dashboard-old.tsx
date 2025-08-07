import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { customerApi } from '../services/customerService';
import { policyApi } from '../services/policyService';
import { claimApi } from '../services/claimService';
import { agentApi } from '../services/agentService';
import { useAuth } from '../hooks/AuthContext';

const Dashboard: React.FC = () => {
  const { user, hasRole } = useAuth();
  const [stats, setStats] = useState({
    customersCount: 0,
    policiesCount: 0,
    claimsCount: 0,
    agentsCount: 0,
    pendingClaims: 0,
    approvedClaims: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [customers, policies, claims, agents] = await Promise.all([
          customerApi.getAll(user),
          policyApi.getAll(user),
          claimApi.getAll(user),
          agentApi.getAll(user),
        ]);

        const pendingClaims = claims.filter(claim => claim.status === 'pending').length;
        const approvedClaims = claims.filter(claim => claim.status === 'approved').length;

        setStats({
          customersCount: customers.length,
          policiesCount: policies.length,
          claimsCount: claims.length,
          agentsCount: agents.length,
          pendingClaims,
          approvedClaims,
        });
      } catch (err) {
        setError('Failed to fetch dashboard data');
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}!</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          user?.role === 'admin' ? 'bg-red-100 text-red-800' :
          user?.role === 'agent' ? 'bg-blue-100 text-blue-800' :
          'bg-green-100 text-green-800'
        }`}>
          {user?.role?.toUpperCase()} Dashboard
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {hasRole(['admin', 'agent']) && (
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Total Customers</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.customersCount}</p>
          </div>
        )}
        
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <h3 className="text-lg font-semibold text-green-900 mb-2">
            {hasRole('customer') ? 'Your Policies' : 'Active Policies'}
          </h3>
          <p className="text-3xl font-bold text-green-600">{stats.policiesCount}</p>
        </div>
        
        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <h3 className="text-lg font-semibold text-yellow-900 mb-2">
            {hasRole('customer') ? 'Your Claims' : 'Total Claims'}
          </h3>
          <p className="text-3xl font-bold text-yellow-600">{stats.claimsCount}</p>
        </div>
        
        {hasRole('admin') && (
          <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
            <h3 className="text-lg font-semibold text-purple-900 mb-2">Active Agents</h3>
            <p className="text-3xl font-bold text-purple-600">{stats.agentsCount}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Claims Status</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Pending Claims</span>
              <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm font-medium">
                {stats.pendingClaims}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Approved Claims</span>
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-medium">
                {stats.approvedClaims}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {hasRole(['admin', 'agent']) && (
              <Link
                to="/customers"
                className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
              >
                Add New Customer
              </Link>
            )}
            {hasRole(['admin', 'agent']) && (
              <Link
                to="/policies"
                className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
              >
                Create New Policy
              </Link>
            )}
            <Link
              to="/claims"
              className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
            >
              {hasRole('customer') ? 'File New Claim' : 'Process Claims'}
            </Link>
            {hasRole('admin') && (
              <Link
                to="/users"
                className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
              >
                Manage Users
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Role-specific welcome message */}
      <div className={`p-4 rounded-lg ${
        user?.role === 'admin' ? 'bg-red-50 border-red-200' :
        user?.role === 'agent' ? 'bg-blue-50 border-blue-200' :
        'bg-green-50 border-green-200'
      } border`}>
        <h4 className={`font-medium mb-2 ${
          user?.role === 'admin' ? 'text-red-900' :
          user?.role === 'agent' ? 'text-blue-900' :
          'text-green-900'
        }`}>
          {user?.role === 'admin' && 'Administrator Access'}
          {user?.role === 'agent' && 'Agent Dashboard'}
          {user?.role === 'customer' && 'Customer Portal'}
        </h4>
        <p className={`text-sm ${
          user?.role === 'admin' ? 'text-red-700' :
          user?.role === 'agent' ? 'text-blue-700' :
          'text-green-700'
        }`}>
          {user?.role === 'admin' && 'You have full access to all system features including user management, customer data, policies, claims, and agent oversight.'}
          {user?.role === 'agent' && 'You can manage customers, policies, claims, and notifications. Contact an administrator for advanced settings.'}
          {user?.role === 'customer' && 'You can view your policies, file claims, and track their status. For assistance, contact your assigned agent.'}
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
