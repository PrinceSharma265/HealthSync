// Test script to verify payment settings
async function testPaymentSettings() {
    try {
        console.log('Testing payment settings API...');
        
        // Test GET payment settings
        const response = await fetch('http://localhost:3001/api/doctor/4/payment-settings');
        console.log('Response status:', response.status);
        
        if (response.ok) {
            const settings = await response.json();
            console.log('Payment settings:', settings);
            console.log('Consultation fee:', settings.consultation_fee);
            console.log('Is active:', settings.is_active);
            console.log('Payment methods:', settings.payment_methods);
        } else {
            console.log('Error response:', await response.text());
        }
    } catch (error) {
        console.error('Error testing payment settings:', error);
    }
}

// Run the test
testPaymentSettings();
