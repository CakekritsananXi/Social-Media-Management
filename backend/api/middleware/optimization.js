
const cluster = require('cluster');
const os = require('os');

// Database connection pooling optimization
const optimizeDbConnections = (pool) => {
  // Monitor and log connection pool stats
  setInterval(() => {
    console.log('DB Pool Stats:', {
      totalCount: pool.totalCount,
      idleCount: pool.idleCount,
      waitingCount: pool.waitingCount
    });
  }, 60000); // Every minute

  return pool;
};

// Request optimization middleware
const requestOptimization = (req, res, next) => {
  // Add performance timing
  req.startTime = Date.now();

  // Set security headers for optimization
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Add response time header
  res.on('finish', () => {
    const duration = Date.now() - req.startTime;
    res.setHeader('X-Response-Time', `${duration}ms`);
    
    // Log slow requests
    if (duration > 1000) {
      console.warn(`Slow request detected: ${req.method} ${req.url} - ${duration}ms`);
    }
  });

  next();
};

// Memory monitoring
const memoryMonitoring = () => {
  setInterval(() => {
    const memUsage = process.memoryUsage();
    const usage = {
      rss: Math.round(memUsage.rss / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
      external: Math.round(memUsage.external / 1024 / 1024)
    };

    console.log('Memory Usage (MB):', usage);

    // Alert if memory usage is high
    if (usage.heapUsed > 500) {
      console.warn('High memory usage detected:', usage);
    }
  }, 30000); // Every 30 seconds
};

// Cluster management for production
const setupCluster = (app, PORT) => {
  if (cluster.isMaster && process.env.NODE_ENV === 'production') {
    const numCPUs = os.cpus().length;
    console.log(`Master ${process.pid} is running`);
    console.log(`Starting ${numCPUs} workers...`);

    // Fork workers
    for (let i = 0; i < numCPUs; i++) {
      cluster.fork();
    }

    // Handle worker exit
    cluster.on('exit', (worker, code, signal) => {
      console.log(`Worker ${worker.process.pid} died`);
      console.log('Starting a new worker...');
      cluster.fork();
    });

    return false; // Don't start server in master process
  } else {
    // Worker process - start the server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Worker ${process.pid} started on port ${PORT}`);
    });
    return true;
  }
};

// Graceful shutdown
const gracefulShutdown = (server) => {
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => {
      console.log('Process terminated');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    server.close(() => {
      console.log('Process terminated');
      process.exit(0);
    });
  });
};

module.exports = {
  optimizeDbConnections,
  requestOptimization,
  memoryMonitoring,
  setupCluster,
  gracefulShutdown
};
