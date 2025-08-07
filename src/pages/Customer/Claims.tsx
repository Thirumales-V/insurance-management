import React, { useState, useEffect } from 'react';
import { claimApi } from '../../services/claimService';
import { policyApi } from '../../services/policyService';
import { customerApi } from '../../services/customerService';
import { useAuth } from '../../hooks/AuthContext';
import { dataFilter } from '../../utils/dataFilter';
import type { Claim, Policy, Customer } from '../../types';

const ClaimPage: React.FC = () => {
  const { user } = useAuth();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingClaim, setEditingClaim] = useState<Claim | null>(null);
  const [formData, setFormData] = useState({
    policyId: '',
    customerId: '',
    claimAmount: '',
    description: '',
    status: 'pending' as 'pending' | 'approved' | 'rejected',
  });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [claimsData, policiesData, customersData] = await Promise.all([
        claimApi.getAll(user),
        policyApi.getAll(user),
        customerApi.getAll(user),
      ]);
      setClaims(claimsData);
      setPolicies(policiesData);
      setCustomers(customersData);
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
      const claimData = {
        ...formData,
        policyId: parseInt(formData.policyId),
        customerId: parseInt(formData.customerId),
        claimAmount: parseFloat(formData.claimAmount),
        dateCreated: new Date().toISOString().split('T')[0],
      };

      if (editingClaim) {
        // Check if user can modify this claim
        if (!dataFilter.canModify(editingClaim, user)) {
          setError('You do not have permission to edit this claim');
          return;
        }
        await claimApi.update(editingClaim.id, claimData);
      } else {
        // Check if user can create claims
        if (!dataFilter.canCreateClaim(user)) {
          setError('You do not have permission to create claims');
          return;
        }
        await claimApi.create(claimData, user);
      }
      setShowForm(false);
      setEditingClaim(null);
      setFormData({
        policyId: '',
        customerId: '',
        claimAmount: '',
        description: '',
        status: 'pending',
      });
      await fetchData();
    } catch (err) {
      setError('Failed to save claim');
    }
  };

  const handleEdit = (claim: Claim) => {
    // Check if user can modify this claim
    if (!dataFilter.canModify(claim, user)) {
      setError('You do not have permission to edit this claim');
      return;
    }

    setEditingClaim(claim);
    setFormData({
      policyId: claim.policyId.toString(),
      customerId: claim.customerId.toString(),
      claimAmount: claim.claimAmount.toString(),
      description: claim.description,
      status: claim.status,
    });
    setShowForm(true);
  };

  const handleStatusUpdate = async (claimId: number, newStatus: Claim['status']) => {
    try {
      const claim = claims.find(c => c.id === claimId);
      if (!claim) return;
      
      // Check if user can modify this claim
      if (!dataFilter.canModify(claim, user)) {
        setError('You do not have permission to update this claim status');
        return;
      }
      
      await claimApi.updateStatus(claimId, newStatus);
      await fetchData();
    } catch (err) {
      setError('Failed to update claim status');
    }
  };

  const handleDelete = async (id: number) => {
    const claimToDelete = claims.find(c => c.id === id);
    if (!claimToDelete) return;
    
    // Check if user can modify this claim
    if (!dataFilter.canModify(claimToDelete, user)) {
      setError('You do not have permission to delete this claim');
      return;
    }

    if (window.confirm('Are you sure you want to delete this claim?')) {
      try {
        await claimApi.delete(id);
        await fetchData();
      } catch (err) {
        setError('Failed to delete claim');
      }
    }
  };

  const getCustomerName = (customerId: number) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unknown';
  };

  const getPolicyName = (policyId: number) => {
    const policy = policies.find(p => p.id === policyId);
    return policy ? policy.name : 'Unknown';
  };

  const getStatusColor = (status: Claim['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Claim Processing</h1>
          <p className="text-sm text-gray-600 mt-1">
            {user?.role === 'customer' ? 'File and track your insurance claims' : 
             user?.role === 'agent' ? 'Process and manage customer claims' : 
             'Review and process all claims in the system'}
          </p>
        </div>
        {dataFilter.canCreateClaim(user) && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            File New Claim
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingClaim ? 'Edit Claim' : 'File New Claim'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
              <select
                value={formData.policyId}
                onChange={(e) => setFormData({ ...formData, policyId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Policy</option>
                {policies
                  .filter(policy => !formData.customerId || policy.customerId === parseInt(formData.customerId))
                  .map((policy) => (
                    <option key={policy.id} value={policy.id}>
                      {policy.name}
                    </option>
                  ))
                }
              </select>
              <input
                type="number"
                placeholder="Claim Amount"
                value={formData.claimAmount}
                onChange={(e) => setFormData({ ...formData, claimAmount: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
                min="0"
                step="0.01"
              />
              <textarea
                placeholder="Claim Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                rows={4}
                required
              />
              {editingClaim && (
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as Claim['status'] })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  {editingClaim ? 'Update' : 'File Claim'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingClaim(null);
                    setFormData({
                      policyId: '',
                      customerId: '',
                      claimAmount: '',
                      description: '',
                      status: 'pending',
                    });
                  }}
                  className="flex-1 bg-gray-600 text-white py-2 rounded-md hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Claim ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Policy
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {claims.map((claim) => (
                <tr key={claim.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{claim.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getCustomerName(claim.customerId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getPolicyName(claim.policyId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${claim.claimAmount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(claim.status)}`}>
                        {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                      </span>
                      {claim.status === 'pending' && dataFilter.canModify(claim, user) && (user?.role === 'admin' || user?.role === 'agent') && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleStatusUpdate(claim.id, 'approved')}
                            className="text-green-600 hover:text-green-900 text-xs"
                            title="Approve"
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(claim.id, 'rejected')}
                            className="text-red-600 hover:text-red-900 text-xs"
                            title="Reject"
                          >
                            ✗
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {claim.dateCreated}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {dataFilter.canModify(claim, user) && (
                      <button
                        onClick={() => handleEdit(claim)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        Edit
                      </button>
                    )}
                    {dataFilter.canModify(claim, user) && (
                      <button
                        onClick={() => handleDelete(claim.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    )}
                    {!dataFilter.canModify(claim, user) && (
                      <span className="text-gray-400 text-sm">View Only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {claims.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No claims found
          </div>
        )}
      </div>
    </div>
  );
};

export default ClaimPage;
