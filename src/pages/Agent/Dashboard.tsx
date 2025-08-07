import React, { useState, useEffect } from 'react';
import { agentApi } from '../../services/agentService';
import { policyApi } from '../../services/policyService';
import type { Agent, Policy } from '../../types';

const AgentPage: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    contactInfo: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [agentsData, policiesData] = await Promise.all([
        agentApi.getAll(),
        policyApi.getAll(),
      ]);
      setAgents(agentsData);
      setPolicies(policiesData);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch data.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', contactInfo: '' });
    setEditingAgent(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const agentData = {
        ...formData,
        assignedPolicies: editingAgent?.assignedPolicies || [],
      };

      if (editingAgent) {
        await agentApi.update(editingAgent.id, agentData);
      } else {
        await agentApi.create(agentData);
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to save agent.');
    }
  };

  const handleEdit = (agent: Agent) => {
    setEditingAgent(agent);
    setFormData({
      name: agent.name,
      contactInfo: agent.contactInfo,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this agent?')) {
      try {
        await agentApi.delete(id);
        await fetchData();
      } catch (err) {
        console.error(err);
        setError('Failed to delete agent.');
      }
    }
  };

  const getAssignedPolicies = (agentId: number) =>
    policies.filter((policy) => policy.agentId === agentId);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Agent Management</h1>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingAgent(null);
            setFormData({ name: '', contactInfo: '' });
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Add Agent
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded border border-red-200">
          {error}
        </div>
      )}

      {/* Agent Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-md shadow-md w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingAgent ? 'Edit Agent' : 'Add New Agent'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Agent Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
                required
              />
              <input
                type="email"
                placeholder="Contact Email"
                value={formData.contactInfo}
                onChange={(e) =>
                  setFormData({ ...formData, contactInfo: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
                required
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                >
                  {editingAgent ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-600 text-white py-2 rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Agent List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {agents.map((agent) => {
          const assigned = getAssignedPolicies(agent.id);

          return (
            <div key={agent.id} className="bg-white p-6 border rounded-md shadow-sm">
              <div className="flex justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold">{agent.name}</h3>
                  <p className="text-gray-600">{agent.contactInfo}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(agent)}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(agent.id)}
                    className="text-red-600 hover:underline text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-2">
                  Assigned Policies ({assigned.length})
                </h4>
                {assigned.length ? (
                  <div className="space-y-2">
                    {assigned.map((policy) => (
                      <div
                        key={policy.id}
                        className="bg-gray-50 p-3 rounded border"
                      >
                        <p className="font-medium text-sm">{policy.name}</p>
                        <p className="text-xs text-gray-600">
                          Premium: ${policy.premiumAmount.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-600">
                          Validity: {policy.validityPeriod}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No policies assigned</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* No agents */}
      {!agents.length && (
        <div className="text-center text-gray-500 py-10">No agents found.</div>
      )}
    </div>
  );
};

export default AgentPage;
