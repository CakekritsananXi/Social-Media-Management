
import React, { useState } from 'react';
import { Plus, Edit, Trash2, Play, Pause, CheckCircle, AlertCircle, Users, Clock } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { useToast } from '../../hooks/useToast';

const WorkflowManagement = () => {
  const [workflows, setWorkflows] = useState([
    {
      id: 1,
      name: 'Content Review Process',
      description: 'Standard content approval workflow',
      status: 'active',
      steps: [
        { id: 1, name: 'Draft Creation', assignee: 'Content Team', status: 'completed', duration: '2 days' },
        { id: 2, name: 'Initial Review', assignee: 'Sarah Wilson', status: 'in-progress', duration: '1 day' },
        { id: 3, name: 'Legal Review', assignee: 'Legal Team', status: 'pending', duration: '1 day' },
        { id: 4, name: 'Final Approval', assignee: 'Marketing Director', status: 'pending', duration: '1 day' },
      ],
      priority: 'high',
      completedTasks: 12,
      totalTasks: 15,
      avgCompletionTime: '4.2 days'
    },
    {
      id: 2,
      name: 'Social Media Campaign',
      description: 'Multi-platform campaign workflow',
      status: 'active',
      steps: [
        { id: 1, name: 'Strategy Planning', assignee: 'Strategy Team', status: 'completed', duration: '3 days' },
        { id: 2, name: 'Content Creation', assignee: 'Creative Team', status: 'completed', duration: '5 days' },
        { id: 3, name: 'Asset Approval', assignee: 'Brand Manager', status: 'in-progress', duration: '2 days' },
        { id: 4, name: 'Scheduling', assignee: 'Social Media Manager', status: 'pending', duration: '1 day' },
        { id: 5, name: 'Launch', assignee: 'Campaign Manager', status: 'pending', duration: '1 day' },
      ],
      priority: 'medium',
      completedTasks: 8,
      totalTasks: 12,
      avgCompletionTime: '8.5 days'
    },
    {
      id: 3,
      name: 'Crisis Communication',
      description: 'Emergency response workflow',
      status: 'draft',
      steps: [
        { id: 1, name: 'Issue Assessment', assignee: 'PR Manager', status: 'pending', duration: '30 mins' },
        { id: 2, name: 'Response Planning', assignee: 'Communications Team', status: 'pending', duration: '1 hour' },
        { id: 3, name: 'Executive Approval', assignee: 'CEO/CMO', status: 'pending', duration: '30 mins' },
        { id: 4, name: 'Message Distribution', assignee: 'Social Media Team', status: 'pending', duration: '15 mins' },
      ],
      priority: 'critical',
      completedTasks: 0,
      totalTasks: 0,
      avgCompletionTime: 'N/A'
    }
  ]);

  const [selectedWorkflow, setSelectedWorkflow] = useState<any>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const { showToast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-sage/10 text-sage border-sage/20';
      case 'draft':
        return 'bg-neutral-100 text-neutral-600 border-neutral-200';
      case 'paused':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      default:
        return 'bg-neutral-100 text-neutral-600 border-neutral-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'medium':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'low':
        return 'bg-neutral-100 text-neutral-600 border-neutral-200';
      default:
        return 'bg-neutral-100 text-neutral-600 border-neutral-200';
    }
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-sage';
      case 'in-progress':
        return 'text-blue-600';
      case 'pending':
        return 'text-neutral-400';
      default:
        return 'text-neutral-400';
    }
  };

  const handleActivateWorkflow = (workflowId: number) => {
    setWorkflows(prev => prev.map(w => 
      w.id === workflowId ? { ...w, status: 'active' } : w
    ));
    showToast('Workflow activated successfully', 'success');
  };

  const handlePauseWorkflow = (workflowId: number) => {
    setWorkflows(prev => prev.map(w => 
      w.id === workflowId ? { ...w, status: 'paused' } : w
    ));
    showToast('Workflow paused', 'info');
  };

  const handleDeleteWorkflow = (workflowId: number) => {
    setWorkflows(prev => prev.filter(w => w.id !== workflowId));
    showToast('Workflow deleted', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">Workflow Management</h2>
          <p className="text-neutral-600">Manage your custom approval workflows and processes</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-sage text-white px-4 py-2 rounded-xl font-medium hover:bg-sage/90 transition-colors duration-200 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Workflow</span>
        </button>
      </div>

      {/* Workflow Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-sage/10 rounded-xl flex items-center justify-center">
              <Play className="w-5 h-5 text-sage" />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">2</div>
              <div className="text-sm text-neutral-600">Active Workflows</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">5.2</div>
              <div className="text-sm text-neutral-600">Avg Days to Complete</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">27</div>
              <div className="text-sm text-neutral-600">Completed Tasks</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">3</div>
              <div className="text-sm text-neutral-600">Pending Reviews</div>
            </div>
          </div>
        </div>
      </div>

      {/* Workflows List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {workflows.map((workflow) => (
          <div key={workflow.id} className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="font-semibold text-neutral-900">{workflow.name}</h3>
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getStatusColor(workflow.status)}`}>
                    {workflow.status}
                  </span>
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getPriorityColor(workflow.priority)}`}>
                    {workflow.priority}
                  </span>
                </div>
                <p className="text-sm text-neutral-600 mb-3">{workflow.description}</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setSelectedWorkflow(workflow);
                    setShowEditModal(true);
                  }}
                  className="text-neutral-400 hover:text-neutral-600 transition-colors duration-200"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteWorkflow(workflow.id)}
                  className="text-neutral-400 hover:text-red-600 transition-colors duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Progress */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-neutral-600">Progress</span>
                <span className="font-medium text-neutral-900">
                  {workflow.completedTasks}/{workflow.totalTasks} tasks
                </span>
              </div>
              <div className="w-full bg-neutral-100 rounded-full h-2">
                <div
                  className="h-2 bg-sage rounded-full transition-all duration-500 ease-out"
                  style={{ 
                    width: workflow.totalTasks > 0 
                      ? `${(workflow.completedTasks / workflow.totalTasks) * 100}%` 
                      : '0%' 
                  }}
                />
              </div>
            </div>

            {/* Steps */}
            <div className="space-y-2 mb-4">
              <h4 className="text-sm font-medium text-neutral-700">Workflow Steps</h4>
              {workflow.steps.slice(0, 3).map((step) => (
                <div key={step.id} className="flex items-center space-x-3 text-sm">
                  <div className={`w-2 h-2 rounded-full ${
                    step.status === 'completed' ? 'bg-sage' :
                    step.status === 'in-progress' ? 'bg-blue-600' : 'bg-neutral-300'
                  }`} />
                  <span className="flex-1 text-neutral-700">{step.name}</span>
                  <span className="text-neutral-500">{step.assignee}</span>
                  <span className={`${getStepStatusColor(step.status)}`}>
                    {step.status === 'completed' && <CheckCircle className="w-4 h-4" />}
                    {step.status === 'in-progress' && <Clock className="w-4 h-4" />}
                    {step.status === 'pending' && <AlertCircle className="w-4 h-4" />}
                  </span>
                </div>
              ))}
              {workflow.steps.length > 3 && (
                <div className="text-xs text-neutral-500 pl-5">
                  +{workflow.steps.length - 3} more steps
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
              <div className="text-xs text-neutral-500">
                Avg completion: {workflow.avgCompletionTime}
              </div>
              <div className="flex items-center space-x-2">
                {workflow.status === 'draft' || workflow.status === 'paused' ? (
                  <button
                    onClick={() => handleActivateWorkflow(workflow.id)}
                    className="text-sage hover:text-sage/80 text-sm font-medium transition-colors duration-200 flex items-center space-x-1"
                  >
                    <Play className="w-4 h-4" />
                    <span>Activate</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handlePauseWorkflow(workflow.id)}
                    className="text-amber-600 hover:text-amber-700 text-sm font-medium transition-colors duration-200 flex items-center space-x-1"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </button>
                )}
                <button className="text-neutral-600 hover:text-neutral-800 text-sm font-medium transition-colors duration-200">
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Workflow Modal would go here */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-neutral-900 mb-4">Create New Workflow</h3>
              <p className="text-neutral-600 mb-6">Design a custom workflow for your content approval process.</p>
              
              <div className="text-center py-8 text-neutral-500">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Workflow creation form would be implemented here</p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-neutral-600 hover:text-neutral-800 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    showToast('Workflow created successfully', 'success');
                  }}
                  className="bg-sage text-white px-4 py-2 rounded-xl font-medium hover:bg-sage/90 transition-colors duration-200"
                >
                  Create Workflow
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkflowManagement;
