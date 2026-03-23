// Create Password Reset OTP Table
// Run this script to create the password_reset_otps table
import 'dotenv/config';
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pool = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1qazxcvb',
  database: process.env.DB_NAME || 'healthsync',
  waitForConnections: true,
  connectionLimit: 10,
});

try {
  console.log('Creating password_reset_otps table...\n');

  // Read the SQL schema file
  const schemaPath = path.join(__dirname, 'password-reset-otp-schema.sql');
  const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

  // Execute the SQL
  const statements = schemaSQL.split(';').filter(stmt => stmt.trim().length > 0);
  
  for (const statement of statements) {
    if (statement.trim()) {
      await pool.query(statement);
    }
  }

  console.log('✅ password_reset_otps table created successfully!\n');
  
  // Verify the table was created
  const [tables] = await pool.query(
    "SHOW TABLES LIKE 'password_reset_otps'"
  );
  
  if (tables.length > 0) {
    console.log('✅ Table verification: password_reset_otps exists\n');
    
    // Show table structure
    const [columns] = await pool.query('DESCRIBE password_reset_otps');
    console.log('Table structure:');
    console.table(columns);
  } else {
    console.log('⚠️  Warning: Table might not have been created. Please check manually.');
  }

  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Error creating table:', error.message);
  
  if (error.code === 'ER_TABLE_EXISTS_ERROR') {
    console.log('\n💡 The table already exists. This is okay!');
    console.log('   If you want to recreate it, drop it first:');
    console.log('   DROP TABLE IF EXISTS password_reset_otps;');
  } else if (error.code === 'ER_NO_SUCH_TABLE') {
    console.log('\n💡 Make sure the healthsync database exists first.');
  } else {
    console.error('\nFull error:', error);
  }
  
  await pool.end();
  process.exit(1);
}







