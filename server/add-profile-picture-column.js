// Add profile_picture column to users table
import 'dotenv/config';
import mysql from 'mysql2/promise';

const pool = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1qazxcvb',
  database: process.env.DB_NAME || 'healthsync',
  waitForConnections: true,
  connectionLimit: 10,
});

try {
  // Check if column already exists
  const [columns] = await pool.query("SHOW COLUMNS FROM users LIKE 'profile_picture'");
  
  if (columns.length > 0) {
    console.log('✅ Column profile_picture already exists!');
    await pool.end();
    process.exit(0);
  }
  
  console.log('Adding profile_picture column to users table...');
  const addColumnSQL = `
    ALTER TABLE \`users\` 
    ADD COLUMN \`profile_picture\` VARCHAR(500) NULL AFTER \`date_of_birth\`;
  `;
  
  await pool.query(addColumnSQL);
  console.log('✅ Column added successfully!');
  
  // Verify column exists
  const [verifyColumns] = await pool.query("SHOW COLUMNS FROM users LIKE 'profile_picture'");
  if (verifyColumns.length > 0) {
    console.log('✅ Column verified - profile_picture exists');
  } else {
    console.log('⚠️ Column might not exist. Please check manually.');
  }
  
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Error adding column:', error.message);
  if (error.code === 'ER_DUP_FIELDNAME') {
    console.log('ℹ️ Column already exists, that\'s okay!');
    await pool.end();
    process.exit(0);
  } else {
    await pool.end();
    process.exit(1);
  }
}

