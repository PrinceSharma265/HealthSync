// Quick test to verify .env is loading
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env explicitly
const result = config({ path: join(__dirname, '.env') });

if (result.error) {
  console.error('Error loading .env:', result.error);
} else {
  console.log('✅ .env file loaded successfully\n');
}

console.log('Environment Variables:');
console.log('SMTP_USER:', process.env.SMTP_USER || '❌ NOT SET');
console.log('SMTP_PASS:', process.env.SMTP_PASS ? '✅ SET (' + process.env.SMTP_PASS.length + ' chars)' : '❌ NOT SET');
console.log('SMTP_HOST:', process.env.SMTP_HOST || 'smtp.gmail.com (default)');
console.log('EMAIL_FROM:', process.env.EMAIL_FROM || '❌ NOT SET');

if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  console.log('\n✅ All email variables are set!');
  console.log('Your server should be able to send emails now.');
  console.log('\nNext step: Restart your server and try signing up!');
} else {
  console.log('\n❌ Email variables are missing.');
  console.log('Please check your .env file.');
}







