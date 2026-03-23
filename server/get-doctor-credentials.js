// Get doctor credentials by name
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
  console.log('Searching for doctor: Prince Sharma...\n');
  
  // Search for doctor by name (case insensitive)
  const [doctors] = await pool.query(`
    SELECT 
      d.id as doctor_id,
      d.user_id,
      d.name,
      d.phone,
      d.address,
      d.specialization,
      d.qualifications,
      d.education,
      u.id as user_id,
      u.email,
      u.first_name,
      u.last_name,
      u.role,
      u.password_hash
    FROM doctors d
    INNER JOIN users u ON d.user_id = u.id
    WHERE LOWER(d.name) LIKE '%prince%' AND LOWER(d.name) LIKE '%sharma%'
       OR LOWER(u.first_name) LIKE '%prince%' AND LOWER(u.last_name) LIKE '%sharma%'
  `);
  
  if (doctors.length === 0) {
    console.log('❌ No doctor found with name containing "Prince Sharma"');
    console.log('\nSearching for all doctors...\n');
    
    // List all doctors
    const [allDoctors] = await pool.query(`
      SELECT 
        d.id as doctor_id,
        d.user_id,
        d.name,
        u.email,
        u.first_name,
        u.last_name
      FROM doctors d
      INNER JOIN users u ON d.user_id = u.id
      ORDER BY d.name
    `);
    
    if (allDoctors.length > 0) {
      console.log('Available doctors:');
      allDoctors.forEach((doc, index) => {
        console.log(`${index + 1}. ${doc.name} (ID: ${doc.doctor_id}, User ID: ${doc.user_id}, Email: ${doc.email})`);
      });
    } else {
      console.log('No doctors found in database');
    }
  } else {
    console.log(`✅ Found ${doctors.length} doctor(s):\n`);
    
    doctors.forEach((doctor, index) => {
      console.log(`Doctor ${index + 1}:`);
      console.log('─'.repeat(50));
      console.log(`Doctor ID: ${doctor.doctor_id}`);
      console.log(`User ID: ${doctor.user_id}`);
      console.log(`Name: ${doctor.name}`);
      console.log(`Email: ${doctor.email}`);
      console.log(`First Name: ${doctor.first_name}`);
      console.log(`Last Name: ${doctor.last_name}`);
      console.log(`Phone: ${doctor.phone || 'Not set'}`);
      console.log(`Specialization: ${doctor.specialization || 'Not set'}`);
      console.log(`Address: ${doctor.address || 'Not set'}`);
      console.log(`Role: ${doctor.role}`);
      console.log(`Password Hash: ${doctor.password_hash ? 'Set (encrypted)' : 'Not set'}`);
      console.log('─'.repeat(50));
      console.log('\n📧 Login Credentials:');
      console.log(`   Email: ${doctor.email}`);
      console.log(`   Password: [Check OTP signup system - password is the OTP hash]`);
      console.log(`   Profile Type: doctor`);
      console.log('\n');
    });
  }
  
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Error querying database:', error.message);
  await pool.end();
  process.exit(1);
}







