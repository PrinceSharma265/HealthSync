// Add 'unpaid' status to payment_status enum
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
  console.log('Updating payment_status enum to include "unpaid"...');
  
  // Check current enum values
  const [columns] = await pool.query(`
    SELECT COLUMN_TYPE 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'healthsync' 
    AND TABLE_NAME = 'payments' 
    AND COLUMN_NAME = 'payment_status'
  `);
  
  if (columns.length > 0) {
    const columnType = columns[0].COLUMN_TYPE;
    console.log('Current payment_status type:', columnType);
    
    // Check if 'unpaid' already exists
    if (columnType.includes("'unpaid'")) {
      console.log('✅ "unpaid" status already exists in payment_status enum');
      await pool.end();
      process.exit(0);
    }
    
    // Modify enum to include 'unpaid'
    await pool.query(`
      ALTER TABLE payments 
      MODIFY COLUMN payment_status ENUM('pending', 'unpaid', 'completed', 'failed', 'refunded') DEFAULT 'pending'
    `);
    
    console.log('✅ payment_status enum updated successfully!');
  } else {
    console.log('⚠️ Could not find payment_status column');
  }
  
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Error updating payment_status:', error.message);
  if (error.code === 'ER_DUP_FIELDNAME' || error.message.includes('already exists')) {
    console.log('ℹ️ Status already exists, that\'s okay!');
    await pool.end();
    process.exit(0);
  } else {
    await pool.end();
    process.exit(1);
  }
}

