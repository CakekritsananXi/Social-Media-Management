
const { exec } = require('child_process');
const path = require('path');

console.log('🚀 Starting Social Media Dashboard...');

// Initialize database first
console.log('📊 Initializing database...');
exec('node backend/api/scripts/init-db.js', (error, stdout, stderr) => {
  if (error) {
    console.log('⚠️ Database initialization failed, continuing with mock data...');
  } else {
    console.log('✅ Database initialization completed');
  }
  
  // Start the backend server
  console.log('🌐 Starting backend server...');
  exec('cd backend/api && npm start', (error, stdout, stderr) => {
    if (error) {
      console.error('❌ Backend server failed to start:', error);
      return;
    }
    console.log('✅ Backend server started successfully');
  });
});
