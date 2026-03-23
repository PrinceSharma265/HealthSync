// Fix .env file encoding
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = join(__dirname, '.env');

try {
  // Read file as UTF-16 (Unicode)
  const content = readFileSync(envPath, 'utf16le');
  
  // Write as UTF-8
  writeFileSync(envPath, content, 'utf8');
  
  console.log('✅ .env file converted to UTF-8');
  console.log('\nFile content:');
  console.log(content);
  
  // Test if it works
  import('dotenv/config').then(() => {
    console.log('\n✅ Testing variables:');
    console.log('SMTP_USER:', process.env.SMTP_USER || 'NOT SET');
    console.log('SMTP_PASS:', process.env.SMTP_PASS ? 'SET (' + process.env.SMTP_PASS.length + ' chars)' : 'NOT SET');
  });
} catch (error) {
  console.error('Error:', error.message);
}







