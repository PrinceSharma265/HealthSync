// Reset password for doctor account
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

// Get password from command line argument or use default
const newPassword = process.argv[2] || 'password123';

try {
  console.log('Resetting password for Prince Sharma (p@g.com)...\n');
  
  // Hash the new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  console.log('Password hashed successfully');
  
  // Update password in database
  const [result] = await pool.query(
    'UPDATE users SET password_hash = ? WHERE email = ? AND role = ?',
    [hashedPassword, 'p@g.com', 'doctor']
  );
  
  if (result.affectedRows === 0) {
    console.log('❌ No user found with email p@g.com and role doctor');
    await pool.end();
    process.exit(1);
  }
  
  console.log('✅ Password reset successfully!');
  console.log('\n📧 Updated Login Credentials:');
  console.log('─'.repeat(50));
  console.log(`Email: p@g.com`);
  console.log(`Password: ${newPassword}`);
  console.log(`Profile Type: doctor`);
  console.log('─'.repeat(50));
  console.log('\n💡 You can now login with these credentials.');
  console.log('   You can change the password later from account settings.');
  
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Error resetting password:', error.message);
  await pool.end();
  process.exit(1);
}







