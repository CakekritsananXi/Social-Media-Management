
const NodeCache = require('node-cache');

// Create cache instances with different TTLs
const apiCache = new NodeCache({ stdTTL: 300 }); // 5 minutes
const userCache = new NodeCache({ stdTTL: 900 }); // 15 minutes
const contentCache = new NodeCache({ stdTTL: 600 }); // 10 minutes

// Generic cache middleware
const createCacheMiddleware = (cache, keyGenerator) => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const cacheKey = keyGenerator ? keyGenerator(req) : `${req.originalUrl || req.url}`;
    const cachedResponse = cache.get(cacheKey);

    if (cachedResponse) {
      console.log(`Cache hit for key: ${cacheKey}`);
      return res.json(cachedResponse);
    }

    // Override res.json to cache the response
    const originalJson = res.json;
    res.json = function(data) {
      // Only cache successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(cacheKey, data);
        console.log(`Cached response for key: ${cacheKey}`);
      }
      return originalJson.call(this, data);
    };

    next();
  };
};

// Specific cache middlewares
const cacheApiResponse = createCacheMiddleware(apiCache);

const cacheUserData = createCacheMiddleware(
  userCache,
  (req) => `user_${req.user?.id}_${req.originalUrl}`
);

const cacheContentData = createCacheMiddleware(
  contentCache,
  (req) => `content_${req.query.platform || 'all'}_${req.query.timeRange || '7d'}`
);

// Cache invalidation helpers
const invalidateCache = {
  user: (userId) => {
    const keys = userCache.keys().filter(key => key.includes(`user_${userId}`));
    userCache.del(keys);
  },
  content: () => {
    contentCache.flushAll();
  },
  api: (pattern) => {
    const keys = apiCache.keys().filter(key => key.includes(pattern));
    apiCache.del(keys);
  }
};

// Cache statistics
const getCacheStats = () => {
  return {
    api: apiCache.getStats(),
    user: userCache.getStats(),
    content: contentCache.getStats()
  };
};

// Clear all caches
const clearAllCaches = () => {
  apiCache.flushAll();
  userCache.flushAll();
  contentCache.flushAll();
};

module.exports = {
  cacheApiResponse,
  cacheUserData,
  cacheContentData,
  invalidateCache,
  getCacheStats,
  clearAllCaches
};
