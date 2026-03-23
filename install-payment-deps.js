const { execSync } = require('child_process');
const path = require('path');

console.log('Installing payment system dependencies...');

try {
    // Change to server directory
    const serverDir = path.join(__dirname, 'server');
    process.chdir(serverDir);
    
    // Install new dependencies
    console.log('Installing qrcode and razorpay packages...');
    execSync('npm install qrcode razorpay', { stdio: 'inherit' });
    
    console.log('✅ Payment system dependencies installed successfully!');
    console.log('\nNext steps:');
    console.log('1. Set up your Razorpay account at https://razorpay.com');
    console.log('2. Get your API keys from Razorpay dashboard');
    console.log('3. Create a .env file in the server directory with:');
    console.log('   RAZORPAY_KEY_ID=your_key_id');
    console.log('   RAZORPAY_KEY_SECRET=your_key_secret');
    console.log('4. Restart your server');
    console.log('\nPayment features now available:');
    console.log('- Automatic QR code generation for UPI payments');
    console.log('- Razorpay integration for card payments');
    console.log('- Payment dashboard for tracking transactions');
    console.log('- Real-time payment verification');
    
} catch (error) {
    console.error('❌ Error installing dependencies:', error.message);
    process.exit(1);
}
