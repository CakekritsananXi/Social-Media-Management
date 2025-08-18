
import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, AlertTriangle, Plus, Filter, Search, Calendar, User, Flag } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { useToast } from '../../hooks/useToast';
import LoadingSpinner from '../LoadingSpinner';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'todo' | 'in-progress' | 'completed' | 'blocked';
  assignee: string;
  deadline: string;
  category: string;
  estimatedHours: number;
  actualHours: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

const TaskTracker = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [showAddTask, setShowAddTask] = useState(false);
  const { loading, error, apiCall } = useApi();
  const { showToast } = useToast();

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    filterTasks();
  }, [tasks, searchTerm, filterStatus, filterPriority]);

  const fetchTasks = async () => {
    try {
      const response = await apiCall('/api/tasks', 'GET');
      setTasks(response);
    } catch (err) {
      showToast('Failed to fetch tasks', 'error');
    }
  };

  const filterTasks = () => {
    let filtered = tasks;

    if (searchTerm) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(task => task.status === filterStatus);
    }

    if (filterPriority !== 'all') {
      filtered = filtered.filter(task => task.priority === filterPriority);
    }

    setFilteredTasks(filtered);
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      await apiCall(`/api/tasks/${taskId}`, 'PATCH', { status: newStatus });
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, status: newStatus as any } : task
      ));
      showToast('Task status updated', 'success');
    } catch (err) {
      showToast('Failed to update task status', 'error');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'low':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-neutral-100 text-neutral-700 border-neutral-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-sage" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-amber-500" />;
      case 'blocked':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-neutral-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-sage/10 text-sage border-sage/20';
      case 'in-progress':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'blocked':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-neutral-50 text-neutral-700 border-neutral-200';
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-neutral-900">Task Tracker</h2>
        <button
          onClick={() => setShowAddTask(true)}
          className="bg-sage text-white px-4 py-2 rounded-xl font-medium hover:bg-sage/90 transition-colors duration-200 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sage/20 focus:border-sage"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sage/20 focus:border-sage"
        >
          <option value="all">All Status</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
        </select>

        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="px-4 py-2 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sage/20 focus:border-sage"
        >
          <option value="all">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-neutral-400" />
          <span className="text-sm text-neutral-600">{filteredTasks.length} tasks</span>
        </div>
      </div>

      {/* Task Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-neutral-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-neutral-900 mb-1">
            {tasks.filter(t => t.status === 'todo').length}
          </div>
          <div className="text-sm text-neutral-600">To Do</div>
        </div>
        <div className="bg-amber-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-amber-700 mb-1">
            {tasks.filter(t => t.status === 'in-progress').length}
          </div>
          <div className="text-sm text-amber-700">In Progress</div>
        </div>
        <div className="bg-sage/5 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-sage mb-1">
            {tasks.filter(t => t.status === 'completed').length}
          </div>
          <div className="text-sm text-sage">Completed</div>
        </div>
        <div className="bg-red-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-red-700 mb-1">
            {tasks.filter(t => t.status === 'blocked').length}
          </div>
          <div className="text-sm text-red-700">Blocked</div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className="border border-neutral-200 rounded-xl p-4 hover:border-neutral-300 transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-medium text-neutral-900 mb-1">{task.title}</h3>
                <p className="text-sm text-neutral-600 mb-2">{task.description}</p>
                
                <div className="flex items-center space-x-3 text-sm text-neutral-500">
                  <div className="flex items-center space-x-1">
                    <User className="w-3 h-3" />
                    <span>{task.assignee}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(task.deadline).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{task.actualHours}h / {task.estimatedHours}h</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 ml-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border flex items-center space-x-1 ${getStatusColor(task.status)}`}>
                  {getStatusIcon(task.status)}
                  <span className="capitalize">{task.status.replace('-', ' ')}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {task.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs bg-neutral-100 text-neutral-600 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <select
                value={task.status}
                onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                className="text-sm border border-neutral-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-sage/20"
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-neutral-400 mb-2">No tasks found</div>
          <p className="text-sm text-neutral-500">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};

export default TaskTracker;
