const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
const http = require('http');
const WebSocketService = require('./services/websocket');

const app = express();
const PORT = process.env.PORT || 5000;

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/social_media_db',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to database:', err);
    // In production, you might want to exit or have a more robust fallback
    if (process.env.NODE_ENV === 'production') {
      console.error('Database connection failed. Exiting.');
      process.exit(1);
    }
  } else {
    console.log('Connected to database successfully');
    release();
  }
});

// Make pool available to routes
app.locals.db = pool;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' }
});
app.use(limiter);

// Import routes
const authRoutes = require('./routes/auth.js');
const contentRoutes = require('./routes/content.js');
const analyticsRoutes = require('./routes/analytics.js');
const calendarRoutes = require('./routes/calendar.js');
const collaborationRoutes = require('./routes/collaboration.js');
const libraryRoutes = require('./routes/library.js');
const strategyRoutes = require('./routes/strategy.js');
const aiRoutes = require('./routes/ai.js');
const workflowRoutes = require('./routes/workflows.js');
const taskRoutes = require('./routes/tasks.js');
const goalRoutes = require('./routes/goals.js');
const notificationRoutes = require('./routes/notifications.js');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/collaboration', collaborationRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/strategy', strategyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/notifications', notificationRoutes);
const integrationsRoutes = require('./routes/integrations');
app.use('/api/integrations', integrationsRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Social Media Management Dashboard API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      content: '/api/content',
      analytics: '/api/analytics',
      calendar: '/api/calendar',
      collaboration: '/api/collaboration',
      library: '/api/library',
      strategy: '/api/strategy',
      ai: '/api/ai',
      workflows: '/api/workflows',
      tasks: '/api/tasks',
      goals: '/api/goals'
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Create HTTP server and initialize WebSocket
const server = http.createServer(app);
const wsService = new WebSocketService(server);

// Make WebSocket service available to routes
app.locals.wsService = wsService;

// Start server
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 Health check: http://localhost:${PORT}/health`);
  console.log(`📖 API info: http://localhost:${PORT}/api`);
  console.log(`🔌 WebSocket server ready for real-time features`);
});