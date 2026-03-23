// Create Admin Account Script
import 'dotenv/config';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import readline from 'readline';

const pool = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1qazxcvb',
  database: process.env.DB_NAME || 'healthsync',
  waitForConnections: true,
  connectionLimit: 10,
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function createAdmin() {
  try {
    console.log('\n=== HealthSync Admin Account Creator ===\n');

    // Get admin details
    const email = await question('Enter admin email: ');
    if (!email || !email.includes('@')) {
      console.log('❌ Invalid email address');
      process.exit(1);
    }

    // Check if email already exists
    const [existing] = await pool.query('SELECT id, role FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      if (existing[0].role === 'admin') {
        console.log('✅ This email is already an admin account!');
        process.exit(0);
      } else {
        const update = await question(`\nThis email exists as a ${existing[0].role}. Make it admin? (y/n): `);
        if (update.toLowerCase() === 'y') {
          await pool.query('UPDATE users SET role = ? WHERE id = ?', ['admin', existing[0].id]);
          console.log('✅ User promoted to admin successfully!');
          process.exit(0);
        } else {
          console.log('❌ Cancelled');
          process.exit(0);
        }
      }
    }

    const password = await question('Enter admin password: ');
    if (!password || password.length < 6) {
      console.log('❌ Password must be at least 6 characters');
      process.exit(1);
    }

    const firstName = await question('Enter first name (optional, press Enter to skip): ') || 'Admin';
    const lastName = await question('Enter last name (optional, press Enter to skip): ') || 'User';

    console.log('\n⏳ Creating admin account...');

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert admin user
    const [result] = await pool.query(
      'INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)',
      [email, passwordHash, firstName, lastName, 'admin']
    );

    console.log('\n✅ Admin account created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Email:', email);
    console.log('   Password:', '*'.repeat(password.length));
    console.log('   Role: admin');
    console.log('\n💡 You can now login at: http://localhost:3000/login.html');
    console.log('   Select "Admin" option and use the credentials above.\n');

  } catch (error) {
    console.error('\n❌ Error creating admin account:', error.message);
    process.exit(1);
  } finally {
    rl.close();
    await pool.end();
  }
}

createAdmin();






