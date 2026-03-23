// Recreate .env file with correct UTF-8 encoding
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = join(__dirname, '.env');

// Recreate .env file with known values
const envContent = `DB_HOST=localhost
DB_USER=root
DB_PASSWORD=1qazxcvb
DB_NAME=healthsync
PORT=3001
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=healthsync0001@gmail.com
SMTP_PASS=xdewklpztvfhquyj
EMAIL_FROM=healthsync0001@gmail.com
`;

// Write as UTF-8
writeFileSync(envPath, envContent, 'utf8');

console.log('✅ .env file recreated with UTF-8 encoding');
console.log('\nTesting if variables are readable...\n');

// Test
import('dotenv/config').then(() => {
  console.log('SMTP_USER:', process.env.SMTP_USER || 'NOT SET');
  console.log('SMTP_PASS:', process.env.SMTP_PASS ? '✅ SET (' + process.env.SMTP_PASS.length + ' chars)' : '❌ NOT SET');
  console.log('SMTP_HOST:', process.env.SMTP_HOST || 'NOT SET');
  console.log('EMAIL_FROM:', process.env.EMAIL_FROM || 'NOT SET');
  
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    console.log('\n✅ SUCCESS! Variables are now readable!');
  } else {
    console.log('\n❌ Still not working. Please check manually.');
  }
});







