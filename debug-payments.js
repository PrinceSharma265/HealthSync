// Debug script to check payments in database
async function debugPayments() {
    console.log('🔍 Debugging Payment System...\n');
    
    try {
        // Test 1: Check if server is running
        console.log('1. Testing server connectivity...');
        const healthResponse = await fetch('http://localhost:3001/api/health');
        if (healthResponse.ok) {
            console.log('✅ Server is running');
        } else {
            throw new Error('Server not responding');
        }
        
        // Test 2: Check payments for a specific patient (assuming patient ID 1)
        console.log('\n2. Checking payments for patient ID 1...');
        const paymentsResponse = await fetch('http://localhost:3001/api/payments/patient/1');
        if (paymentsResponse.ok) {
            const payments = await paymentsResponse.json();
            console.log('📊 Payments found:', payments.length);
            if (payments.length > 0) {
                console.log('Payment details:');
                payments.forEach((payment, index) => {
                    console.log(`  ${index + 1}. Amount: ₹${payment.amount}, Status: ${payment.payment_status}, Method: ${payment.payment_method}`);
                });
            } else {
                console.log('❌ No payments found for patient ID 1');
            }
        } else {
            console.log('❌ Failed to fetch payments:', paymentsResponse.status);
        }
        
        // Test 3: Check all appointments
        console.log('\n3. Checking all appointments...');
        const appointmentsResponse = await fetch('http://localhost:3001/api/appointments?userId=1');
        if (appointmentsResponse.ok) {
            const appointments = await appointmentsResponse.json();
            console.log('📅 Appointments found:', appointments.length);
            if (appointments.length > 0) {
                console.log('Appointment details:');
                appointments.forEach((apt, index) => {
                    console.log(`  ${index + 1}. Doctor: ${apt.doctor}, Date: ${apt.date}, Time: ${apt.time}`);
                });
            }
        }
        
        // Test 4: Check doctor payment settings
        console.log('\n4. Checking doctor payment settings...');
        const settingsResponse = await fetch('http://localhost:3001/api/doctor/4/payment-settings');
        if (settingsResponse.ok) {
            const settings = await settingsResponse.json();
            console.log('⚙️ Payment settings:', settings);
        } else {
            console.log('❌ Failed to fetch payment settings:', settingsResponse.status);
        }
        
        console.log('\n🎯 Debug Complete!');
        console.log('\n💡 If no payments are found:');
        console.log('1. Make sure you have created an appointment');
        console.log('2. Check if the doctor has payment settings configured');
        console.log('3. Verify the consultation fee is greater than 0');
        console.log('4. Check server logs for any errors');
        
    } catch (error) {
        console.error('❌ Debug failed:', error.message);
    }
}

// Run the debug
debugPayments();
