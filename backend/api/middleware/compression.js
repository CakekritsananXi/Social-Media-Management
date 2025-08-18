
const compression = require('compression');
const zlib = require('zlib');

// Custom compression configuration
const compressionOptions = {
  level: 6, // Compression level (1-9, 6 is good balance)
  threshold: 1024, // Only compress responses larger than 1kb
  filter: (req, res) => {
    // Don't compress if the request includes a cache-control: no-transform directive
    if (req.headers['cache-control'] && req.headers['cache-control'].includes('no-transform')) {
      return false;
    }

    // Always compress JSON responses
    if (res.getHeader('content-type') && res.getHeader('content-type').includes('application/json')) {
      return true;
    }

    // Use compression filter function
    return compression.filter(req, res);
  }
};

// Brotli compression for modern browsers
const brotliOptions = {
  params: {
    [zlib.constants.BROTLI_PARAM_QUALITY]: 6,
    [zlib.constants.BROTLI_PARAM_SIZE_HINT]: 1024
  }
};

// Smart compression middleware that chooses best algorithm
const smartCompression = (req, res, next) => {
  const acceptEncoding = req.headers['accept-encoding'] || '';

  // Check if client supports Brotli (more efficient than gzip)
  if (acceptEncoding.includes('br')) {
    // Use Brotli compression
    return compression({
      ...compressionOptions,
      encodings: ['br', 'gzip', 'deflate']
    })(req, res, next);
  }

  // Fallback to standard compression
  return compression(compressionOptions)(req, res, next);
};

module.exports = {
  smartCompression,
  compressionOptions
};
