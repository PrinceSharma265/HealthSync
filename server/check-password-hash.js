// Check password hash information
import 'dotenv/config';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const pool = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1qazxcvb',
  database: process.env.DB_NAME || 'healthsync',
  waitForConnections: true,
  connectionLimit: 10,
});

try {
  console.log('Checking password for Prince Sharma (p@g.com)...\n');
  
  // Get user with email
  const [users] = await pool.query(`
    SELECT id, email, first_name, last_name, password_hash, role
    FROM users
    WHERE email = 'p@g.com' AND role = 'doctor'
  `);
  
  if (users.length === 0) {
    console.log('❌ User not found');
    await pool.end();
    process.exit(1);
  }
  
  const user = users[0];
  console.log('User found:');
  console.log(`Email: ${user.email}`);
  console.log(`Name: ${user.first_name} ${user.last_name}`);
  console.log(`Password Hash: ${user.password_hash}`);
  console.log(`Hash Length: ${user.password_hash.length} characters`);
  console.log('\n⚠️  IMPORTANT: Passwords are stored as bcrypt hashes.');
  console.log('   This is a one-way encryption - the original password cannot be retrieved.');
  console.log('   The hash cannot be reversed to get the original password.');
  console.log('\n💡 Options:');
  console.log('   1. Reset the password to a new one');
  console.log('   2. Try common passwords if you remember any');
  console.log('   3. Since this uses OTP signup, the password is the OTP hash from signup');
  console.log('      The original OTP is not stored anywhere.');
  
  // Try to see if we can identify the hash type
  if (user.password_hash.startsWith('$2')) {
    console.log('\n✅ Password is using bcrypt encryption (secure)');
  }
  
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Error:', error.message);
  await pool.end();
  process.exit(1);
}







