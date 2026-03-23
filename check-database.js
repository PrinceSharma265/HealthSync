// Script to check database structure and data
const mysql = require('mysql2/promise');

async function checkDatabase() {
  const pool = await mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '1qazxcvb',
    database: 'healthsync',
    waitForConnections: true,
    connectionLimit: 10,
  });
  
  console.log('🔍 Checking Database Structure...\n');
  
  try {
    // Check doctors table
    console.log('1. Doctors table:');
    const [doctors] = await pool.query('SELECT id, user_id, name FROM doctors');
    console.log('   Found', doctors.length, 'doctors');
    doctors.forEach(doctor => {
      console.log(`   - ID: ${doctor.id}, User ID: ${doctor.user_id}, Name: ${doctor.name}`);
    });
    
    // Check payment settings
    console.log('\n2. Payment settings:');
    const [settings] = await pool.query('SELECT * FROM doctor_payment_settings');
    console.log('   Found', settings.length, 'payment settings');
    settings.forEach(setting => {
      console.log(`   - Doctor ID: ${setting.doctor_id}, Fee: ${setting.consultation_fee}, Active: ${setting.is_active}`);
    });
    
    // Check appointments
    console.log('\n3. Appointments:');
    const [appointments] = await pool.query('SELECT id, user_id, doctor_user_id, doctor, date, time FROM appointments ORDER BY id DESC LIMIT 5');
    console.log('   Found', appointments.length, 'appointments (latest 5)');
    appointments.forEach(apt => {
      console.log(`   - ID: ${apt.id}, Patient: ${apt.user_id}, Doctor User ID: ${apt.doctor_user_id}, Doctor: ${apt.doctor}`);
    });
    
    // Check payments
    console.log('\n4. Payments:');
    const [payments] = await pool.query('SELECT * FROM payments');
    console.log('   Found', payments.length, 'payments');
    payments.forEach(payment => {
      console.log(`   - ID: ${payment.id}, Patient: ${payment.patient_id}, Doctor: ${payment.doctor_id}, Amount: ${payment.amount}`);
    });
    
    console.log('\n🎯 Analysis:');
    console.log('- Check if doctor_user_id in appointments matches doctor_id in payment settings');
    console.log('- Verify the payment creation logic is working');
    
  } catch (error) {
    console.error('❌ Error checking database:', error);
  } finally {
    await pool.end();
  }
}

checkDatabase();
