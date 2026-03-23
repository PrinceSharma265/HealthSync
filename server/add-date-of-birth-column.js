// Add date_of_birth column to users table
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
  const [columns] = await pool.query("SHOW COLUMNS FROM users LIKE 'date_of_birth'");
  
  if (columns.length > 0) {
    console.log('✅ Column date_of_birth already exists!');
    await pool.end();
    process.exit(0);
  }
  
  console.log('Adding date_of_birth column to users table...');
  const addColumnSQL = `
    ALTER TABLE \`users\` 
    ADD COLUMN \`date_of_birth\` DATE NULL AFTER \`age\`;
  `;
  
  await pool.query(addColumnSQL);
  console.log('✅ Column added successfully!');
  
  // Verify column exists
  const [verifyColumns] = await pool.query("SHOW COLUMNS FROM users LIKE 'date_of_birth'");
  if (verifyColumns.length > 0) {
    console.log('✅ Column verified - date_of_birth exists');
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

