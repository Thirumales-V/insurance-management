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

        const pending = claims.filter(c => c.status === 'pending').length;
        const approved = claims.filter(c => c.status === 'approved').length;

        setStats({
          customersCount: customers.length,
          policiesCount: policies.length,
          claimsCount: claims.length,
          agentsCount: agents.length,
          pendingClaims: pending,
          approvedClaims: approved,
        });
      } catch (err) {
        setError('Failed to fetch dashboard data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 text-red-700 p-4 rounded">{error}</div>
    );
  }

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const cards = [];

  if (hasRole(['admin', 'agent'])) {
    cards.push({
      title: 'Total Customers',
      value: stats.customersCount,
      description: 'Registered customers',
      link: '/customers'
    });
  }

  cards.push({
    title: hasRole('customer') ? 'Your Policies' : 'All Policies',
    value: stats.policiesCount,
    description: hasRole('customer') ? 'Your insurance policies' : 'Active policies',
    link: '/policies'
  });

  cards.push({
    title: hasRole('customer') ? 'Your Claims' : 'All Claims',
    value: stats.claimsCount,
    description: hasRole('customer') ? 'Claims you submitted' : 'All insurance claims',
    link: '/claims'
  });

  if (hasRole('admin')) {
    cards.push({
      title: 'Total Agents',
      value: stats.agentsCount,
      description: 'Registered agents',
      link: '/agents'
    });
  }

  const quickActions = [];

  if (hasRole(['admin', 'agent'])) {
    quickActions.push({
      title: 'Add Customer',
      description: 'Register a new customer',
      link: '/customers'
    });

    quickActions.push({
      title: 'Create Policy',
      description: 'Set up a new insurance policy',
      link: '/policies'
    });
  }

  quickActions.push({
    title: hasRole('customer') ? 'File a Claim' : 'Manage Claims',
    description: hasRole('customer') ? 'Submit a new claim' : 'Review submitted claims',
    link: '/claims'
  });

  if (hasRole('admin')) {
    quickActions.push({
      title: 'User Management',
      description: 'Manage system users and roles',
      link: '/users'
    });
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl p-6">
        <h1 className="text-2xl font-bold">{greeting()}, {user?.name}!</h1>
        <p className="mt-1">
          {user?.role === 'admin' && 'You can manage the full system.'}
          {user?.role === 'agent' && 'You can manage policies, customers and claims.'}
          {user?.role === 'customer' && 'You can view your policies and submit claims.'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map(card => (
          <Link
            key={card.title}
            to={card.link}
            className="bg-white shadow rounded-xl p-4 hover:shadow-md transition"
          >
            <p className="text-sm text-gray-600">{card.title}</p>
            <p className="text-3xl font-bold">{card.value}</p>
            <p className="text-xs text-gray-500">{card.description}</p>
          </Link>
        ))}
      </div>

      {/* Claims Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold mb-4">Claims Overview</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Pending Claims</span>
              <span className="font-bold text-amber-600">{stats.pendingClaims}</span>
            </div>
            <div className="flex justify-between">
              <span>Approved Claims</span>
              <span className="font-bold text-green-600">{stats.approvedClaims}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {quickActions.map(action => (
              <Link key={action.title} to={action.link} className="block p-3 border rounded hover:bg-gray-50">
                <p className="font-medium">{action.title}</p>
                <p className="text-sm text-gray-600">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
