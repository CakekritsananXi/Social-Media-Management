const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
const http = require('http');
const WebSocketService = require('./services/websocket');

// Performance optimization imports
const { smartCompression } = require('./middleware/compression');
const { cacheApiResponse, cacheUserData, cacheContentData, getCacheStats } = require('./middleware/cache');
const { 
  optimizeDbConnections, 
  requestOptimization, 
  memoryMonitoring, 
  setupCluster, 
  gracefulShutdown 
} = require('./middleware/optimization');

const app = express();
const PORT = process.env.PORT || 5000;

// Database connection with optimization
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/social_media_db',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  // Connection pool optimization
  max: 20, // Maximum number of connections
  idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
  connectionTimeoutMillis: 2000, // Connection timeout
  maxUses: 7500 // Maximum uses per connection
});

// Optimize database connections
optimizeDbConnections(pool);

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

// Performance middleware
app.use(requestOptimization);
app.use(smartCompression);

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Body parsing with limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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

// Routes with caching
app.use('/api/auth', authRoutes);
app.use('/api/content', cacheContentData, contentRoutes);
app.use('/api/analytics', cacheApiResponse, analyticsRoutes);
app.use('/api/calendar', cacheApiResponse, calendarRoutes);
app.use('/api/collaboration', cacheUserData, collaborationRoutes);
app.use('/api/library', cacheApiResponse, libraryRoutes);
app.use('/api/strategy', cacheApiResponse, strategyRoutes);
app.use('/api/ai', aiRoutes); // No caching for AI routes (dynamic content)
app.use('/api/workflows', workflowRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/notifications', notificationRoutes);
const integrationsRoutes = require('./routes/integrations');
app.use('/api/integrations', integrationsRoutes);

// Health check endpoint with performance metrics
app.get('/health', (req, res) => {
  const memUsage = process.memoryUsage();
  const uptime = process.uptime();
  
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    performance: {
      uptime: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`,
      memory: {
        rss: Math.round(memUsage.rss / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024)
      }
    }
  });
});

// Cache statistics endpoint
app.get('/api/cache/stats', (req, res) => {
  res.json(getCacheStats());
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

// Start memory monitoring
memoryMonitoring();

// Start server with cluster support
const shouldStartServer = setupCluster(app, PORT);

if (shouldStartServer) {
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📚 Health check: http://localhost:${PORT}/health`);
    console.log(`📖 API info: http://localhost:${PORT}/api`);
    console.log(`🔌 WebSocket server ready for real-time features`);
    console.log(`📊 Performance monitoring enabled`);
  });

  // Setup graceful shutdown
  gracefulShutdown(server);
}