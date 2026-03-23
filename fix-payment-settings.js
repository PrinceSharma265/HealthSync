// Script to fix payment settings in database
const mysql = require('mysql2/promise');

async function fixPaymentSettings() {
  const pool = await mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '1qazxcvb',
    database: 'healthsync',
    waitForConnections: true,
    connectionLimit: 10,
  });
  console.log('🔧 Fixing Payment Settings...\n');
  
  try {
    // Get all payment settings
    const [settings] = await pool.query('SELECT * FROM doctor_payment_settings');
    console.log('Found', settings.length, 'payment settings records');
    
    for (const setting of settings) {
      console.log(`\nProcessing doctor ID: ${setting.doctor_id}`);
      console.log('Current settings:', {
        consultation_fee: setting.consultation_fee,
        is_active: setting.is_active,
        payment_methods: setting.payment_methods
      });
      
      // Fix payment methods if it's malformed
      let paymentMethods = setting.payment_methods;
      if (typeof paymentMethods === 'string') {
        try {
          paymentMethods = JSON.parse(paymentMethods);
        } catch (e) {
          console.log('  ⚠️  Invalid payment methods, setting to default');
          paymentMethods = ['qr_code'];
        }
      }
      
      // Ensure it's an array
      if (!Array.isArray(paymentMethods)) {
        paymentMethods = ['qr_code'];
      }
      
      // Set is_active to true if consultation fee > 0
      const isActive = setting.consultation_fee > 0 ? 1 : 0;
      
      // Update the record
      await pool.query(
        'UPDATE doctor_payment_settings SET payment_methods = ?, is_active = ? WHERE id = ?',
        [JSON.stringify(paymentMethods), isActive, setting.id]
      );
      
      console.log('  ✅ Updated to:', {
        payment_methods: paymentMethods,
        is_active: isActive
      });
    }
    
    console.log('\n🎉 Payment settings fixed successfully!');
    console.log('\n📋 Summary:');
    console.log('- Fixed payment methods arrays');
    console.log('- Set is_active based on consultation fee');
    console.log('- All settings should now work properly');
    
  } catch (error) {
    console.error('❌ Error fixing payment settings:', error);
  } finally {
    await pool.end();
  }
}

// Run the fix
fixPaymentSettings();
