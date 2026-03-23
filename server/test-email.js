// Test email configuration
// Run this file to test if email service is configured correctly
// Usage: node test-email.js

import 'dotenv/config';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Explicitly load .env file
config({ path: join(__dirname, '.env') });

import { verifyEmailConfig, sendOTPEmail } from './emailService.js';

async function testEmailConfig() {
  console.log('Testing email configuration...\n');
  
  // Check environment variables
  console.log('Environment Variables:');
  console.log('SMTP_HOST:', process.env.SMTP_HOST || 'smtp.gmail.com (default)');
  console.log('SMTP_PORT:', process.env.SMTP_PORT || '587 (default)');
  console.log('SMTP_USER:', process.env.SMTP_USER || process.env.EMAIL_USER || 'NOT SET');
  console.log('SMTP_PASS:', process.env.SMTP_PASS || process.env.EMAIL_PASSWORD ? '***SET***' : 'NOT SET');
  console.log('EMAIL_FROM:', process.env.EMAIL_FROM || process.env.SMTP_USER || 'NOT SET');
  console.log('');

  // Verify configuration
  console.log('Verifying email configuration...');
  const isValid = await verifyEmailConfig();
  
  if (isValid) {
    console.log('✅ Email configuration is valid!\n');
    
    // Test sending email (optional - uncomment to test)
    // const testEmail = process.env.TEST_EMAIL || 'your-email@example.com';
    // console.log(`Sending test OTP to ${testEmail}...`);
    // try {
    //   const result = await sendOTPEmail(testEmail, '123456');
    //   console.log('✅ Test email sent successfully!');
    //   console.log('Message ID:', result.messageId);
    // } catch (error) {
    //   console.error('❌ Failed to send test email:', error.message);
    // }
  } else {
    console.log('❌ Email configuration is invalid!\n');
    console.log('Please check:');
    console.log('1. SMTP_USER and SMTP_PASS are set in .env file');
    console.log('2. For Gmail: Use App Password (not regular password)');
    console.log('3. SMTP_HOST and SMTP_PORT are correct');
    console.log('4. Network connection is available');
    console.log('\nSee OTP_SETUP_GUIDE.md for detailed setup instructions.');
  }
}

testEmailConfig().catch(console.error);

