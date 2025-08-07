import React, { useState, useEffect } from 'react';
import { policyApi } from '../../services/policyService';
import { customerApi } from '../../services/customerService';
import { agentApi } from '../../services/agentService';
import { useAuth } from '../../hooks/AuthContext';
import { dataFilter } from '../../utils/dataFilter';
import type { Policy, Customer, Agent } from '../../types';


const PolicyPage: React.FC = () => {
  const { user } = useAuth();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    premiumAmount: '',
    coverageDetails: '',
    validityPeriod: '',
    customerId: '',
    agentId: '',
  });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [policiesData, customersData, agentsData] = await Promise.all([
        policyApi.getAll(user),
        customerApi.getAll(user),
        agentApi.getAll(user),
      ]);
      setPolicies(policiesData);
      setCustomers(customersData);
      setAgents(agentsData);
    } catch (err) {
      setError('Failed to fetch data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const policyData = {
        ...formData,
        premiumAmount: parseFloat(formData.premiumAmount),
        customerId: parseInt(formData.customerId),
        agentId: parseInt(formData.agentId),
      };

      if (editingPolicy) {
        // Check if user can modify this policy
        if (!dataFilter.canModify(editingPolicy, user)) {
          setError('You do not have permission to edit this policy');
          return;
        }
        await policyApi.update(editingPolicy.id, policyData);
      } else {
        // Check if user can create policies
        if (!dataFilter.canCreate(user)) {
          setError('You do not have permission to create policies');
          return;
        }
        await policyApi.create(policyData, user);
      }
      setShowForm(false);
      setEditingPolicy(null);
      setFormData({
        name: '',
        premiumAmount: '',
        coverageDetails: '',
        validityPeriod: '',
        customerId: '',
        agentId: '',
      });
      await fetchData();
    } catch (err) {
      setError('Failed to save policy');
    }
  };

  const handleEdit = (policy: Policy) => {
    // Check if user can modify this policy
    if (!dataFilter.canModify(policy, user)) {
      setError('You do not have permission to edit this policy');
      return;
    }

    setEditingPolicy(policy);
    setFormData({
      name: policy.name,
      premiumAmount: policy.premiumAmount.toString(),
      coverageDetails: policy.coverageDetails,
      validityPeriod: policy.validityPeriod,
      customerId: policy.customerId.toString(),
      agentId: policy.agentId?.toString() || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    const policyToDelete = policies.find(p => p.id === id);
    if (!policyToDelete) return;
    
    // Check if user can modify this policy
    if (!dataFilter.canModify(policyToDelete, user)) {
      setError('You do not have permission to delete this policy');
      return;
    }

    if (window.confirm('Are you sure you want to delete this policy?')) {
      try {
        await policyApi.delete(id);
        await fetchData();
      } catch (err) {
        setError('Failed to delete policy');
      }
    }
  };

  const getCustomerName = (customerId: number) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unknown';
  };

  const getAgentName = (agentId: number | null) => {
    if (!agentId) return 'Unassigned';
    const agent = agents.find(a => a.id === agentId);
    return agent ? agent.name : 'Unknown';
  };

  // Check if user can create new policies
  const canCreatePolicy = dataFilter.canCreate(user);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Policy Management</h1>
          <p className="text-sm text-gray-600 mt-1">
            {user?.role === 'customer' ? 'Your insurance policies' : 
             user?.role === 'agent' ? 'Policies you manage' : 
             'All policies in the system'}
          </p>
        </div>
        {canCreatePolicy && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Add Policy
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
          <button 
            onClick={() => setError(null)} 
            className="ml-2 text-red-500 hover:text-red-700"
          >
            ✕
          </button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingPolicy ? 'Edit Policy' : 'Add New Policy'}
              </h3>
              
              <input
                type="text"
                placeholder="Policy Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
              
              <input
                type="number"
                placeholder="Premium Amount"
                value={formData.premiumAmount}
                onChange={(e) => setFormData({ ...formData, premiumAmount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
              
              <textarea
                placeholder="Coverage Details"
                value={formData.coverageDetails}
                onChange={(e) => setFormData({ ...formData, coverageDetails: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                required
              />
              
              <input
                type="text"
                placeholder="Validity Period"
                value={formData.validityPeriod}
                onChange={(e) => setFormData({ ...formData, validityPeriod: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
              
              <select
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
              
              <select
                value={formData.agentId}
                onChange={(e) => setFormData({ ...formData, agentId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Agent (Optional)</option>
                {agents.map(agent => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
              
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingPolicy(null);
                    setFormData({
                      name: '',
                      premiumAmount: '',
                      coverageDetails: '',
                      validityPeriod: '',
                      customerId: '',
                      agentId: '',
                    });
                  }}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {editingPolicy ? 'Update' : 'Add'} Policy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Policy
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Agent
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Premium
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Validity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {policies.map(policy => (
              <tr key={policy.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{policy.name}</div>
                    <div className="text-sm text-gray-500">{policy.coverageDetails}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {getCustomerName(policy.customerId)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {getAgentName(policy.agentId)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${policy.premiumAmount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {policy.validityPeriod}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleEdit(policy)}
                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                    disabled={!dataFilter.canModify(policy, user)}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(policy.id)}
                    className="text-red-600 hover:text-red-900"
                    disabled={!dataFilter.canModify(policy, user)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {policies.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No policies found.</p>
        </div>
      )}
    </div>
  );
};

export default PolicyPage;
