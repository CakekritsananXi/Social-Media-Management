const crypto = require('crypto');

// CSRF Protection
class CSRFProtection {
  constructor(options = {}) {
    this.secret = options.secret || process.env.CSRF_SECRET || 'default-csrf-secret';
    this.cookieName = options.cookieName || 'csrf-token';
    this.headerName = options.headerName || 'x-csrf-token';
    this.ignoreMethods = options.ignoreMethods || ['GET', 'HEAD', 'OPTIONS'];
    this.tokenLength = options.tokenLength || 32;
  }

  generateToken() {
    return crypto.randomBytes(this.tokenLength).toString('hex');
  }

  createTokenHash(token) {
    return crypto.createHmac('sha256', this.secret).update(token).digest('hex');
  }

  verifyToken(token, hash) {
    const expectedHash = this.createTokenHash(token);
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(expectedHash, 'hex'));
  }

  middleware() {
    return (req, res, next) => {
      // Skip CSRF protection for safe methods
      if (this.ignoreMethods.includes(req.method)) {
        return next();
      }

      // Skip for API endpoints with proper authentication
      if (req.path.startsWith('/api/') && req.headers.authorization) {
        return next();
      }

      const token = req.headers[this.headerName] || req.body._csrf;
      const cookieHash = req.cookies[this.cookieName];

      if (!token || !cookieHash) {
        return res.status(403).json({
          error: 'CSRF token missing',
          message: 'CSRF protection: token required'
        });
      }

      if (!this.verifyToken(token, cookieHash)) {
        return res.status(403).json({
          error: 'CSRF token invalid',
          message: 'CSRF protection: invalid token'
        });
      }

      next();
    };
  }

  setupToken(req, res, next) {
    const token = this.generateToken();
    const hash = this.createTokenHash(token);
    
    res.cookie(this.cookieName, hash, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.locals.csrfToken = token;
    next();
  }
}

// Security Headers Middleware
const securityHeaders = (options = {}) => {
  const defaults = {
    contentTypeOptions: true,
    frameOptions: 'DENY',
    xssProtection: true,
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true
    },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        manifestSrc: ["'self'"]
      }
    },
    referrerPolicy: 'strict-origin-when-cross-origin',
    permissionsPolicy: {
      camera: [],
      microphone: [],
      location: [],
      payment: []
    }
  };

  const config = { ...defaults, ...options };

  return (req, res, next) => {
    // X-Content-Type-Options
    if (config.contentTypeOptions) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    }

    // X-Frame-Options
    if (config.frameOptions) {
      res.setHeader('X-Frame-Options', config.frameOptions);
    }

    // X-XSS-Protection
    if (config.xssProtection) {
      res.setHeader('X-XSS-Protection', '1; mode=block');
    }

    // Strict-Transport-Security (only in production with HTTPS)
    if (config.hsts && req.secure && process.env.NODE_ENV === 'production') {
      let hstsValue = `max-age=${config.hsts.maxAge}`;
      if (config.hsts.includeSubDomains) hstsValue += '; includeSubDomains';
      if (config.hsts.preload) hstsValue += '; preload';
      res.setHeader('Strict-Transport-Security', hstsValue);
    }

    // Content-Security-Policy
    if (config.contentSecurityPolicy) {
      const cspDirectives = Object.entries(config.contentSecurityPolicy.directives)
        .map(([directive, sources]) => {
          const kebabDirective = directive.replace(/([A-Z])/g, '-$1').toLowerCase();
          return `${kebabDirective} ${sources.join(' ')}`;
        })
        .join('; ');
      
      res.setHeader('Content-Security-Policy', cspDirectives);
    }

    // Referrer-Policy
    if (config.referrerPolicy) {
      res.setHeader('Referrer-Policy', config.referrerPolicy);
    }

    // Permissions-Policy
    if (config.permissionsPolicy) {
      const permissionsDirectives = Object.entries(config.permissionsPolicy)
        .map(([directive, allowlist]) => {
          if (allowlist.length === 0) {
            return `${directive}=()`;
          }
          return `${directive}=(${allowlist.join(' ')})`;
        })
        .join(', ');
      
      res.setHeader('Permissions-Policy', permissionsDirectives);
    }

    // Additional security headers
    res.setHeader('X-Powered-By', ''); // Remove X-Powered-By header
    res.setHeader('Server', ''); // Remove Server header
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Download-Options', 'noopen');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');

    next();
  };
};

