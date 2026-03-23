// Create signup_otps table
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

const createTableSQL = `
CREATE TABLE IF NOT EXISTS \`signup_otps\` (
  \`id\` INT NOT NULL AUTO_INCREMENT,
  \`email\` VARCHAR(255) NOT NULL,
  \`otp_hash\` VARCHAR(255) NOT NULL,
  \`user_data\` JSON NOT NULL,
  \`expires_at\` TIMESTAMP NOT NULL,
  \`attempts\` INT DEFAULT 0,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`idx_email\` (\`email\`),
  KEY \`idx_expires\` (\`expires_at\`),
  KEY \`idx_email_expires\` (\`email\`, \`expires_at\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

try {
  console.log('Creating signup_otps table...');
  await pool.query(createTableSQL);
  console.log('✅ Table created successfully!');
  
  // Verify table exists
  const [tables] = await pool.query("SHOW TABLES LIKE 'signup_otps'");
  if (tables.length > 0) {
    console.log('✅ Table verified - signup_otps exists');
  } else {
    console.log('❌ Table not found after creation');
  }
  
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Error creating table:', error.message);
  await pool.end();
  process.exit(1);
}







