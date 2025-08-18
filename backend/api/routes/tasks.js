
import express from 'express';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Mock data for tasks
let tasks = [
  {
    id: '1',
    title: 'Implement AI Content Generator',
    description: 'Build the AI-powered content generation feature with OpenAI integration',
    priority: 'high',
    status: 'in-progress',
    assignee: 'John Doe',
    deadline: '2025-02-15',
    category: 'Development',
    estimatedHours: 16,
    actualHours: 8,
    tags: ['AI', 'Content', 'High Priority'],
    createdAt: '2025-01-01T10:00:00Z',
    updatedAt: '2025-01-10T14:30:00Z'
  },
  {
    id: '2',
    title: 'Design Social Media Templates',
    description: 'Create branded templates for different social media platforms',
    priority: 'medium',
    status: 'todo',
    assignee: 'Jane Smith',
    deadline: '2025-02-20',
    category: 'Design',
    estimatedHours: 12,
    actualHours: 0,
    tags: ['Design', 'Templates', 'Branding'],
    createdAt: '2025-01-05T09:00:00Z',
    updatedAt: '2025-01-05T09:00:00Z'
  },
  {
    id: '3',
    title: 'Analytics Dashboard Enhancement',
    description: 'Add real-time analytics and advanced reporting features',
    priority: 'high',
    status: 'completed',
    assignee: 'Mike Johnson',
    deadline: '2025-01-30',
    category: 'Analytics',
    estimatedHours: 20,
    actualHours: 22,
    tags: ['Analytics', 'Dashboard', 'Reporting'],
    createdAt: '2024-12-20T08:00:00Z',
    updatedAt: '2025-01-15T16:45:00Z'
  },
  {
    id: '4',
    title: 'Mobile App Optimization',
    description: 'Optimize mobile responsiveness and performance',
    priority: 'medium',
    status: 'blocked',
    assignee: 'Sarah Wilson',
    deadline: '2025-02-10',
    category: 'Mobile',
    estimatedHours: 14,
    actualHours: 6,
    tags: ['Mobile', 'Performance', 'UX'],
    createdAt: '2025-01-03T11:00:00Z',
    updatedAt: '2025-01-12T13:20:00Z'
  }
];

// Get all tasks
router.get('/', authenticateToken, (req, res) => {
  try {
    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Get task by ID
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const task = tasks.find(t => t.id === req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// Create new task
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      title,
      description,
      priority,
      assignee,
      deadline,
      category,
      estimatedHours,
      tags
    } = req.body;

    const newTask = {
      id: (tasks.length + 1).toString(),
      title,
      description,
      priority: priority || 'medium',
      status: 'todo',
      assignee,
      deadline,
      category,
      estimatedHours: estimatedHours || 0,
      actualHours: 0,
      tags: tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tasks.push(newTask);
    res.status(201).json(newTask);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update task
router.patch('/:id', authenticateToken, (req, res) => {
  try {
    const taskIndex = tasks.findIndex(t => t.id === req.params.id);
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updatedTask = {
      ...tasks[taskIndex],
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    tasks[taskIndex] = updatedTask;
    res.json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Delete task
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const taskIndex = tasks.findIndex(t => t.id === req.params.id);
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    tasks.splice(taskIndex, 1);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
