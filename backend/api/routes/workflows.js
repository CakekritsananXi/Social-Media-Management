
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Get user workflows
router.get('/', auth, async (req, res) => {
  try {
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT 
        w.*,
        COUNT(wt.id) as total_tasks,
        COUNT(CASE WHEN wt.status = 'completed' THEN 1 END) as completed_tasks
      FROM workflows w
      LEFT JOIN workflow_tasks wt ON w.id = wt.workflow_id
      WHERE w.user_id = $1
      GROUP BY w.id
      ORDER BY w.created_at DESC
    `, [req.user.id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching workflows:', error);
    res.status(500).json({ error: 'Failed to fetch workflows' });
  }
});

// Create workflow
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, steps, priority } = req.body;
    const db = req.app.locals.db;
    
    // Start transaction
    await db.query('BEGIN');
    
    // Create workflow
    const workflowResult = await db.query(
      `INSERT INTO workflows (name, description, priority, status, user_id, created_at, updated_at)
       VALUES ($1, $2, $3, 'draft', $4, NOW(), NOW())
       RETURNING *`,
      [name, description, priority, req.user.id]
    );
    
    const workflowId = workflowResult.rows[0].id;
    
    // Create workflow steps
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      await db.query(
        `INSERT INTO workflow_steps (workflow_id, name, assignee_id, duration, order_index, created_at)
         VALUES ($1, $2, $3, $4, $5, NOW())`,
        [workflowId, step.name, step.assignee_id, step.duration, i + 1]
      );
    }
    
    await db.query('COMMIT');
    
    res.status(201).json(workflowResult.rows[0]);
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Error creating workflow:', error);
    res.status(500).json({ error: 'Failed to create workflow' });
  }
});

// Update workflow
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, priority, status } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `UPDATE workflows 
       SET name = $1, description = $2, priority = $3, status = $4, updated_at = NOW()
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [name, description, priority, status, id, req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating workflow:', error);
    res.status(500).json({ error: 'Failed to update workflow' });
  }
});

// Delete workflow
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const db = req.app.locals.db;
    
    const result = await db.query(
      'DELETE FROM workflows WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    
    res.json({ message: 'Workflow deleted successfully' });
  } catch (error) {
    console.error('Error deleting workflow:', error);
    res.status(500).json({ error: 'Failed to delete workflow' });
  }
});

// Get workflow tasks
router.get('/:id/tasks', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const db = req.app.locals.db;
    
    const result = await db.query(`
      SELECT 
        wt.*,
        u.name as assignee_name
      FROM workflow_tasks wt
      LEFT JOIN users u ON wt.assignee_id = u.id
      WHERE wt.workflow_id = $1
      ORDER BY wt.created_at ASC
    `, [id]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching workflow tasks:', error);
    res.status(500).json({ error: 'Failed to fetch workflow tasks' });
  }
});

// Update task status
router.put('/:workflowId/tasks/:taskId', auth, async (req, res) => {
  try {
    const { workflowId, taskId } = req.params;
    const { status, feedback } = req.body;
    const db = req.app.locals.db;
    
    const result = await db.query(
      `UPDATE workflow_tasks 
       SET status = $1, feedback = $2, updated_at = NOW()
       WHERE id = $3 AND workflow_id = $4
       RETURNING *`,
      [status, feedback, taskId, workflowId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

module.exports = router;
