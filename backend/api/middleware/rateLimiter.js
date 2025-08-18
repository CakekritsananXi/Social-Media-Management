const NodeCache = require('node-cache');

// In-memory cache for rate limiting (fallback if Redis is not available)
const cache = new NodeCache({ stdTTL: 3600 }); // 1 hour TTL

class RateLimiter {
  constructor(options = {}) {
    this.windowMs = options.windowMs || 15 * 60 * 1000; // 15 minutes
    this.maxRequests = options.maxRequests || 100; // 100 requests per window
    this.message = options.message || 'Too many requests, please try again later';
    this.statusCode = options.statusCode || 429;
    this.keyGenerator = options.keyGenerator || this.defaultKeyGenerator;
    this.skipSuccessfulRequests = options.skipSuccessfulRequests || false;
    this.skipFailedRequests = options.skipFailedRequests || false;
    this.store = options.store || cache;
    this.headers = options.headers !== false;
  }

  defaultKeyGenerator(req) {
    // Combine IP with user ID if authenticated for more specific rate limiting
    const userId = req.user?.id || 'anonymous';
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    return `${userId}:${ip}`;
  }

  async getKey(req) {
    return this.keyGenerator(req);
  }

  async increment(key) {
    const current = this.store.get(key) || { count: 0, resetTime: Date.now() + this.windowMs };
    
    // Reset if window has passed
    if (Date.now() > current.resetTime) {
      current.count = 0;
      current.resetTime = Date.now() + this.windowMs;
    }

    current.count++;
    this.store.set(key, current, Math.ceil(this.windowMs / 1000));
    
    return {
      count: current.count,
      resetTime: current.resetTime,
      remaining: Math.max(0, this.maxRequests - current.count)
    };
  }

  middleware() {
    return async (req, res, next) => {
      try {
        const key = await this.getKey(req);
        const result = await this.increment(key);

        // Add rate limit headers
        if (this.headers) {
          res.set({
            'X-RateLimit-Limit': this.maxRequests,
            'X-RateLimit-Remaining': result.remaining,
            'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
            'X-RateLimit-Window': this.windowMs
          });
        }

        // Check if rate limit exceeded
        if (result.count > this.maxRequests) {
          const retryAfter = Math.ceil((result.resetTime - Date.now()) / 1000);
          
          res.set('Retry-After', retryAfter);
          
          return res.status(this.statusCode).json({
            error: 'Rate limit exceeded',
            message: this.message,
            retryAfter: retryAfter,
            limit: this.maxRequests,
            window: this.windowMs,
            resetTime: new Date(result.resetTime).toISOString()
          });
        }

        // Continue to next middleware
        next();
      } catch (error) {
        console.error('Rate limiter error:', error);
        // Don't block requests if rate limiter fails
        next();
      }
    };
  }
}

// Predefined rate limiters for different endpoints
const rateLimiters = {
  // General API rate limiter
  general: new RateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 1000, // 1000 requests per 15 minutes
    message: 'Too many requests from this IP, please try again later'
  }),

  // Authentication endpoints (more restrictive)
  auth: new RateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 10, // 10 login attempts per 15 minutes
    message: 'Too many authentication attempts, please try again later',
    keyGenerator: (req) => {
      // Rate limit by IP for auth endpoints
      return req.ip || req.connection.remoteAddress || 'unknown';
    }
  }),

  // Password reset (very restrictive)
  passwordReset: new RateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3, // 3 password reset attempts per hour
    message: 'Too many password reset attempts, please try again later',
    keyGenerator: (req) => {
      const email = req.body?.email || 'unknown';
      const ip = req.ip || req.connection.remoteAddress || 'unknown';
      return `password-reset:${email}:${ip}`;
    }
  }),

  // File upload endpoints
  upload: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10, // 10 uploads per minute
    message: 'Too many file uploads, please try again later'
  }),

  // API endpoints that create content
  create: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 30, // 30 creations per minute
    message: 'Too many creation requests, please slow down'
  }),

  // Public endpoints (more lenient)
  public: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 200, // 200 requests per minute
    message: 'Too many requests, please try again later'
  }),

  // Administrative actions (very restrictive)
  admin: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 5, // 5 admin actions per minute
    message: 'Too many administrative actions, please slow down',
    keyGenerator: (req) => {
      const userId = req.user?.id || 'anonymous';
      return `admin:${userId}`;
    }
  })
};

// Helper function to create custom rate limiter
const createRateLimiter = (options) => {
  return new RateLimiter(options);
};

// Adaptive rate limiting based on user tier/role
const adaptiveRateLimit = (req, res, next) => {
  const user = req.user;
  
  if (!user) {
    // Anonymous users get the most restrictive limits
    return rateLimiters.public.middleware()(req, res, next);
  }

  // Adjust limits based on user role
  let limiter;
  switch (user.role) {
    case 'admin':
      limiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        maxRequests: 5000,
        message: 'Rate limit exceeded for admin user'
      });
      break;
    case 'premium':
      limiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        maxRequests: 2000,
        message: 'Rate limit exceeded for premium user'
      });
      break;
    case 'free':
    default:
      limiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        maxRequests: 500,
        message: 'Rate limit exceeded. Consider upgrading for higher limits'
      });
      break;
  }

  return limiter.middleware()(req, res, next);
};

// DDoS protection - block IPs that exceed severe limits
const ddosProtection = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 1000, // 1000 requests per minute triggers DDoS protection
  message: 'Suspicious activity detected. IP temporarily blocked.',
  statusCode: 503,
  keyGenerator: (req) => {
    return req.ip || req.connection.remoteAddress || 'unknown';
  }
});

// Endpoint-specific rate limiting middleware
const endpointLimits = {
  // Apply to all routes
  global: rateLimiters.general.middleware(),
  
  // Authentication routes
  auth: rateLimiters.auth.middleware(),
  
  // Password reset
  passwordReset: rateLimiters.passwordReset.middleware(),
  
  // File uploads
  upload: rateLimiters.upload.middleware(),
  
  // Content creation
  create: rateLimiters.create.middleware(),
  
  // Public endpoints
  public: rateLimiters.public.middleware(),
  
  // Admin endpoints
  admin: rateLimiters.admin.middleware(),
  
  // Adaptive rate limiting
  adaptive: adaptiveRateLimit,
  
  // DDoS protection
  ddos: ddosProtection.middleware()
};

module.exports = {
  RateLimiter,
  rateLimiters,
  createRateLimiter,
  adaptiveRateLimit,
  endpointLimits,
  ddosProtection
};