// Input Sanitization Middleware
const sanitizeInput = (req, res, next) => {
  const sanitizeString = (str) => {
    if (typeof str !== 'string') return str;
    
    // Remove potential XSS vectors
    return str
      .replace(/[<>]/g, '') // Remove < and >
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+\s*=/gi, '') // Remove event handlers
      .trim();
  };

  const sanitizeObject = (obj) => {
    if (obj === null || typeof obj !== 'object') return obj;
    
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }

    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        sanitized[key] = sanitizeString(value);
      } else if (typeof value === 'object') {
        sanitized[key] = sanitizeObject(value);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  };

  // Sanitize request body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  next();
};

// API Security Middleware
const apiSecurity = (req, res, next) => {
  // Validate Content-Type for POST/PUT requests
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.headers['content-type'];
    
    if (!contentType) {
      return res.status(400).json({
        error: 'Missing Content-Type header',
        message: 'Content-Type header is required for this request'
      });
    }

    if (!contentType.includes('application/json') && !contentType.includes('multipart/form-data')) {
      return res.status(415).json({
        error: 'Unsupported Media Type',
        message: 'Only application/json and multipart/form-data are supported'
      });
    }
  }

  // Validate request size
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (req.headers['content-length'] && parseInt(req.headers['content-length']) > maxSize) {
    return res.status(413).json({
      error: 'Request too large',
      message: 'Request body size exceeds maximum allowed size'
    });
  }

  next();
};

// IP Whitelist/Blacklist Middleware
const ipFilter = (options = {}) => {
  const { whitelist = [], blacklist = [], mode = 'blacklist' } = options;

  return (req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;

    if (mode === 'whitelist' && whitelist.length > 0) {
      if (!whitelist.includes(clientIP)) {
        return res.status(403).json({
          error: 'IP not whitelisted',
          message: 'Your IP address is not authorized to access this service'
        });
      }
    }

    if (mode === 'blacklist' && blacklist.includes(clientIP)) {
      return res.status(403).json({
        error: 'IP blacklisted',
        message: 'Your IP address has been blocked from accessing this service'
      });
    }

    next();
  };
};

// Request logging for security monitoring
const securityLogger = (req, res, next) => {
  const startTime = Date.now();

  // Log suspicious patterns
  const suspiciousPatterns = [
    /(\.|%2e){2,}/i, // Directory traversal
    /(union|select|insert|delete|update|drop|create|alter)/i, // SQL injection
    /<script|javascript:|onload=|onerror=/i, // XSS attempts
    /\${.*}/, // Template injection
    /%00|null/i, // Null byte injection
  ];

  const logSuspiciousRequest = () => {
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ip = req.ip || req.connection.remoteAddress || 'Unknown';
    
    console.warn('🚨 SUSPICIOUS REQUEST DETECTED:', {
      timestamp: new Date().toISOString(),
      ip,
      userAgent,
      method: req.method,
      url: req.url,
      headers: req.headers,
      body: req.body
    });
  };

  // Check URL for suspicious patterns
  const url = decodeURIComponent(req.url);
  if (suspiciousPatterns.some(pattern => pattern.test(url))) {
    logSuspiciousRequest();
  }

  // Check body for suspicious patterns
  if (req.body && typeof req.body === 'string') {
    if (suspiciousPatterns.some(pattern => pattern.test(req.body))) {
      logSuspiciousRequest();
    }
  }

  // Log response
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    
    // Log failed authentication attempts
    if (req.path.includes('/auth/') && res.statusCode === 401) {
      console.warn('🔒 FAILED AUTH ATTEMPT:', {
        timestamp: new Date().toISOString(),
        ip: req.ip || 'Unknown',
        userAgent: req.headers['user-agent'] || 'Unknown',
        path: req.path,
        method: req.method
      });
    }

    // Log slow requests (potential DoS)
    if (duration > 5000) { // 5 seconds
      console.warn('🐌 SLOW REQUEST:', {
        timestamp: new Date().toISOString(),
        ip: req.ip || 'Unknown',
        path: req.path,
        method: req.method,
        duration: `${duration}ms`,
        statusCode: res.statusCode
      });
    }
  });

  next();
};

// Initialize CSRF protection
const csrfProtection = new CSRFProtection({
  secret: process.env.CSRF_SECRET
});

module.exports = {
  CSRFProtection,
  csrfProtection,
  securityHeaders,
  sanitizeInput,
  apiSecurity,
  ipFilter,
  securityLogger
};
