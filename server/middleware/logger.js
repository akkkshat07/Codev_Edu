const loggerMiddleware = (req, res, next) => {
  console.log(`📝 [${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  
  const originalSend = res.send;
  res.send = function(body) {
    console.log(`📤 RESPONSE to ${req.method} ${req.originalUrl}: Status ${res.statusCode}`);
    
    // Only log full response body for code execution endpoints to help debug
    if (req.originalUrl.includes('/execute')) {
      try {
        console.log('Response body (truncated):', 
          typeof body === 'string' 
            ? body.substring(0, 300) + (body.length > 300 ? '...' : '') 
            : JSON.stringify(body).substring(0, 300) + '...');
      } catch (err) {
        console.log('Could not stringify response body');
      }
    }
    
    return originalSend.call(this, body);
  };
  
  // For code execution endpoints, log the full request body
  if (req.originalUrl.includes('/execute')) {
    console.log('📥 REQUEST BODY for code execution:');
    console.log('Language:', req.body.language);
    console.log('Code length:', req.body.code?.length || 0);
    console.log('Input length:', req.body.input?.length || 0);
  }
  
  next();
};

module.exports = loggerMiddleware;