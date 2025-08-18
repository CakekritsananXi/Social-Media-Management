
import React, { useState, useEffect } from 'react';
import { TrendingUp, Target, Calendar, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import LoadingSpinner from '../LoadingSpinner';

interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  completedDate?: string;
  progress: number;
  status: 'pending' | 'in-progress' | 'completed' | 'overdue';
  category: string;
  dependencies: string[];
}

interface Goal {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  startDate: string;
  endDate: string;
  category: string;
  milestones: Milestone[];
}

const ProgressTracker = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { loading, apiCall } = useApi();

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await apiCall('/api/goals', 'GET');
      setGoals(response);
    } catch (err) {
      console.error('Failed to fetch goals:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-sage bg-sage/10';
      case 'in-progress':
        return 'text-amber-600 bg-amber-50';
      case 'overdue':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-neutral-600 bg-neutral-50';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 90) return 'bg-sage';
    if (progress >= 70) return 'bg-soft-emerald';
    if (progress >= 50) return 'bg-amber-400';
    return 'bg-red-400';
  };

  const calculateOverallProgress = () => {
    if (goals.length === 0) return 0;
    const totalProgress = goals.reduce((sum, goal) => sum + (goal.currentValue / goal.targetValue) * 100, 0);
    return Math.round(totalProgress / goals.length);
  };

  const categories = ['all', ...new Set(goals.map(goal => goal.category))];
  const filteredGoals = selectedCategory === 'all' 
    ? goals 
    : goals.filter(goal => goal.category === selectedCategory);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100 text-center">
          <div className="w-12 h-12 bg-sage/10 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Target className="w-6 h-6 text-sage" />
          </div>
          <div className="text-2xl font-bold text-neutral-900 mb-1">{goals.length}</div>
          <div className="text-sm text-neutral-600">Active Goals</div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100 text-center">
          <div className="w-12 h-12 bg-soft-emerald/10 rounded-xl flex items-center justify-center mx-auto mb-3">
            <CheckCircle className="w-6 h-6 text-soft-emerald" />
          </div>
          <div className="text-2xl font-bold text-neutral-900 mb-1">
            {goals.filter(g => (g.currentValue / g.targetValue) * 100 >= 100).length}
          </div>
          <div className="text-sm text-neutral-600">Completed</div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100 text-center">
          <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-3">
            <TrendingUp className="w-6 h-6 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-neutral-900 mb-1">{calculateOverallProgress()}%</div>
          <div className="text-sm text-neutral-600">Overall Progress</div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100 text-center">
          <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-3">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-neutral-900 mb-1">
            {goals.filter(g => new Date(g.endDate) < new Date() && (g.currentValue / g.targetValue) * 100 < 100).length}
          </div>
          <div className="text-sm text-neutral-600">Overdue</div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-neutral-900">Goal Progress</h2>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sage/20 focus:border-sage"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>

        {/* Goals List */}
        <div className="space-y-4">
          {filteredGoals.map((goal) => {
            const progressPercentage = Math.round((goal.currentValue / goal.targetValue) * 100);
            const isOverdue = new Date(goal.endDate) < new Date() && progressPercentage < 100;
            
            return (
              <div
                key={goal.id}
                className="border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-neutral-900 mb-2">{goal.title}</h3>
                    <p className="text-sm text-neutral-600 mb-3">{goal.description}</p>
                    
                    <div className="flex items-center space-x-4 text-sm text-neutral-500">
                      <div className="flex items-center space-x-1">
                        <Target className="w-3 h-3" />
                        <span>{goal.currentValue} / {goal.targetValue} {goal.unit}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>Due: {new Date(goal.endDate).toLocaleDateString()}</span>
                      </div>
                      <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded-full">
                        {goal.category}
                      </span>
                    </div>
                  </div>

                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-neutral-900 mb-1">
                      {progressPercentage}%
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full ${isOverdue ? 'text-red-600 bg-red-50' : progressPercentage >= 100 ? 'text-sage bg-sage/10' : 'text-amber-600 bg-amber-50'}`}>
                      {isOverdue ? 'Overdue' : progressPercentage >= 100 ? 'Completed' : 'In Progress'}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-neutral-100 rounded-full h-3 mb-4">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ease-out ${getProgressColor(progressPercentage)}`}
                    style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                  />
                </div>

                {/* Milestones */}
                {goal.milestones && goal.milestones.length > 0 && (
                  <div className="border-t border-neutral-100 pt-4">
                    <h4 className="text-sm font-medium text-neutral-900 mb-3">Milestones</h4>
                    <div className="space-y-2">
                      {goal.milestones.map((milestone) => (
                        <div key={milestone.id} className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${milestone.status === 'completed' ? 'bg-sage' : milestone.status === 'overdue' ? 'bg-red-400' : 'bg-neutral-300'}`} />
                            <span className={milestone.status === 'completed' ? 'line-through text-neutral-500' : 'text-neutral-700'}>
                              {milestone.title}
                            </span>
                          </div>
                          <span className="text-neutral-500">
                            {new Date(milestone.targetDate).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredGoals.length === 0 && (
          <div className="text-center py-12">
            <div className="text-neutral-400 mb-2">No goals found</div>
            <p className="text-sm text-neutral-500">Start by creating your first goal</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressTracker;
