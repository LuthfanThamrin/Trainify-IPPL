// scripts/syncDatabase.js
require('dotenv').config();
const { sequelize, testConnection } = require('../config/Database');
const { User, AnalysisHistory } = require('../models');

async function syncDatabase() {
  try {
    console.log('🔄 Testing database connection...');
    
    const connected = await testConnection();
    if (!connected) {
      console.error('❌ Cannot connect to database. Check your DATABASE_URL in .env');
      process.exit(1);
    }
    
    console.log('🔄 Syncing database models...');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    // alter: true → Update tables if schema changed
    // force: true → Drop & recreate (DANGER - data will be lost!)
    
    console.log('✅ Database synced successfully!');
    console.log('\nTables created:');
    console.log('  ✓ users');
    console.log('  ✓ analysis_history');
    console.log('\nDatabase is ready to use! 🚀');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database sync error:', error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

syncDatabase();