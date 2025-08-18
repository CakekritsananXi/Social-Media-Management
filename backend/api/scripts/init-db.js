
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/social_media_db',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('Connecting to database...');
    
    // Read and execute schema
    const schemaPath = path.join(__dirname, '../config/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('Creating database schema...');
    await pool.query(schema);
    
    console.log('Database schema created successfully!');
    
    // Insert sample data if needed
    await insertSampleData(pool);
    
    console.log('Database initialization completed!');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

async function insertSampleData(pool) {
  try {
    // Check if we already have data
    const userCheck = await pool.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count) > 0) {
      console.log('Sample data already exists, skipping...');
      return;
    }

    console.log('Inserting sample data...');
    
    // Create a sample user (password: 'password123')
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const userResult = await pool.query(`
      INSERT INTO users (email, password_hash, name, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
      RETURNING id
    `, ['demo@example.com', hashedPassword, 'Demo User']);
    
    const userId = userResult.rows[0].id;
    
    // Create a team
    const teamResult = await pool.query(`
      INSERT INTO teams (name, description, created_at, updated_at)
      VALUES ($1, $2, NOW(), NOW())
      RETURNING id
    `, ['Demo Team', 'A sample team for demonstration']);
    
    const teamId = teamResult.rows[0].id;
    
    // Add user to team
    await pool.query(`
      INSERT INTO team_members (user_id, team_id, role, status, joined_at)
      VALUES ($1, $2, 'admin', 'active', NOW())
    `, [userId, teamId]);
    
    // Create content pillars
    const pillars = [
      { name: 'Education', description: 'Educational content', color: '#3B82F6', target: 40 },
      { name: 'Entertainment', description: 'Fun and engaging content', color: '#10B981', target: 30 },
      { name: 'Promotion', description: 'Product and service promotion', color: '#F59E0B', target: 20 },
      { name: 'Community', description: 'Community engagement', color: '#EF4444', target: 10 }
    ];
    
    for (const pillar of pillars) {
      await pool.query(`
        INSERT INTO content_pillars (name, description, color, target_percentage, user_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      `, [pillar.name, pillar.description, pillar.color, pillar.target, userId]);
    }
    
    // Create sample content
    const sampleContent = [
      {
        title: 'Welcome to Our Platform!',
        body: 'We are excited to announce the launch of our new social media management platform.',
        content_type: 'post',
        platform: 'facebook',
        status: 'published',
        published_date: new Date(Date.now() - 86400000) // Yesterday
      },
      {
        title: 'Tips for Better Social Media Engagement',
        body: 'Here are 5 tips to improve your social media engagement rates...',
        content_type: 'article',
        platform: 'linkedin',
        status: 'scheduled',
        scheduled_date: new Date(Date.now() + 86400000) // Tomorrow
      }
    ];
    
    for (const content of sampleContent) {
      const contentResult = await pool.query(`
        INSERT INTO content (title, body, content_type, platform, status, scheduled_date, published_date, user_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING id
      `, [
        content.title, 
        content.body, 
        content.content_type, 
        content.platform, 
        content.status,
        content.scheduled_date || null,
        content.published_date || null,
        userId
      ]);
      
      // Add sample analytics for published content
      if (content.status === 'published') {
        const metrics = [
          { type: 'views', value: 1250 },
          { type: 'likes', value: 89 },
          { type: 'shares', value: 23 },
          { type: 'comments', value: 12 }
        ];
        
        for (const metric of metrics) {
          await pool.query(`
            INSERT INTO analytics (content_id, platform, metric_type, metric_value, date_recorded, created_at)
            VALUES ($1, $2, $3, $4, $5, NOW())
          `, [contentResult.rows[0].id, content.platform, metric.type, metric.value, content.published_date]);
        }
      }
    }
    
    console.log('Sample data inserted successfully!');
  } catch (error) {
    console.error('Error inserting sample data:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };
