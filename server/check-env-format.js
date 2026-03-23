// Check .env file format
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

try {
  const envContent = readFileSync(join(__dirname, '.env'), 'utf8');
  console.log('=== .env File Content ===\n');
  
  const lines = envContent.split('\n');
  lines.forEach((line, index) => {
    if (line.trim() && !line.trim().startsWith('#')) {
      console.log(`Line ${index + 1}:`, JSON.stringify(line));
      
      // Check for SMTP variables
      if (line.includes('SMTP_USER') || line.includes('SMTP_PASS')) {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
          const key = match[1].trim();
          const value = match[2].trim();
          console.log(`  Key: "${key}"`);
          console.log(`  Value: "${value}"`);
          console.log(`  Value length: ${value.length}`);
          console.log(`  Has quotes: ${value.startsWith('"') && value.endsWith('"')}`);
        }
      }
    }
  });
} catch (error) {
  console.error('Error reading .env:', error);
}







