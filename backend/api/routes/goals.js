
import express from 'express';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Mock data for goals
let goals = [
  {
    id: '1',
    title: 'Increase Brand Awareness',
    description: 'Grow social media following and brand recognition across all platforms',
    targetValue: 50000,
    currentValue: 38500,
    unit: 'impressions',
    startDate: '2025-01-01',
    endDate: '2025-03-31',
    category: 'Marketing',
    milestones: [
      {
        id: 'm1',
        title: 'Launch LinkedIn campaign',
        description: 'Start professional networking campaign',
        targetDate: '2025-01-15',
        progress: 100,
        status: 'completed',
        category: 'Marketing'
      },
      {
        id: 'm2',
        title: 'Create brand guidelines',
        description: 'Establish consistent brand messaging',
        targetDate: '2025-02-01',
        progress: 80,
        status: 'in-progress',
        category: 'Branding'
      },
      {
        id: 'm3',
        title: 'Influencer partnerships',
        description: 'Partner with industry influencers',
        targetDate: '2025-02-15',
        progress: 0,
        status: 'pending',
        category: 'Partnerships'
      }
    ]
  },
  {
    id: '2',
    title: 'Lead Generation',
    description: 'Generate qualified marketing leads through social media channels',
    targetValue: 200,
    currentValue: 156,
    unit: 'MQLs',
    startDate: '2025-01-01',
    endDate: '2025-03-31',
    category: 'Sales',
    milestones: [
      {
        id: 'm4',
        title: 'Setup lead magnets',
        description: 'Create downloadable content for lead capture',
        targetDate: '2025-01-10',
        progress: 100,
        status: 'completed',
        category: 'Content'
      },
      {
        id: 'm5',
        title: 'Optimize landing pages',
        description: 'Improve conversion rates on key pages',
        targetDate: '2025-02-01',
        progress: 90,
        status: 'in-progress',
        category: 'Optimization'
      }
    ]
  },
  {
    id: '3',
    title: 'Content Production',
    description: 'Increase content output and quality across all channels',
    targetValue: 100,
    currentValue: 73,
    unit: 'pieces',
    startDate: '2025-01-01',
    endDate: '2025-04-30',
    category: 'Content',
    milestones: [
      {
        id: 'm6',
        title: 'Content calendar setup',
        description: 'Plan content for the entire quarter',
        targetDate: '2025-01-05',
        progress: 100,
        status: 'completed',
        category: 'Planning'
      },
      {
        id: 'm7',
        title: 'Video content series',
        description: 'Launch weekly video content series',
        targetDate: '2025-02-01',
        progress: 60,
        status: 'in-progress',
        category: 'Video'
      },
      {
        id: 'm8',
        title: 'Blog post optimization',
        description: 'Optimize existing blog posts for SEO',
        targetDate: '2025-03-01',
        progress: 25,
        status: 'pending',
        category: 'SEO'
      }
    ]
  }
];

// Get all goals
router.get('/', authenticateToken, (req, res) => {
  try {
    res.json(goals);
  } catch (error) {
    console.error('Error fetching goals:', error);
    res.status(500).json({ error: 'Failed to fetch goals' });
  }
});

// Get goal by ID
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const goal = goals.find(g => g.id === req.params.id);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    res.json(goal);
  } catch (error) {
    console.error('Error fetching goal:', error);
    res.status(500).json({ error: 'Failed to fetch goal' });
  }
});

// Create new goal
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      title,
      description,
      targetValue,
      currentValue,
      unit,
      startDate,
      endDate,
      category,
      milestones
    } = req.body;

    const newGoal = {
      id: (goals.length + 1).toString(),
      title,
      description,
      targetValue,
      currentValue: currentValue || 0,
      unit,
      startDate,
      endDate,
      category,
      milestones: milestones || []
    };

    goals.push(newGoal);
    res.status(201).json(newGoal);
  } catch (error) {
    console.error('Error creating goal:', error);
    res.status(500).json({ error: 'Failed to create goal' });
  }
});

// Update goal
router.patch('/:id', authenticateToken, (req, res) => {
  try {
    const goalIndex = goals.findIndex(g => g.id === req.params.id);
    if (goalIndex === -1) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const updatedGoal = {
      ...goals[goalIndex],
      ...req.body
    };

    goals[goalIndex] = updatedGoal;
    res.json(updatedGoal);
  } catch (error) {
    console.error('Error updating goal:', error);
    res.status(500).json({ error: 'Failed to update goal' });
  }
});

// Update milestone
router.patch('/:goalId/milestones/:milestoneId', authenticateToken, (req, res) => {
  try {
    const goal = goals.find(g => g.id === req.params.goalId);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const milestoneIndex = goal.milestones.findIndex(m => m.id === req.params.milestoneId);
    if (milestoneIndex === -1) {
      return res.status(404).json({ error: 'Milestone not found' });
    }

    goal.milestones[milestoneIndex] = {
      ...goal.milestones[milestoneIndex],
      ...req.body
    };

    res.json(goal.milestones[milestoneIndex]);
  } catch (error) {
    console.error('Error updating milestone:', error);
    res.status(500).json({ error: 'Failed to update milestone' });
  }
});

// Delete goal
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const goalIndex = goals.findIndex(g => g.id === req.params.id);
    if (goalIndex === -1) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    goals.splice(goalIndex, 1);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting goal:', error);
    res.status(500).json({ error: 'Failed to delete goal' });
  }
});

export default router;
