const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Database configuration - use a simpler connection for Replit
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'social_media_dashboard',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  ssl: false
});

async function initializeDatabase() {
  try {
    console.log('🔄 Initializing database...');

    // Test connection first
    await pool.query('SELECT NOW()');
    console.log('✅ Database connection successful');

    // Read and execute schema
    const schemaPath = path.join(__dirname, '../config/schema.sql');

    if (!fs.existsSync(schemaPath)) {
      console.log('⚠️ Schema file not found, creating basic schema...');
      await createBasicSchema();
    } else {
      const schema = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schema);
      console.log('✅ Database schema created successfully');
    }

    // Insert sample data
    await insertSampleData();
    console.log('✅ Sample data inserted successfully');

    console.log('🎉 Database initialization complete!');
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    console.log('⚠️ Continuing without database initialization...');
  } finally {
    try {
      await pool.end();
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}

async function createBasicSchema() {
  const basicSchema = `
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(255) PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      name VARCHAR(255) NOT NULL,
      avatar_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS content (
      id VARCHAR(255) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      content_text TEXT,
      platform VARCHAR(50),
      status VARCHAR(50) DEFAULT 'draft',
      scheduled_date TIMESTAMP,
      created_by VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS analytics (
      id VARCHAR(255) PRIMARY KEY,
      content_id VARCHAR(255),
      platform VARCHAR(50),
      metric_type VARCHAR(50),
      value INTEGER,
      date DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  await pool.query(basicSchema);
}

async function insertSampleData() {
  try {
    // Sample users
    await pool.query(`
      INSERT INTO users (id, email, name, avatar_url) VALUES 
      ('user_1', 'sarah@company.com', 'Sarah Johnson', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah')
      ON CONFLICT (id) DO NOTHING;
    `);

    // Sample content
    await pool.query(`
      INSERT INTO content (id, title, content_text, platform, status, scheduled_date, created_by) VALUES 
      ('content_1', 'AI Trends in 2024', 'Exploring the latest trends in artificial intelligence...', 'linkedin', 'scheduled', NOW() + INTERVAL '1 day', 'user_1'),
      ('content_2', 'Remote Work Best Practices', 'Key strategies for effective remote collaboration...', 'twitter', 'draft', NULL, 'user_1')
      ON CONFLICT (id) DO NOTHING;
    `);

    // Sample analytics
    await pool.query(`
      INSERT INTO analytics (id, content_id, platform, metric_type, value, date) VALUES 
      ('analytics_1', 'content_1', 'linkedin', 'impressions', 1250, CURRENT_DATE),
      ('analytics_2', 'content_1', 'linkedin', 'engagements', 89, CURRENT_DATE)
      ON CONFLICT (id) DO NOTHING;
    `);
  } catch (error) {
    console.log('⚠️ Sample data insertion failed, continuing...');
  }
}

if (require.main === module) {
  initializeDatabase();
}