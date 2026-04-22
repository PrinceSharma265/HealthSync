import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from parent directory
app.use(express.static(path.join(__dirname, '..')));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Frontend server listening on port ${PORT}`);
  console.log('Access the app at: http://localhost:3000');
});