import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { customerApi } from '../../services/customerService';
import { policyApi } from '../../services/policyService';
import { claimApi } from '../../services/claimService';
import { agentApi } from '../../services/agentService';
import { useAuth } from '../../hooks/AuthContext';

interface StatCard {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  description: string;
  link?: string;
}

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
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2 text-gray-600">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="text-lg font-medium">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <svg className="w-6 h-6 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-800 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    return `${greeting}, ${user?.name}!`;
  };

  const getStatCards = (): StatCard[] => {
    const cards: StatCard[] = [];

    if (hasRole(['admin', 'agent'])) {
      // cards.push({
      //   title: 'Total Customers',
      //   value: stats.customersCount,
      //   icon: (
      //     <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      //       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
      //     </svg>
      //   ),
      //   color: 'from-blue-500 to-blue-600',
      //   description: 'Registered customers',
      //   link: '/customers'
      // });
    }

    cards.push({
      title: hasRole('customer') ? 'Your Policies' : 'Active Policies',
      value: stats.policiesCount,
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'from-green-500 to-green-600',
      description: hasRole('customer') ? 'Your insurance policies' : 'Active insurance policies',
      link: '/policies'
    });

    cards.push({
      title: hasRole('customer') ? 'Your Claims' : 'Total Claims',
      value: stats.claimsCount,
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      color: 'from-amber-500 to-orange-600',
      description: hasRole('customer') ? 'Your filed claims' : 'Claims in the system',
      link: '/claims'
    });

    if (hasRole('admin')) {
      cards.push({
        title: 'Active Agents',
        value: stats.agentsCount,
        icon: (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        ),
        color: 'from-purple-500 to-purple-600',
        description: 'Registered agents',
        link: '/agents'
      });
    }

    return cards;
  };

  const quickActions = [
    ...(hasRole(['admin', 'agent']) ? [
      {
        title: 'Add Customer',
        description: 'Register a new customer',
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
        ),
        link: '/customers',
        color: 'from-blue-500 to-blue-600'
      },
      {
        title: 'Create Policy',
        description: 'Set up a new insurance policy',
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        ),
        link: '/policies',
        color: 'from-green-500 to-green-600'
      }
    ] : []),
    {
      title: hasRole('customer') ? 'File Claim' : 'Process Claims',
      description: hasRole('customer') ? 'Submit a new claim request' : 'Review and process claims',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      link: '/claims',
      color: 'from-amber-500 to-orange-600'
    },
    ...(hasRole('admin') ? [
      {
        title: 'Manage Users',
        description: 'User roles and permissions',
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
        link: '/users',
        color: 'from-purple-500 to-purple-600'
      }
    ] : [])
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">{getWelcomeMessage()}</h1>
          <p className="text-indigo-100 text-lg">
            {user?.role === 'admin' && 'Manage your insurance operations from this central dashboard.'}
            {user?.role === 'agent' && 'Track customer interactions and manage policies efficiently.'}
            {user?.role === 'customer' && 'Access your policies, claims, and account information.'}
          </p>
          <div className="mt-4 inline-flex items-center px-4 py-2 bg-white bg-opacity-20 rounded-full text-sm font-medium backdrop-blur-sm">
            <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
            System Online • {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : ''} Access
          </div>
        </div>
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white bg-opacity-10 rounded-full"></div>
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-24 h-24 bg-white bg-opacity-10 rounded-full"></div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {getStatCards().map((card) => (
          <Link
            key={card.title}
            to={card.link || '#'}
            className="group relative bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 group-hover:text-gray-700 transition-colors">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2 group-hover:scale-105 transition-transform">
                  {card.value}
                </p>
                <p className="text-xs text-gray-500 mt-1">{card.description}</p>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color} text-white shadow-lg group-hover:shadow-xl transition-all duration-300`}>
                {card.icon}
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-gray-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"></div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Claims Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Claims Overview</h3>
            <div className="p-2 bg-amber-100 rounded-lg">
              <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl border border-amber-200">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-amber-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">Pending Claims</span>
              </div>
              <span className="text-2xl font-bold text-amber-600">{stats.pendingClaims}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-200">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">Approved Claims</span>
              </div>
              <span className="text-2xl font-bold text-green-600">{stats.approvedClaims}</span>
            </div>
          </div>
        </div>

      {/* Role-specific Information */}
      {/* <div className={`rounded-2xl p-6 border-2 ${
        user?.role === 'admin' 
          ? 'bg-gradient-to-br from-red-50 to-pink-50 border-red-200' 
          : user?.role === 'agent'
          ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200'
          : 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200'
      }`}> */}
        {/* <div className="flex items-start space-x-4">
          <div className={`p-3 rounded-xl ${
            user?.role === 'admin' 
              ? 'bg-gradient-to-br from-red-500 to-pink-600' 
              : user?.role === 'agent'
              ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
              : 'bg-gradient-to-br from-green-500 to-emerald-600'
          } text-white shadow-lg`}>
            {user?.role === 'admin' && (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            )}
            {user?.role === 'agent' && (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V9a2 2 0 11-4 0V6m0 0V4a2 2 0 012-2h4a2 2 0 012 2v2z" />
              </svg>
            )}
            {user?.role === 'customer' && (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            )}
          </div>
          {/* <div className="flex-1">
            <h4 className={`font-bold text-lg ${
              user?.role === 'admin' ? 'text-red-900' : user?.role === 'agent' ? 'text-blue-900' : 'text-green-900'
            }`}>
              {user?.role === 'admin' && 'Administrator Access'}
              {user?.role === 'agent' && 'Agent Dashboard'}
              {user?.role === 'customer' && 'Customer Portal'}
            </h4>
            <p className={`text-sm mt-2 ${
              user?.role === 'admin' ? 'text-red-700' : user?.role === 'agent' ? 'text-blue-700' : 'text-green-700'
            }`}>
              {user?.role === 'admin' && 'You have full system access including user management, customer data, policies, claims, and agent oversight. Use your privileges responsibly.'}
              {user?.role === 'agent' && 'You can manage customers, policies, claims, and notifications. Contact an administrator for advanced settings or system issues.'}
              {user?.role === 'customer' && 'You can view your policies, file claims, and track their status. For assistance, contact your assigned agent or customer service.'}
            </p>
          </div> */}
      </div>
    </div>
  );
};

export default Dashboard;
