// Test to check server logs and debug payment creation
async function testServerLogs() {
    console.log('🔍 Testing Server Logs...\n');
    
    try {
        // Test 1: Check if server is running
        console.log('1. Testing server connectivity...');
        const healthResponse = await fetch('http://localhost:3001/api/health');
        if (healthResponse.ok) {
            console.log('✅ Server is running');
        } else {
            throw new Error('Server not responding');
        }
        
        // Test 2: Check doctor payment settings directly
        console.log('\n2. Checking doctor payment settings...');
        const settingsResponse = await fetch('http://localhost:3001/api/doctor/4/payment-settings');
        if (settingsResponse.ok) {
            const settings = await settingsResponse.json();
            console.log('Payment settings:', settings);
        } else {
            console.log('❌ Failed to fetch payment settings');
        }
        
        // Test 3: Create a simple appointment and check server response
        console.log('\n3. Creating appointment with detailed logging...');
        const appointmentData = {
            patientId: 1,
            doctorId: 4,
            date: '2024-01-27',
            time: '16:00:00',
            reason: 'Debug test',
            appointmentType: 'in_person'
        };
        
        console.log('Sending appointment data:', appointmentData);
        
        const appointmentResponse = await fetch('http://localhost:3001/api/appointments/book', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(appointmentData)
        });
        
        if (appointmentResponse.ok) {
            const result = await appointmentResponse.json();
            console.log('✅ Appointment created:', result);
        } else {
            const error = await appointmentResponse.json();
            console.log('❌ Appointment failed:', error);
        }
        
        // Test 4: Check payments again
        console.log('\n4. Checking payments after appointment...');
        const paymentsResponse = await fetch('http://localhost:3001/api/payments/patient/1');
        if (paymentsResponse.ok) {
            const payments = await paymentsResponse.json();
            console.log('Payments found:', payments.length);
            if (payments.length > 0) {
                console.log('Payment details:', payments);
            }
        }
        
        console.log('\n🎯 Test Complete!');
        console.log('\n💡 Check the server console for payment creation logs');
        console.log('   Look for messages like "Checking payment settings for doctor DB ID"');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testServerLogs();
