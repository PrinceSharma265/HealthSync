import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pool = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1qazxcvb',
  database: process.env.DB_NAME || 'healthsync',
  waitForConnections: true,
  connectionLimit: 10,
});

console.log('Creating payment tables...');

try {
  // Create doctor_payment_settings table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS doctor_payment_settings (
      id INT NOT NULL AUTO_INCREMENT,
      doctor_id INT NOT NULL,
      consultation_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      qr_code_image VARCHAR(500) NULL,
      payment_methods JSON NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY unique_doctor (doctor_id),
      CONSTRAINT fk_payment_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);
  console.log('✓ Created doctor_payment_settings table');

  // Create payments table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT NOT NULL AUTO_INCREMENT,
      appointment_id INT NOT NULL,
      patient_id INT NOT NULL,
      doctor_id INT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      currency VARCHAR(3) DEFAULT 'INR',
      payment_method ENUM('qr_code', 'card', 'bank_transfer', 'cash') NOT NULL,
      payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
      transaction_id VARCHAR(255) NULL,
      payment_reference VARCHAR(255) NULL,
      qr_code_data TEXT NULL,
      payment_proof VARCHAR(500) NULL,
      notes TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_appointment (appointment_id),
      KEY idx_patient (patient_id),
      KEY idx_doctor (doctor_id),
      KEY idx_status (payment_status),
      CONSTRAINT fk_payment_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
      CONSTRAINT fk_payment_patient FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_payment_doctor_ref FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);
  console.log('✓ Created payments table');

  // Create payment_verifications table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payment_verifications (
      id INT NOT NULL AUTO_INCREMENT,
      payment_id INT NOT NULL,
      verification_code VARCHAR(10) NOT NULL,
      is_verified BOOLEAN DEFAULT FALSE,
      verified_at TIMESTAMP NULL,
      verification_attempts INT DEFAULT 0,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_payment (payment_id),
      KEY idx_code (verification_code),
      CONSTRAINT fk_verification_payment FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);
  console.log('✓ Created payment_verifications table');

  console.log('Payment tables created successfully!');
} catch (error) {
  console.error('Error creating payment tables:', error);
} finally {
  await pool.end();
}
