
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import QRCode from 'qrcode';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { sendOTPEmail, sendPasswordResetOTPEmail, sendContactEmail, sendFollowupReminderEmail } from './emailService.js';

const app = express();
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'] }));
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[API] ${req.method} ${req.originalUrl}`);
  next();
});

// Configure multer for file uploads
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// NOTE: API routes are defined below. Static file serving is moved to the end of the file
// to ensure API routes are matched first.

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Create uploads directory if it doesn't exist
import fs from 'fs';
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const pool = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1qazxcvb',
  database: process.env.DB_NAME || 'healthsync',
  waitForConnections: true,
  connectionLimit: 10,
});

// Automatically create password_reset_otps table if it doesn't exist
try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`password_reset_otps\` (
      \`id\` INT NOT NULL AUTO_INCREMENT,
      \`email\` VARCHAR(255) NOT NULL,
      \`otp_hash\` VARCHAR(255) NOT NULL,
      \`expires_at\` TIMESTAMP NOT NULL,
      \`attempts\` INT DEFAULT 0,
      \`is_verified\` BOOLEAN DEFAULT FALSE,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      KEY \`idx_email\` (\`email\`),
      KEY \`idx_expires\` (\`expires_at\`),
      KEY \`idx_email_expires\` (\`email\`, \`expires_at\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ password_reset_otps table ready');
} catch (error) {
  console.error('⚠️  Error creating password_reset_otps table:', error.message);
  // Continue anyway - table might already exist or will be created manually
}

// Automatically create doctor_ratings table if it doesn't exist
try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`doctor_ratings\` (
      \`id\` INT NOT NULL AUTO_INCREMENT,
      \`doctor_user_id\` INT NOT NULL,
      \`patient_user_id\` INT NOT NULL,
      \`appointment_id\` INT NULL,
      \`rating\` INT NOT NULL CHECK (\`rating\` >= 1 AND \`rating\` <= 5),
      \`review\` TEXT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      UNIQUE KEY \`unique_appointment_rating\` (\`appointment_id\`),
      KEY \`idx_doctor\` (\`doctor_user_id\`),
      KEY \`idx_patient\` (\`patient_user_id\`),
      KEY \`idx_rating\` (\`rating\`),
      CONSTRAINT \`fk_rating_doctor\` FOREIGN KEY (\`doctor_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE,
      CONSTRAINT \`fk_rating_patient\` FOREIGN KEY (\`patient_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE,
      CONSTRAINT \`fk_rating_appointment\` FOREIGN KEY (\`appointment_id\`) REFERENCES \`appointments\`(\`id\`) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ doctor_ratings table ready');
} catch (error) {
  console.error('⚠️  Error creating doctor_ratings table:', error.message);
}

// Automatically create appointment_reminders table if it doesn't exist
try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`appointment_reminders\` (
      \`id\` INT NOT NULL AUTO_INCREMENT,
      \`appointment_id\` INT NOT NULL,
      \`doctor_user_id\` INT NOT NULL,
      \`patient_user_id\` INT NOT NULL,
      \`patient_email\` VARCHAR(255) NOT NULL,
      \`original_appointment_date\` DATE NOT NULL,
      \`followup_days\` INT NOT NULL CHECK (\`followup_days\` >= 1 AND \`followup_days\` <= 15),
      \`followup_date\` DATE NOT NULL,
      \`first_reminder_sent\` BOOLEAN DEFAULT FALSE,
      \`second_reminder_sent\` BOOLEAN DEFAULT FALSE,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      KEY \`idx_appointment\` (\`appointment_id\`),
      KEY \`idx_doctor\` (\`doctor_user_id\`),
      KEY \`idx_patient\` (\`patient_user_id\`),
      KEY \`idx_followup_date\` (\`followup_date\`),
      KEY \`idx_second_reminder\` (\`followup_date\`, \`second_reminder_sent\`),
      CONSTRAINT \`fk_reminder_appointment\` FOREIGN KEY (\`appointment_id\`) REFERENCES \`appointments\`(\`id\`) ON DELETE CASCADE,
      CONSTRAINT \`fk_reminder_doctor\` FOREIGN KEY (\`doctor_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE,
      CONSTRAINT \`fk_reminder_patient\` FOREIGN KEY (\`patient_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ appointment_reminders table ready');
} catch (error) {
  console.error('⚠️  Error creating appointment_reminders table:', error.message);
}

// Automatically create prescriptions table if it doesn't exist
try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`prescriptions\` (
      \`id\` INT NOT NULL AUTO_INCREMENT,
      \`appointment_id\` INT NOT NULL,
      \`doctor_user_id\` INT NOT NULL,
      \`patient_user_id\` INT NOT NULL,
      \`prescription_image\` VARCHAR(500) NULL,
      \`morning_medicine\` VARCHAR(255) NULL,
      \`morning_meal_timing\` ENUM('before', 'after') NULL,
      \`morning_water\` ENUM('warm', 'normal') NULL,
      \`afternoon_medicine\` VARCHAR(255) NULL,
      \`afternoon_meal_timing\` ENUM('before', 'after') NULL,
      \`afternoon_water\` ENUM('warm', 'normal') NULL,
      \`evening_medicine\` VARCHAR(255) NULL,
      \`evening_meal_timing\` ENUM('before', 'after') NULL,
      \`evening_water\` ENUM('warm', 'normal') NULL,
      \`night_medicine\` VARCHAR(255) NULL,
      \`night_meal_timing\` ENUM('before', 'after') NULL,
      \`night_water\` ENUM('warm', 'normal') NULL,
      \`remarks\` TEXT NULL,
      \`precautions\` TEXT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      KEY \`idx_appointment\` (\`appointment_id\`),
      KEY \`idx_doctor\` (\`doctor_user_id\`),
      KEY \`idx_patient\` (\`patient_user_id\`),
      CONSTRAINT \`fk_prescription_appointment\` FOREIGN KEY (\`appointment_id\`) REFERENCES \`appointments\`(\`id\`) ON DELETE CASCADE,
      CONSTRAINT \`fk_prescription_doctor\` FOREIGN KEY (\`doctor_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE,
      CONSTRAINT \`fk_prescription_patient\` FOREIGN KEY (\`patient_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ prescriptions table ready');
} catch (error) {
  console.error('⚠️  Error creating prescriptions table:', error.message);
}

// Automatically create contact_submissions table if it doesn't exist
try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`contact_submissions\` (
      \`id\` INT NOT NULL AUTO_INCREMENT,
      \`name\` VARCHAR(100) NOT NULL,
      \`email\` VARCHAR(255) NOT NULL,
      \`subject\` VARCHAR(200) NOT NULL,
      \`message\` TEXT NOT NULL,
      \`status\` ENUM('new', 'read', 'replied') DEFAULT 'new',
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      KEY \`idx_status\` (\`status\`),
      KEY \`idx_created\` (\`created_at\`),
      KEY \`idx_email\` (\`email\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ contact_submissions table ready');
} catch (error) {
  console.error('⚠️  Error creating contact_submissions table:', error.message);
}

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_secret_1234567890'
});

// QR Code generation function
async function generateQRCode(data, options = {}) {
  try {
    const defaultOptions = {
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    };
    
    const qrOptions = { ...defaultOptions, ...options };
    const qrCodeDataURL = await QRCode.toDataURL(data, qrOptions);
    return qrCodeDataURL;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
}

// Generate UPI payment string
function generateUPIPaymentString(amount, merchantId, merchantName, transactionId) {
  const upiString = `upi://pay?pa=${merchantId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(transactionId)}`;
  return upiString;
}

// Health
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Test symptom endpoint
app.get('/api/symptoms/test', (req, res) => res.json({ message: 'Symptom API is working!' }));

// Generate OTP for signup
app.post(
  '/api/signup/request-otp',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').notEmpty().trim(),
    body('lastName').notEmpty().trim(),
    body('profileType').isIn(['patient', 'doctor']),
    body('phone').optional({ nullable: true, checkFalsy: true }).trim(),
    body('gender').optional({ nullable: true, checkFalsy: true }).isIn(['male', 'female', 'other', 'prefer_not_to_say']),
    body('age').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1, max: 120 }),
    body('doctorProfile').optional({ nullable: true }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('OTP request validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, firstName, lastName, phone, profileType, doctorProfile, gender, age } = req.body;
    
    try {
      // Check if email already exists
      const [exists] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
      if (exists.length) {
        return res.status(409).json({ message: 'Email already exists. Please login instead.' });
      }

      // Check for existing OTP for this email (rate limiting)
      const [existingOTP] = await pool.query(
        'SELECT id, created_at FROM signup_otps WHERE email=? AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
        [email]
      );

      if (existingOTP.length > 0) {
        const createdAt = new Date(existingOTP[0].created_at);
        const now = new Date();
        const minutesSinceCreation = (now - createdAt) / (1000 * 60);

        // Rate limiting: max 1 OTP per 2 minutes
        if (minutesSinceCreation < 2) {
          const remainingSeconds = Math.ceil((2 - minutesSinceCreation) * 60);
          return res.status(429).json({ 
            message: `Please wait ${remainingSeconds} seconds before requesting a new OTP.` 
          });
        }

        // Invalidate previous OTP
        await pool.query('DELETE FROM signup_otps WHERE email=?', [email]);
      }

      // Generate 6-digit OTP
      const otp = crypto.randomInt(100000, 999999).toString();
      
      // Hash OTP before storing
      const otpHash = await bcrypt.hash(otp, 10);

      // Store user data as JSON
      const passwordHash = await bcrypt.hash(password, 10);
      const userData = {
        firstName,
        lastName,
        phone: phone || null,
        passwordHash,
        profileType,
        doctorProfile: doctorProfile || null,
        gender: gender || null,
        age: age || null,
      };

      // Set expiration to 10 minutes from now
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 10);

      // Store OTP in database
      await pool.query(
        'INSERT INTO signup_otps (email, otp_hash, user_data, expires_at) VALUES (?, ?, ?, ?)',
        [email, otpHash, JSON.stringify(userData), expiresAt]
      );

      // Send OTP email
      try {
        await sendOTPEmail(email, otp);
        console.log(`OTP sent to ${email}`);
      } catch (emailError) {
        console.error('Failed to send OTP email:', emailError);
        // Delete OTP record if email fails
        await pool.query('DELETE FROM signup_otps WHERE email=?', [email]);
        // Pass through the actual error message from emailService
        return res.status(500).json({ 
          message: emailError.message || 'Failed to send verification email. Please check your email configuration or try again later.' 
        });
      }

      return res.json({ 
        success: true,
        message: 'OTP sent to your email. Please check your inbox.',
        email: email // Return email for frontend to use
      });
    } catch (e) {
      console.error('Error in OTP request:', e);
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// Verify OTP and create account
app.post(
  '/api/signup/verify-otp',
  [
    body('email').isEmail().normalizeEmail(),
    body('otp').isLength({ min: 6, max: 6 }).matches(/^\d+$/),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, otp } = req.body;

    try {
      // Find OTP record
      const [otpRecords] = await pool.query(
        'SELECT * FROM signup_otps WHERE email=? AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
        [email]
      );

      if (otpRecords.length === 0) {
        return res.status(400).json({ 
          message: 'OTP not found or expired. Please request a new OTP.' 
        });
      }

      const otpRecord = otpRecords[0];

      // Check verification attempts (max 5 attempts)
      if (otpRecord.attempts >= 5) {
        // Delete OTP record after max attempts
        await pool.query('DELETE FROM signup_otps WHERE email=?', [email]);
        return res.status(400).json({ 
          message: 'Too many verification attempts. Please request a new OTP.' 
        });
      }

      // Verify OTP
      const isValidOTP = await bcrypt.compare(otp, otpRecord.otp_hash);

      if (!isValidOTP) {
        // Increment attempts
        await pool.query(
          'UPDATE signup_otps SET attempts = attempts + 1 WHERE id=?',
          [otpRecord.id]
        );
        
        const remainingAttempts = 5 - (otpRecord.attempts + 1);
        return res.status(400).json({ 
          message: `Invalid OTP. ${remainingAttempts > 0 ? `${remainingAttempts} attempts remaining.` : 'Please request a new OTP.'}` 
        });
      }

      // OTP is valid - create user account
      // Handle user_data - MySQL JSON type may return as object or string depending on driver
      let userData;
      try {
        // mysql2 returns JSON columns as objects, but handle both cases
        if (otpRecord.user_data === null || otpRecord.user_data === undefined) {
          throw new Error('user_data is null or undefined');
        }
        
        if (typeof otpRecord.user_data === 'object') {
          // Already an object (mysql2 automatically parses JSON columns)
          userData = otpRecord.user_data;
        } else if (typeof otpRecord.user_data === 'string') {
          // String - need to parse
          userData = JSON.parse(otpRecord.user_data);
        } else {
          throw new Error(`user_data is in unexpected format: ${typeof otpRecord.user_data}`);
        }
      } catch (parseError) {
        console.error('Error parsing user_data:', parseError);
        console.error('user_data type:', typeof otpRecord.user_data);
        console.error('user_data value:', otpRecord.user_data);
        console.error('user_data constructor:', otpRecord.user_data?.constructor?.name);
        return res.status(500).json({ message: 'Invalid user data format. Please request a new OTP.' });
      }
      
      // Check if email still doesn't exist (race condition check)
      const [emailCheck] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
      if (emailCheck.length > 0) {
        // Delete OTP record
        await pool.query('DELETE FROM signup_otps WHERE email=?', [email]);
        return res.status(409).json({ message: 'Email already exists. Please login instead.' });
      }

      // Create user account with OTP hash as password
      const [result] = await pool.query(
        'INSERT INTO users (email, password_hash, first_name, last_name, phone, gender, age, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [email, userData.passwordHash, userData.firstName, userData.lastName, userData.phone, userData.gender, userData.age, userData.profileType]
      );

      const userId = result.insertId;

      // Create doctor profile if needed
      if (userData.profileType === 'doctor' && userData.doctorProfile) {
        await pool.query(
          'INSERT INTO doctors (user_id, name, phone, address, specialization, qualifications, education) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [userId, userData.doctorProfile.name, userData.doctorProfile.phone, userData.doctorProfile.address, userData.doctorProfile.specialization, userData.doctorProfile.qualifications, userData.doctorProfile.education]
        );
      }

      // Delete OTP record after successful verification
      await pool.query('DELETE FROM signup_otps WHERE email=?', [email]);

      console.log(`Account created successfully for ${email} with user ID ${userId}`);

      // Fetch the complete user data to return
      const [newUser] = await pool.query(
        'SELECT id, email, first_name, last_name, phone, gender, age, role FROM users WHERE id=?',
        [userId]
      );

      return res.json({ 
        success: true,
        id: userId,
        message: 'Account created successfully!',
        email: newUser[0].email,
        firstName: newUser[0].first_name,
        lastName: newUser[0].last_name,
        phone: newUser[0].phone,
        gender: newUser[0].gender,
        age: newUser[0].age,
        profileType: newUser[0].role
      });
    } catch (e) {
      console.error('Error in OTP verification:', e);
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// Resend OTP endpoint
app.post(
  '/api/signup/resend-otp',
  [
    body('email').isEmail().normalizeEmail(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    try {
      // Check if email already exists
      const [exists] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
      if (exists.length) {
        return res.status(409).json({ message: 'Email already exists. Please login instead.' });
      }

      // Find existing OTP record
      const [otpRecords] = await pool.query(
        'SELECT * FROM signup_otps WHERE email=? AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
        [email]
      );

      if (otpRecords.length === 0) {
        return res.status(404).json({ 
          message: 'No active OTP found. Please start the signup process again.' 
        });
      }

      const otpRecord = otpRecords[0];
      // Handle user_data - MySQL JSON type may return as object or string depending on driver
      let userData;
      try {
        if (otpRecord.user_data === null || otpRecord.user_data === undefined) {
          throw new Error('user_data is null or undefined');
        }
        
        if (typeof otpRecord.user_data === 'object') {
          // Already an object (mysql2 automatically parses JSON columns)
          userData = otpRecord.user_data;
        } else if (typeof otpRecord.user_data === 'string') {
          // String - need to parse
          userData = JSON.parse(otpRecord.user_data);
        } else {
          throw new Error(`user_data is in unexpected format: ${typeof otpRecord.user_data}`);
        }
      } catch (parseError) {
        console.error('Error parsing user_data in resend:', parseError);
        console.error('user_data type:', typeof otpRecord.user_data);
        console.error('user_data value:', otpRecord.user_data);
        return res.status(500).json({ message: 'Invalid user data format. Please start signup again.' });
      }

      // Generate new OTP
      const otp = crypto.randomInt(100000, 999999).toString();
      const otpHash = await bcrypt.hash(otp, 10);

      // Update expiration to 10 minutes from now
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 10);

      // Update OTP record
      await pool.query(
        'UPDATE signup_otps SET otp_hash=?, expires_at=?, attempts=0, created_at=NOW() WHERE id=?',
        [otpHash, expiresAt, otpRecord.id]
      );

      // Send new OTP email
      try {
        await sendOTPEmail(email, otp);
        console.log(`OTP resent to ${email}`);
      } catch (emailError) {
        console.error('Failed to resend OTP email:', emailError);
        // Pass through the actual error message from emailService
        return res.status(500).json({ 
          message: emailError.message || 'Failed to send verification email. Please try again later.' 
        });
      }

      return res.json({ 
        success: true,
        message: 'New OTP sent to your email. Please check your inbox.',
        email: email
      });
    } catch (e) {
      console.error('Error resending OTP:', e);
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// Signup (deprecated - use OTP flow instead)
app.post(
  '/api/signup',
  async (req, res) => {
    return res.status(400).json({ 
      message: 'Direct signup is no longer supported. Please use the OTP-based signup flow.',
      useOTPFlow: true
    });
  }
);

// Get user data by ID (for both patients and doctors)
app.get('/api/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [users] = await pool.query(
      'SELECT id, email, first_name, last_name, phone, gender, age, date_of_birth, profile_picture, role FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const user = users[0];
    // Format date_of_birth to YYYY-MM-DD format for HTML date input
    const formattedDateOfBirth = user.date_of_birth ? new Date(user.date_of_birth).toISOString().split('T')[0] : null;
    
    return res.json({
      userId: user.id,
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      gender: user.gender,
      age: user.age,
      dateOfBirth: formattedDateOfBirth,
      profilePicture: user.profile_picture,
      profileType: user.role,
      role: user.role
    });
  } catch (e) {
    console.error('Error fetching user data:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/login', [body('email').isEmail(), body('password').notEmpty(), body('profileType').isIn(['patient', 'doctor', 'admin'])], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { email, password, profileType } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    
    // Validate that the user's role matches the selected profile type
    if (user.role !== profileType) {
      return res.status(400).json({ message: `This account is registered as a ${user.role}, but you selected ${profileType}. Please select the correct profile type.` });
    }
    
    return res.json({ 
      id: user.id,
      userId: user.id,
      email: user.email, 
      role: user.role,
      profileType: user.role,
      firstName: user.first_name, 
      lastName: user.last_name, 
      phone: user.phone,
      gender: user.gender,
      age: user.age,
      dateOfBirth: user.date_of_birth ? new Date(user.date_of_birth).toISOString().split('T')[0] : null,
      profilePicture: user.profile_picture
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Password Reset - Request OTP
app.post(
  '/api/forgot-password/request-otp',
  [
    body('email').isEmail().normalizeEmail(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;
    
    try {
      // Check if user exists
      const [users] = await pool.query('SELECT id, email, first_name, last_name FROM users WHERE email=?', [email]);
      if (users.length === 0) {
        // Don't reveal if email exists or not (security best practice)
        return res.json({ 
          success: true,
          message: 'If an account exists with this email, a password reset code has been sent.'
        });
      }

      // Check for existing OTP (rate limiting)
      let existingOTP = [];
      try {
        [existingOTP] = await pool.query(
          'SELECT id, created_at FROM password_reset_otps WHERE email=? AND expires_at > NOW() AND is_verified = FALSE ORDER BY created_at DESC LIMIT 1',
          [email]
        );
      } catch (dbError) {
        // Table might not exist yet
        if (dbError.code === 'ER_NO_SUCH_TABLE') {
          console.error('password_reset_otps table does not exist. Please run: mysql -u root -p healthsync < server/password-reset-otp-schema.sql');
          return res.status(500).json({ 
            message: 'Database table not found. Please contact administrator.' 
          });
        }
        throw dbError;
      }

      if (existingOTP.length > 0) {
        const createdAt = new Date(existingOTP[0].created_at);
        const now = new Date();
        const minutesSinceCreation = (now - createdAt) / (1000 * 60);

        // Rate limiting: max 1 OTP per 2 minutes
        if (minutesSinceCreation < 2) {
          const remainingSeconds = Math.ceil((2 - minutesSinceCreation) * 60);
          return res.status(429).json({ 
            message: `Please wait ${remainingSeconds} seconds before requesting a new code.` 
          });
        }

        // Invalidate previous OTP
        await pool.query('DELETE FROM password_reset_otps WHERE email=? AND is_verified = FALSE', [email]);
      }

      // Generate 6-digit OTP
      const otp = crypto.randomInt(100000, 999999).toString();
      
      // Hash OTP before storing
      const otpHash = await bcrypt.hash(otp, 10);

      // Set expiration to 10 minutes from now
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 10);

      // Store OTP in database
      try {
        await pool.query(
          'INSERT INTO password_reset_otps (email, otp_hash, expires_at) VALUES (?, ?, ?)',
          [email, otpHash, expiresAt]
        );
      } catch (dbError) {
        // Table might not exist yet
        if (dbError.code === 'ER_NO_SUCH_TABLE') {
          console.error('password_reset_otps table does not exist. Please run: mysql -u root -p healthsync < server/password-reset-otp-schema.sql');
          return res.status(500).json({ 
            message: 'Database table not found. Please contact administrator.' 
          });
        }
        throw dbError;
      }

      // Send OTP email
      try {
        await sendPasswordResetOTPEmail(email, otp);
        console.log(`Password reset OTP sent to ${email}`);
      } catch (emailError) {
        console.error('Failed to send password reset OTP email:', emailError);
        // Delete OTP record if email fails
        await pool.query('DELETE FROM password_reset_otps WHERE email=? AND is_verified = FALSE', [email]);
        return res.status(500).json({ 
          message: emailError.message || 'Failed to send password reset email. Please check your email configuration or try again later.' 
        });
      }

      return res.json({ 
        success: true,
        message: 'If an account exists with this email, a password reset code has been sent.',
        email: email // Return email for frontend to use
      });
    } catch (e) {
      console.error('Error in password reset OTP request:', e);
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// Password Reset - Verify OTP
app.post(
  '/api/forgot-password/verify-otp',
  [
    body('email').isEmail().normalizeEmail(),
    body('otp').isLength({ min: 6, max: 6 }).matches(/^\d+$/),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, otp } = req.body;

    try {
      // Find OTP record
      const [otpRecords] = await pool.query(
        'SELECT * FROM password_reset_otps WHERE email=? AND expires_at > NOW() AND is_verified = FALSE ORDER BY created_at DESC LIMIT 1',
        [email]
      );

      if (otpRecords.length === 0) {
        return res.status(400).json({ 
          message: 'Verification code not found or expired. Please request a new code.' 
        });
      }

      const otpRecord = otpRecords[0];

      // Check verification attempts (max 5 attempts)
      if (otpRecord.attempts >= 5) {
        // Delete OTP record after max attempts
        await pool.query('DELETE FROM password_reset_otps WHERE email=? AND is_verified = FALSE', [email]);
        return res.status(400).json({ 
          message: 'Too many verification attempts. Please request a new code.' 
        });
      }

      // Verify OTP
      const isValidOTP = await bcrypt.compare(otp, otpRecord.otp_hash);

      if (!isValidOTP) {
        // Increment attempts
        await pool.query(
          'UPDATE password_reset_otps SET attempts = attempts + 1 WHERE id=?',
          [otpRecord.id]
        );
        
        const remainingAttempts = 5 - (otpRecord.attempts + 1);
        return res.status(400).json({ 
          message: `Invalid verification code. ${remainingAttempts > 0 ? `${remainingAttempts} attempts remaining.` : 'Please request a new code.'}` 
        });
      }

      // OTP is valid - mark as verified
      await pool.query(
        'UPDATE password_reset_otps SET is_verified = TRUE WHERE id=?',
        [otpRecord.id]
      );

      return res.json({ 
        success: true,
        message: 'Verification code verified successfully. You can now reset your password.',
        email: email
      });
    } catch (e) {
      console.error('Error in password reset OTP verification:', e);
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// Password Reset - Reset Password
app.post(
  '/api/forgot-password/reset',
  [
    body('email').isEmail().normalizeEmail(),
    body('otp').isLength({ min: 6, max: 6 }).matches(/^\d+$/),
    body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, otp, newPassword } = req.body;

    try {
      // Verify OTP is valid and verified
      const [otpRecords] = await pool.query(
        'SELECT * FROM password_reset_otps WHERE email=? AND expires_at > NOW() AND is_verified = TRUE ORDER BY created_at DESC LIMIT 1',
        [email]
      );

      if (otpRecords.length === 0) {
        return res.status(400).json({ 
          message: 'Invalid or expired verification code. Please request a new password reset.' 
        });
      }

      const otpRecord = otpRecords[0];

      // Verify OTP matches
      const isValidOTP = await bcrypt.compare(otp, otpRecord.otp_hash);
      if (!isValidOTP) {
        return res.status(400).json({ 
          message: 'Invalid verification code. Please request a new password reset.' 
        });
      }

      // Check if user exists
      const [users] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
      if (users.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      await pool.query(
        'UPDATE users SET password_hash = ? WHERE email = ?',
        [hashedPassword, email]
      );

      // Delete used OTP record
      await pool.query('DELETE FROM password_reset_otps WHERE email=?', [email]);

      console.log(`Password reset successfully for ${email}`);

      return res.json({ 
        success: true,
        message: 'Password reset successfully. You can now login with your new password.'
      });
    } catch (e) {
      console.error('Error resetting password:', e);
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// Password Reset - Resend OTP
app.post(
  '/api/forgot-password/resend-otp',
  [
    body('email').isEmail().normalizeEmail(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    try {
      // Check if user exists
      const [users] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
      if (users.length === 0) {
        // Don't reveal if email exists or not
        return res.json({ 
          success: true,
          message: 'If an account exists with this email, a password reset code has been sent.'
        });
      }

      // Find existing OTP record
      const [otpRecords] = await pool.query(
        'SELECT * FROM password_reset_otps WHERE email=? AND expires_at > NOW() AND is_verified = FALSE ORDER BY created_at DESC LIMIT 1',
        [email]
      );

      if (otpRecords.length === 0) {
        return res.status(404).json({ 
          message: 'No active password reset request found. Please start the password reset process again.' 
        });
      }

      const otpRecord = otpRecords[0];

      // Generate new OTP
      const otp = crypto.randomInt(100000, 999999).toString();
      const otpHash = await bcrypt.hash(otp, 10);

      // Update expiration to 10 minutes from now
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 10);

      // Update OTP record
      await pool.query(
        'UPDATE password_reset_otps SET otp_hash=?, expires_at=?, attempts=0, is_verified=FALSE, created_at=NOW() WHERE id=?',
        [otpHash, expiresAt, otpRecord.id]
      );

      // Send new OTP email
      try {
        await sendPasswordResetOTPEmail(email, otp);
        console.log(`Password reset OTP resent to ${email}`);
      } catch (emailError) {
        console.error('Failed to resend password reset OTP email:', emailError);
        return res.status(500).json({ 
          message: emailError.message || 'Failed to send password reset email. Please try again later.' 
        });
      }

      return res.json({ 
        success: true,
        message: 'A new password reset code has been sent to your email.',
        email: email
      });
    } catch (e) {
      console.error('Error resending password reset OTP:', e);
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// Appointments
app.post(
  '/api/appointments',
  [body('userId').isInt(), body('doctor').notEmpty(), body('date').notEmpty(), body('time').notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { userId, doctor, date, time, reason } = req.body;
    try {
      const [result] = await pool.query(
        'INSERT INTO appointments (user_id, doctor, date, time, reason) VALUES (?, ?, ?, ?, ?)',
        [userId, doctor, date, time, reason || null]
      );
      return res.json({ id: result.insertId });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

app.get('/api/appointments', async (req, res) => {
  const userId = req.query.userId ? Number(req.query.userId) : null;
  const doctorUserId = req.query.doctorUserId ? Number(req.query.doctorUserId) : null;
  try {
    let rows;
    if (userId) {
      [rows] = await pool.query('SELECT * FROM appointments WHERE user_id=? ORDER BY date, time', [userId]);
    } else if (doctorUserId) {
      [rows] = await pool.query('SELECT * FROM appointments WHERE doctor_user_id=? ORDER BY date, time', [doctorUserId]);
    } else {
      return res.status(400).json({ message: 'userId or doctorUserId required' });
    }
    
    // Format dates and times as plain strings to avoid timezone conversion issues
    const formattedRows = rows.map(row => ({
      ...row,
      date: row.date ? (typeof row.date === 'string' ? row.date.split('T')[0] : row.date.toISOString().split('T')[0]) : null,
      time: row.time ? (typeof row.time === 'string' ? row.time.substring(0, 8) : row.time.toString().substring(0, 8)) : null
    }));
    
    return res.json(formattedRows);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// List doctors
app.get('/api/doctors', async (req, res) => {
  const userId = req.query.userId ? Number(req.query.userId) : null;
  try {
    if (userId) {
      const [rows] = await pool.query('SELECT d.*, u.email, u.first_name, u.last_name FROM doctors d INNER JOIN users u ON u.id=d.user_id WHERE d.user_id=?', [userId]);
      const doctor = rows[0] || {};
      
      // Get rating stats for this doctor
      const [ratingStats] = await pool.query(`
        SELECT 
          AVG(rating) as average_rating,
          COUNT(*) as total_ratings,
          SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as rating_5,
          SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as rating_4,
          SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as rating_3,
          SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as rating_2,
          SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as rating_1
        FROM doctor_ratings
        WHERE doctor_user_id = ?
      `, [userId]);
      
      const stats = ratingStats[0] || {};
      doctor.rating_stats = {
        average: stats.average_rating ? parseFloat(stats.average_rating).toFixed(1) : '0.0',
        total: stats.total_ratings || 0,
        distribution: {
          5: stats.rating_5 || 0,
          4: stats.rating_4 || 0,
          3: stats.rating_3 || 0,
          2: stats.rating_2 || 0,
          1: stats.rating_1 || 0
        }
      };
      
      return res.json(doctor);
    }
    const [rows] = await pool.query(`
      SELECT d.*, u.email, u.first_name, u.last_name, u.phone as user_phone
      FROM doctors d 
      INNER JOIN users u ON u.id=d.user_id 
      WHERE u.role = 'doctor'
    `);
    
    // Get rating stats for all doctors
    const [allRatingStats] = await pool.query(`
      SELECT 
        doctor_user_id,
        AVG(rating) as average_rating,
        COUNT(*) as total_ratings
      FROM doctor_ratings
      GROUP BY doctor_user_id
    `);
    
    const ratingMap = {};
    allRatingStats.forEach(stat => {
      ratingMap[stat.doctor_user_id] = {
        average: parseFloat(stat.average_rating).toFixed(1),
        total: stat.total_ratings
      };
    });
    
    const doctors = rows.map(row => ({
      id: row.user_id,
      name: `${row.first_name} ${row.last_name}`,
      email: row.email,
      phone: row.user_phone,
      specialization: row.specialization || 'General Practice',
      address: row.address || 'Address not provided',
      qualifications: row.qualifications || 'Not specified',
      education: row.education || 'Not specified',
      profile_picture: row.profile_picture || null,
      rating_stats: ratingMap[row.user_id] || { average: '0.0', total: 0 }
    }));
    
    return res.json(doctors);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Symptom Analysis API
app.post('/api/symptoms/analyze', [
  body('symptoms').notEmpty().trim().isLength({ min: 3 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { symptoms } = req.body;
  const symptomsLower = symptoms.toLowerCase();

  try {
    // Enhanced Symptom keyword mapping with synonyms and comprehensive medical knowledge
    // Each entry includes: keywords (array), specializations, condition, severity, advice
    const symptomMap = {
      // Respiratory symptoms - Enhanced with synonyms
      'cold': { 
        keywords: ['cold', 'common cold', 'runny nose', 'nasal congestion', 'stuffy nose', 'sneezing'],
        specializations: ['General Practice', 'Pulmonology', 'Internal Medicine', 'ENT'], 
        condition: 'Common Cold / Upper Respiratory Infection', 
        severity: 'mild',
        advice: 'Rest, stay hydrated, and monitor symptoms. Use over-the-counter cold remedies. If symptoms persist for more than 10 days, worsen, or you develop high fever, consult a doctor. Watch for signs of secondary bacterial infection.' 
      },
      'cough': { 
        keywords: ['cough', 'coughing', 'dry cough', 'wet cough', 'persistent cough', 'chronic cough'],
        specializations: ['Pulmonology', 'General Practice', 'Internal Medicine', 'Allergy'], 
        condition: 'Cough', 
        severity: 'moderate',
        advice: 'A persistent cough could indicate various conditions including allergies, asthma, bronchitis, or infections. If it lasts more than 3 weeks, is accompanied by blood, chest pain, or difficulty breathing, see a doctor immediately. Chronic cough may require pulmonary function tests.' 
      },
      'breathing problem': { 
        keywords: ['breathing problem', 'shortness of breath', 'difficulty breathing', 'dyspnea', 'breathlessness', 'wheezing', 'asthma', 'can\'t breathe', 'trouble breathing'],
        specializations: ['Pulmonology', 'Emergency Medicine', 'Cardiology', 'Allergy'], 
        condition: 'Respiratory Distress', 
        severity: 'high',
        advice: 'Breathing difficulties require immediate medical attention. If severe, sudden, or accompanied by chest pain, seek emergency care immediately. This could indicate asthma, pneumonia, heart problems, or other serious conditions. Do not delay seeking help.' 
      },
      'chest pain': { 
        keywords: ['chest pain', 'chest discomfort', 'tightness in chest', 'pressure in chest', 'heart pain', 'angina'],
        specializations: ['Cardiology', 'Emergency Medicine', 'General Practice', 'Pulmonology'], 
        condition: 'Chest Pain', 
        severity: 'high',
        advice: 'Chest pain can be serious and may indicate heart problems, pulmonary issues, or other conditions. If severe, crushing, radiating to arm/jaw, or accompanied by shortness of breath, nausea, or sweating, seek emergency care immediately. Do not ignore chest pain.' 
      },
      
      // Fever and infections - Enhanced
      'fever': { 
        keywords: ['fever', 'high temperature', 'elevated temperature', 'chills', 'sweating', 'body ache', 'muscle ache'],
        specializations: ['General Practice', 'Internal Medicine', 'Infectious Disease', 'Pediatrics'], 
        condition: 'Fever', 
        severity: 'moderate',
        advice: 'Monitor your temperature regularly. If fever is above 103°F (39.4°C), persists for more than 3 days, or is accompanied by severe headache, rash, or stiff neck, consult a doctor immediately. Stay hydrated and rest. Fever with other symptoms may indicate infection requiring medical attention.' 
      },
      'infection': {
        keywords: ['infection', 'bacterial infection', 'viral infection', 'sepsis', 'swollen lymph nodes'],
        specializations: ['Infectious Disease', 'General Practice', 'Internal Medicine'],
        condition: 'Infection',
        severity: 'moderate',
        advice: 'Infections can be bacterial or viral. If you have signs of severe infection (high fever, rapid heart rate, confusion, severe pain), seek immediate medical care. Antibiotics may be needed for bacterial infections, but are ineffective for viral infections.'
      },
      
      // Head and neurological - Enhanced
      'headache': { 
        keywords: ['headache', 'head pain', 'migraine', 'tension headache', 'severe headache', 'throbbing head'],
        specializations: ['Neurology', 'General Practice', 'Internal Medicine'], 
        condition: 'Headache', 
        severity: 'mild',
        advice: 'Most headaches are benign tension or migraine headaches. If severe, sudden (thunderclap headache), accompanied by vision changes, neck stiffness, confusion, or fever, see a doctor immediately. Chronic headaches may require neurological evaluation.' 
      },
      'dizziness': { 
        keywords: ['dizziness', 'dizzy', 'vertigo', 'lightheaded', 'feeling faint', 'unsteady', 'balance problem'],
        specializations: ['Neurology', 'General Practice', 'Cardiology', 'ENT'], 
        condition: 'Dizziness / Vertigo', 
        severity: 'moderate',
        advice: 'Dizziness can have various causes including inner ear problems, neurological issues, cardiovascular problems, or medication side effects. If frequent, severe, or accompanied by hearing loss, ringing in ears, or neurological symptoms, consult a doctor to rule out serious conditions.' 
      },
      'seizure': {
        keywords: ['seizure', 'convulsion', 'epilepsy', 'unconscious', 'blackout'],
        specializations: ['Neurology', 'Emergency Medicine'],
        condition: 'Seizure / Neurological Event',
        severity: 'high',
        advice: 'Seizures require immediate medical attention. If someone is having a seizure, ensure their safety, do not restrain them, and call emergency services. This requires urgent neurological evaluation.'
      },
      
      // Skin conditions - Enhanced
      'skin rash': { 
        keywords: ['skin rash', 'rash', 'hives', 'urticaria', 'red spots', 'skin irritation', 'dermatitis', 'eczema', 'allergic reaction'],
        specializations: ['Dermatology', 'General Practice', 'Allergy'], 
        condition: 'Skin Rash / Dermatological Issue', 
        severity: 'moderate',
        advice: 'Skin rashes can indicate allergies, infections, autoimmune conditions, or other dermatological issues. If the rash is widespread, painful, blistered, or accompanied by fever, see a dermatologist. Allergic reactions may require immediate attention if severe.' 
      },
      'wound': {
        keywords: ['wound', 'cut', 'injury', 'bleeding', 'open wound', 'laceration'],
        specializations: ['Emergency Medicine', 'General Practice', 'Surgery'],
        condition: 'Wound / Injury',
        severity: 'moderate',
        advice: 'Clean the wound with water and apply pressure to stop bleeding. If bleeding is severe, wound is deep, shows signs of infection (redness, pus, swelling), or was caused by a dirty object, seek medical attention. Tetanus shot may be needed.'
      },
      
      // Digestive symptoms - Enhanced
      'stomach pain': { 
        keywords: ['stomach pain', 'abdominal pain', 'belly pain', 'stomach ache', 'cramps', 'abdominal cramps', 'stomach discomfort'],
        specializations: ['Gastroenterology', 'General Practice', 'Emergency Medicine'], 
        condition: 'Abdominal Pain', 
        severity: 'moderate',
        advice: 'Stomach pain can have many causes including indigestion, gastritis, ulcers, appendicitis, or other gastrointestinal issues. If severe, persistent, localized to right lower abdomen, or accompanied by vomiting, fever, or blood in stool, see a gastroenterologist or seek emergency care.' 
      },
      'nausea': { 
        keywords: ['nausea', 'feeling sick', 'queasy', 'upset stomach', 'feeling nauseous'],
        specializations: ['Gastroenterology', 'General Practice', 'Internal Medicine'], 
        condition: 'Nausea', 
        severity: 'mild',
        advice: 'Nausea is often temporary and can be caused by various factors including infections, food poisoning, motion sickness, or medications. If persistent, severe, or accompanied by vomiting, dehydration, or other symptoms, consult a doctor. Stay hydrated with small sips of water.' 
      },
      'vomiting': {
        keywords: ['vomiting', 'throwing up', 'vomit', 'nausea and vomiting'],
        specializations: ['Gastroenterology', 'General Practice', 'Emergency Medicine'],
        condition: 'Vomiting',
        severity: 'moderate',
        advice: 'Vomiting can lead to dehydration. If persistent (more than 24 hours), contains blood, is accompanied by severe abdominal pain or high fever, or if you cannot keep fluids down, seek medical attention. Stay hydrated with small sips of water or electrolyte solutions.'
      },
      'diarrhea': {
        keywords: ['diarrhea', 'loose stools', 'watery stool', 'frequent bowel movements'],
        specializations: ['Gastroenterology', 'General Practice', 'Infectious Disease'],
        condition: 'Diarrhea',
        severity: 'moderate',
        advice: 'Diarrhea can cause dehydration. If severe, persistent (more than 2-3 days), contains blood, or is accompanied by high fever or severe abdominal pain, consult a doctor. Stay hydrated and avoid dairy products. May indicate infection or food poisoning.'
      },
      'constipation': {
        keywords: ['constipation', 'difficulty passing stool', 'irregular bowel movements'],
        specializations: ['Gastroenterology', 'General Practice'],
        condition: 'Constipation',
        severity: 'mild',
        advice: 'Constipation is usually temporary. Increase fiber intake, stay hydrated, and exercise. If persistent (more than a week), severe, or accompanied by abdominal pain or blood, consult a doctor. May require dietary changes or medication.'
      },
      
      // Musculoskeletal - Enhanced
      'joint pain': { 
        keywords: ['joint pain', 'joint ache', 'arthritis', 'stiff joints', 'swollen joints', 'joint stiffness'],
        specializations: ['Rheumatology', 'Orthopedics', 'General Practice'], 
        condition: 'Joint Pain / Arthritis', 
        severity: 'moderate',
        advice: 'Joint pain can indicate arthritis, injury, or inflammatory conditions. If persistent, severe, or accompanied by joint swelling, redness, or warmth, see a rheumatologist. Early treatment can prevent joint damage. Rest the affected joint and apply ice if swollen.' 
      },
      'back pain': { 
        keywords: ['back pain', 'lower back pain', 'upper back pain', 'spinal pain', 'backache'],
        specializations: ['Orthopedics', 'General Practice', 'Physical Medicine', 'Neurology'], 
        condition: 'Back Pain', 
        severity: 'moderate',
        advice: 'Back pain is common and often related to muscle strain. If severe, persistent (more than 2 weeks), radiates to legs, or is accompanied by numbness, tingling, weakness, or loss of bladder/bowel control, see an orthopedic specialist immediately. May indicate disc problems or nerve compression.' 
      },
      'neck pain': {
        keywords: ['neck pain', 'stiff neck', 'neck ache', 'cervical pain'],
        specializations: ['Orthopedics', 'General Practice', 'Neurology', 'Physical Medicine'],
        condition: 'Neck Pain',
        severity: 'moderate',
        advice: 'Neck pain is often due to muscle strain or poor posture. If severe, persistent, or accompanied by numbness, tingling in arms, or headache, consult a doctor. May require imaging if nerve involvement is suspected.'
      },
      
      // Eye and vision
      'eye problem': {
        keywords: ['eye problem', 'eye pain', 'vision problem', 'blurred vision', 'eye infection', 'red eye', 'eye discharge', 'conjunctivitis'],
        specializations: ['Ophthalmology', 'General Practice'],
        condition: 'Eye Problem / Vision Issue',
        severity: 'moderate',
        advice: 'Eye problems can range from minor irritations to serious conditions. If you have sudden vision loss, severe eye pain, eye injury, or persistent symptoms, see an ophthalmologist immediately. Do not delay eye care as some conditions can cause permanent damage.'
      },
      
      // Ear problems
      'ear problem': {
        keywords: ['ear pain', 'earache', 'ear infection', 'hearing loss', 'ringing in ears', 'tinnitus', 'ear discharge'],
        specializations: ['ENT', 'General Practice', 'Audiology'],
        condition: 'Ear Problem',
        severity: 'moderate',
        advice: 'Ear problems can affect hearing and balance. If you have severe ear pain, sudden hearing loss, ear injury, or persistent symptoms, see an ENT specialist. Ear infections may require antibiotics.'
      },
      
      // Urinary symptoms
      'urinary problem': {
        keywords: ['urinary problem', 'frequent urination', 'painful urination', 'burning urination', 'urinary tract infection', 'uti', 'blood in urine', 'difficulty urinating'],
        specializations: ['Urology', 'General Practice', 'Nephrology'],
        condition: 'Urinary Tract Issue',
        severity: 'moderate',
        advice: 'Urinary symptoms may indicate UTI, kidney problems, or other urological conditions. If you have severe pain, blood in urine, fever, or cannot urinate, seek medical attention. UTIs may require antibiotics. Stay hydrated.'
      },
      
      // Heart and cardiovascular
      'heart problem': {
        keywords: ['heart problem', 'irregular heartbeat', 'palpitations', 'rapid heartbeat', 'heart racing', 'arrhythmia'],
        specializations: ['Cardiology', 'Emergency Medicine', 'General Practice'],
        condition: 'Cardiac Issue',
        severity: 'high',
        advice: 'Heart rhythm problems require medical evaluation. If you have chest pain, severe palpitations, fainting, or shortness of breath with heart symptoms, seek emergency care immediately. This may indicate serious cardiac conditions.'
      },
      
      // Mental health
      'anxiety': {
        keywords: ['anxiety', 'panic', 'panic attack', 'worried', 'nervous', 'stress'],
        specializations: ['Psychiatry', 'Psychology', 'General Practice'],
        condition: 'Anxiety / Stress',
        severity: 'moderate',
        advice: 'Anxiety and stress are common but can significantly impact daily life. If severe, persistent, or interfering with daily activities, consult a mental health professional. Therapy and/or medication can be effective. Practice relaxation techniques.'
      },
      'depression': {
        keywords: ['depression', 'sad', 'hopeless', 'low mood', 'feeling down'],
        specializations: ['Psychiatry', 'Psychology', 'General Practice'],
        condition: 'Depression',
        severity: 'moderate',
        advice: 'Depression is a treatable medical condition. If you have persistent low mood, loss of interest, or thoughts of self-harm, seek help from a mental health professional immediately. Support and treatment are available.'
      },
      
      // Gender-specific - Enhanced
      'women health': { 
        keywords: ['women health', 'gynecological', 'menstrual', 'period problem', 'pregnancy', 'pregnant', 'vaginal', 'pelvic pain'],
        specializations: ['Gynecology', 'Obstetrics', 'General Practice'], 
        condition: 'Women\'s Health Concern', 
        severity: 'moderate',
        advice: 'For women\'s health issues including menstrual problems, gynecological concerns, or pregnancy-related issues, a gynecologist can provide specialized care and diagnosis. Regular check-ups are important for women\'s health.' 
      },
      'men health': { 
        keywords: ['men health', 'prostate', 'erectile', 'male health', 'testicular'],
        specializations: ['Urology', 'General Practice'], 
        condition: 'Men\'s Health Concern', 
        severity: 'moderate',
        advice: 'For men\'s health issues including prostate problems, urological concerns, or reproductive health, a urologist can provide specialized care and diagnosis. Regular check-ups are important for men\'s health.' 
      },
      
      // Pediatric symptoms
      'pediatric': {
        keywords: ['child', 'baby', 'infant', 'toddler', 'pediatric'],
        specializations: ['Pediatrics', 'General Practice'],
        condition: 'Pediatric Health Concern',
        severity: 'moderate',
        advice: 'Children may present symptoms differently than adults. If your child has high fever, severe symptoms, dehydration, or you are concerned, consult a pediatrician. Children require specialized medical care.'
      },
      
      // Allergy symptoms
      'allergy': {
        keywords: ['allergy', 'allergic reaction', 'sneezing', 'itchy eyes', 'hay fever', 'allergic'],
        specializations: ['Allergy', 'Immunology', 'General Practice', 'Dermatology'],
        condition: 'Allergic Reaction',
        severity: 'moderate',
        advice: 'Allergic reactions can range from mild to severe. If you have difficulty breathing, swelling of face/throat, or severe symptoms, seek emergency care immediately. For mild allergies, antihistamines may help. Consider allergy testing.'
      },
      
      // Diabetes symptoms
      'diabetes': {
        keywords: ['diabetes', 'high blood sugar', 'thirsty', 'frequent urination', 'diabetic'],
        specializations: ['Endocrinology', 'General Practice', 'Internal Medicine'],
        condition: 'Diabetes / Metabolic Issue',
        severity: 'moderate',
        advice: 'Diabetes requires medical management. If you have symptoms of high blood sugar (excessive thirst, frequent urination, fatigue), see an endocrinologist. Uncontrolled diabetes can lead to serious complications. Regular monitoring is essential.'
      },
      
      // Fatigue and weakness
      'fatigue': {
        keywords: ['fatigue', 'tired', 'exhausted', 'weakness', 'lethargy', 'low energy'],
        specializations: ['General Practice', 'Internal Medicine', 'Endocrinology'],
        condition: 'Fatigue / Weakness',
        severity: 'mild',
        advice: 'Fatigue can have many causes including sleep issues, anemia, thyroid problems, or chronic conditions. If persistent, severe, or accompanied by other symptoms, consult a doctor. Ensure adequate sleep and nutrition.'
      },
      
      // Sleep problems
      'sleep problem': {
        keywords: ['sleep problem', 'insomnia', 'can\'t sleep', 'sleeping difficulty', 'restless sleep'],
        specializations: ['General Practice', 'Psychiatry', 'Neurology'],
        condition: 'Sleep Disorder',
        severity: 'mild',
        advice: 'Sleep problems can affect overall health. If persistent, consult a doctor. May be related to stress, medical conditions, or sleep disorders. Good sleep hygiene is important. Consider sleep study if severe.'
      },
    };

    // Analyze symptoms and find matching conditions
    let matchedConditions = [];
    let recommendedSpecializations = new Set();
    let overallSeverity = 'mild';
    let primaryCondition = 'General Health Concern';
    let primaryAdvice = 'Based on your symptoms, we recommend consulting with a healthcare professional for proper diagnosis and treatment.';

    // Helper function to check if any keyword matches (with word boundary awareness)
    function matchesKeyword(symptomText, keyword) {
      // Exact match
      if (symptomText.includes(keyword)) {
        // Check for word boundaries to avoid false positives
        const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        return regex.test(symptomText);
      }
      return false;
    }

    // Check for matching symptoms using keyword arrays
    for (const [symptomKey, data] of Object.entries(symptomMap)) {
      // Check if any keyword in the array matches
      const keywords = data.keywords || [symptomKey]; // Fallback to key if no keywords array
      let matched = false;
      let matchedKeyword = null;

      for (const keyword of keywords) {
        if (matchesKeyword(symptomsLower, keyword)) {
          matched = true;
          matchedKeyword = keyword;
          break; // Found a match, no need to check other keywords for this symptom
        }
      }

      if (matched) {
        matchedConditions.push({
          keyword: matchedKeyword || symptomKey,
          condition: data.condition,
          severity: data.severity,
          advice: data.advice,
          matchScore: data.severity === 'high' ? 3 : (data.severity === 'moderate' ? 2 : 1) // For sorting
        });
        
        // Add specializations
        data.specializations.forEach(spec => recommendedSpecializations.add(spec));
        
        // Update overall severity (high > moderate > mild)
        if (data.severity === 'high') {
          overallSeverity = 'high';
        } else if (data.severity === 'moderate' && overallSeverity !== 'high') {
          overallSeverity = 'moderate';
        }
      }
    }

    // Sort matched conditions by severity (high priority first)
    matchedConditions.sort((a, b) => b.matchScore - a.matchScore);

    // Set primary condition and advice from highest priority match
    if (matchedConditions.length > 0) {
      primaryCondition = matchedConditions[0].condition;
      primaryAdvice = matchedConditions[0].advice;
    }

    // If no specific matches, use general practice
    if (recommendedSpecializations.size === 0) {
      recommendedSpecializations.add('General Practice');
      primaryAdvice = 'Your symptoms may require general medical attention. We recommend consulting with a general practitioner for proper evaluation.';
    }

    // Build prediction text
    let prediction = `Based on your symptoms, our AI analysis suggests: **${primaryCondition}**\n\n`;
    prediction += `${primaryAdvice}\n\n`;
    
    if (matchedConditions.length > 1) {
      prediction += `Additional concerns detected: ${matchedConditions.slice(1).map(c => c.condition).join(', ')}\n\n`;
    }
    
    prediction += `Severity Level: ${overallSeverity.charAt(0).toUpperCase() + overallSeverity.slice(1)}\n\n`;
    prediction += `⚠️ Important: This is not a medical diagnosis. Please consult with a qualified healthcare professional for proper evaluation and treatment.`;

    // Get recommended doctors by specialization
    const specializationArray = Array.from(recommendedSpecializations);
    let doctors = [];

    if (specializationArray.length > 0) {
      const specializationQuery = specializationArray.map(() => '?').join(',');
      const specializationLikes = specializationArray.map(() => 'd.specialization LIKE ?').join(' OR ');
      const queryParams = [...specializationArray, ...specializationArray.map(s => `%${s}%`)];

      try {
        [doctors] = await pool.query(`
          SELECT d.*, u.email, u.first_name, u.last_name, u.phone as user_phone
          FROM doctors d 
          INNER JOIN users u ON u.id=d.user_id 
          WHERE u.role = 'doctor' 
          AND (d.specialization IN (${specializationQuery}) OR ${specializationLikes})
          LIMIT 5
        `, queryParams);
      } catch (queryError) {
        console.error('Error querying doctors by specialization:', queryError);
        // Fall through to general doctors query
        doctors = [];
      }
    }

    let recommendedDoctors = [];
    if (doctors && doctors.length > 0) {
      recommendedDoctors = doctors.map(row => ({
        id: row.user_id,
        name: `${row.first_name} ${row.last_name}`,
        email: row.email,
        phone: row.user_phone,
        specialization: row.specialization || 'General Practice',
        address: row.address || 'Address not provided',
        qualifications: row.qualifications || 'Not specified',
        education: row.education || 'Not specified',
        profile_picture: row.profile_picture || null
      }));
    }

    // If no doctors found with exact specialization, get general practitioners
    if (recommendedDoctors.length === 0) {
      const [generalDoctors] = await pool.query(`
        SELECT d.*, u.email, u.first_name, u.last_name, u.phone as user_phone
        FROM doctors d 
        INNER JOIN users u ON u.id=d.user_id 
        WHERE u.role = 'doctor' 
        AND (d.specialization LIKE '%General%' OR d.specialization LIKE '%Family%')
        LIMIT 5
      `);

      recommendedDoctors.push(...generalDoctors.map(row => ({
        id: row.user_id,
        name: `${row.first_name} ${row.last_name}`,
        email: row.email,
        phone: row.user_phone,
        specialization: row.specialization || 'General Practice',
        address: row.address || 'Address not provided',
        qualifications: row.qualifications || 'Not specified',
        education: row.education || 'Not specified',
        profile_picture: row.profile_picture || null
      })));
    }

    return res.json({
      success: true,
      prediction: prediction,
      condition: primaryCondition,
      severity: overallSeverity,
      matchedSymptoms: matchedConditions.map(c => c.keyword),
      recommendedSpecializations: Array.from(recommendedSpecializations),
      recommendedDoctors: recommendedDoctors
    });
  } catch (e) {
    console.error('Error analyzing symptoms:', e);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// Contact form endpoint
app.post('/api/contact', [
  body('name').notEmpty().withMessage('Name is required').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').isEmail().withMessage('Please provide a valid email address').normalizeEmail(),
  body('subject').notEmpty().withMessage('Subject is required').trim().isLength({ min: 3, max: 200 }).withMessage('Subject must be between 3 and 200 characters'),
  body('message').notEmpty().withMessage('Message is required').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be between 10 and 2000 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg).join(', ');
    return res.status(400).json({ 
      success: false,
      message: `Validation failed: ${errorMessages}`,
      errors: errors.array() 
    });
  }

  const { name, email, subject, message } = req.body;

  // Additional manual validation as fallback
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ 
      success: false,
      message: 'Name must be at least 2 characters long' 
    });
  }

  if (!email || !email.includes('@')) {
    return res.status(400).json({ 
      success: false,
      message: 'Please provide a valid email address' 
    });
  }

  if (!subject || subject.trim().length < 3) {
    return res.status(400).json({ 
      success: false,
      message: 'Subject must be at least 3 characters long' 
    });
  }

  if (!message || message.trim().length < 10) {
    return res.status(400).json({ 
      success: false,
      message: 'Message must be at least 10 characters long' 
    });
  }

  try {
    // Save to database
    const [result] = await pool.query(
      'INSERT INTO contact_submissions (name, email, subject, message, status) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.trim(), subject.trim(), message.trim(), 'new']
    );
    
    // Send email notification
    await sendContactEmail(name.trim(), email.trim(), subject.trim(), message.trim());
    
    return res.json({
      success: true,
      message: 'Thank you for your message! We will get back to you soon.',
      submissionId: result.insertId
    });
  } catch (error) {
    console.error('Error processing contact form:', error);
    return res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to send message. Please try again later.' 
    });
  }
});

// Test endpoint for contact API
app.get('/api/contact/test', (req, res) => {
  res.json({ message: 'Contact API endpoint is working!' });
});

// Submit a rating/review for a doctor
app.post('/api/ratings', [
  body('doctor_user_id').isInt().withMessage('Doctor ID is required'),
  body('patient_user_id').isInt().withMessage('Patient ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('review').optional().trim().isLength({ max: 1000 }).withMessage('Review must be less than 1000 characters'),
  body('appointment_id').optional().isInt()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      message: 'Validation failed',
      errors: errors.array() 
    });
  }

  const { doctor_user_id, patient_user_id, rating, review, appointment_id } = req.body;

  try {
    // Check if rating already exists for this appointment
    if (appointment_id) {
      const [existing] = await pool.query(
        'SELECT id FROM doctor_ratings WHERE appointment_id = ?',
        [appointment_id]
      );
      
      if (existing.length > 0) {
        // Update existing rating
        await pool.query(
          'UPDATE doctor_ratings SET rating = ?, review = ?, updated_at = CURRENT_TIMESTAMP WHERE appointment_id = ?',
          [rating, review || null, appointment_id]
        );
        return res.json({
          success: true,
          message: 'Rating updated successfully'
        });
      }
    }

    // Insert new rating
    const [result] = await pool.query(
      'INSERT INTO doctor_ratings (doctor_user_id, patient_user_id, appointment_id, rating, review) VALUES (?, ?, ?, ?, ?)',
      [doctor_user_id, patient_user_id, appointment_id || null, rating, review || null]
    );

    return res.json({
      success: true,
      message: 'Rating submitted successfully',
      id: result.insertId
    });
  } catch (error) {
    console.error('Error submitting rating:', error);
    return res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to submit rating' 
    });
  }
});

// Get all ratings and reviews for a doctor
app.get('/api/doctors/:doctorId/ratings', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const [ratings] = await pool.query(`
      SELECT 
        r.*,
        u.first_name,
        u.last_name,
        a.date as appointment_date
      FROM doctor_ratings r
      INNER JOIN users u ON r.patient_user_id = u.id
      LEFT JOIN appointments a ON r.appointment_id = a.id
      WHERE r.doctor_user_id = ?
      ORDER BY r.created_at DESC
    `, [doctorId]);

    const formattedRatings = ratings.map(rating => ({
      id: rating.id,
      rating: rating.rating,
      review: rating.review,
      patient_name: `${rating.first_name} ${rating.last_name}`,
      appointment_date: rating.appointment_date,
      created_at: rating.created_at
    }));

    return res.json({
      success: true,
      ratings: formattedRatings
    });
  } catch (error) {
    console.error('Error fetching ratings:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch ratings' 
    });
  }
});

// Get rating statistics for a doctor
app.get('/api/doctors/:doctorId/ratings/stats', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const [stats] = await pool.query(`
      SELECT 
        AVG(rating) as average_rating,
        COUNT(*) as total_ratings,
        SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as rating_5,
        SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as rating_4,
        SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as rating_3,
        SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as rating_2,
        SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as rating_1
      FROM doctor_ratings
      WHERE doctor_user_id = ?
    `, [doctorId]);

    const stat = stats[0] || {};
    return res.json({
      success: true,
      stats: {
        average: stat.average_rating ? parseFloat(stat.average_rating).toFixed(1) : '0.0',
        total: stat.total_ratings || 0,
        distribution: {
          5: stat.rating_5 || 0,
          4: stat.rating_4 || 0,
          3: stat.rating_3 || 0,
          2: stat.rating_2 || 0,
          1: stat.rating_1 || 0
        }
      }
    });
  } catch (error) {
    console.error('Error fetching rating stats:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch rating statistics' 
    });
  }
});

// Check if patient has already rated an appointment
app.get('/api/ratings/check', async (req, res) => {
  try {
    const { appointment_id, patient_user_id } = req.query;
    
    if (!appointment_id || !patient_user_id) {
      return res.status(400).json({ 
        success: false,
        message: 'appointment_id and patient_user_id are required' 
      });
    }

    const [ratings] = await pool.query(
      'SELECT * FROM doctor_ratings WHERE appointment_id = ? AND patient_user_id = ?',
      [appointment_id, patient_user_id]
    );

    return res.json({
      success: true,
      has_rated: ratings.length > 0,
      rating: ratings.length > 0 ? ratings[0] : null
    });
  } catch (error) {
    console.error('Error checking rating:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to check rating' 
    });
  }
});

// Middleware to check if user is admin
async function checkAdmin(req, res, next) {
  try {
    // Get user from request (you can pass userId in headers or body)
    const userId = req.headers['user-id'] || req.body.userId || req.query.userId;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'Authentication required' 
      });
    }
    
    const [users] = await pool.query('SELECT role FROM users WHERE id = ?', [userId]);
    
    if (users.length === 0 || users[0].role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        message: 'Admin access required' 
      });
    }
    
    next();
  } catch (error) {
    console.error('Error checking admin status:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
}

// Get all contact submissions (Admin only)
app.get('/api/admin/contact-submissions', checkAdmin, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM contact_submissions WHERE 1=1';
    const params = [];
    
    if (status && ['new', 'read', 'replied'].includes(status)) {
      query += ' AND status = ?';
      params.push(status);
    }
    
    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const [submissions] = await pool.query(query, params);
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM contact_submissions WHERE 1=1';
    const countParams = [];
    
    if (status && ['new', 'read', 'replied'].includes(status)) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    
    if (search) {
      countQuery += ' AND (name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)';
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }
    
    const [countResult] = await pool.query(countQuery, countParams);
    const total = countResult[0].total;
    
    // Get status counts
    const [statusCounts] = await pool.query(`
      SELECT status, COUNT(*) as count 
      FROM contact_submissions 
      GROUP BY status
    `);
    
    const stats = {
      new: 0,
      read: 0,
      replied: 0,
      total: total
    };
    
    statusCounts.forEach(row => {
      stats[row.status] = row.count;
    });
    
    return res.json({
      success: true,
      submissions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      },
      stats
    });
  } catch (error) {
    console.error('Error fetching contact submissions:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch submissions' 
    });
  }
});

// Get single contact submission (Admin only)
app.get('/api/admin/contact-submissions/:id', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const [submissions] = await pool.query(
      'SELECT * FROM contact_submissions WHERE id = ?',
      [id]
    );
    
    if (submissions.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Submission not found' 
      });
    }
    
    return res.json({
      success: true,
      submission: submissions[0]
    });
  } catch (error) {
    console.error('Error fetching contact submission:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch submission' 
    });
  }
});

// Update submission status (Admin only)
app.put('/api/admin/contact-submissions/:id/status', checkAdmin, [
  body('status').isIn(['new', 'read', 'replied'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      errors: errors.array() 
    });
  }
  
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const [result] = await pool.query(
      'UPDATE contact_submissions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Submission not found' 
      });
    }
    
    return res.json({
      success: true,
      message: 'Status updated successfully'
    });
  } catch (error) {
    console.error('Error updating submission status:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to update status' 
    });
  }
});

// Get doctor schedule
app.get('/api/doctor/:doctorId/schedule', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;
    
    // Get existing appointments for the doctor on the specified date
    const [appointments] = await pool.query(
      'SELECT time FROM appointments WHERE doctor_user_id=? AND date=?',
      [doctorId, date]
    );
    
    // Generate available time slots (9 AM to 5 PM, 30-minute intervals)
    const timeSlots = [];
    const startHour = 9;
    const endHour = 17;
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`;
        const isBooked = appointments.some(apt => apt.time === timeString);
        
        timeSlots.push({
          time: timeString,
          displayTime: `${hour}:${minute.toString().padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`,
          available: !isBooked
        });
      }
    }
    
    return res.json({ date, timeSlots });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Book appointment
app.post('/api/appointments/book', [
  body('patientId').isInt(),
  body('doctorId').isInt(),
  body('date').isDate(),
  body('time').notEmpty(),
  body('reason').optional(),
  body('appointmentType').optional()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  
  const { patientId, doctorId, date, time, reason, appointmentType } = req.body;
  
  console.log('Booking appointment with data:', {
    patientId, doctorId, date, time, reason, appointmentType
  });
  
  try {
    // Check if the time slot is still available
    const [existing] = await pool.query(
      'SELECT id FROM appointments WHERE doctor_user_id=? AND date=? AND time=?',
      [doctorId, date, time]
    );
    
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Time slot is no longer available' });
    }
    
    // Get patient and doctor names for the appointment
    const [patient] = await pool.query('SELECT first_name, last_name FROM users WHERE id=?', [patientId]);
    const [doctor] = await pool.query('SELECT first_name, last_name FROM users WHERE id=?', [doctorId]);
    
    const patientName = `${patient[0].first_name} ${patient[0].last_name}`;
    const doctorName = `${doctor[0].first_name} ${doctor[0].last_name}`;
    
    // Create the appointment
    const [result] = await pool.query(
      'INSERT INTO appointments (user_id, doctor_user_id, doctor, date, time, reason, appointment_type) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [patientId, doctorId, doctorName, date, time, reason || null, appointmentType || 'in_person']
    );
    
    const appointmentId = result.insertId;
    
    // Payment records are now created when payment is initiated, not during appointment booking
    // This ensures payment is required before appointment is confirmed
    
    return res.json({ 
      id: appointmentId, 
      message: 'Appointment booked successfully',
      appointment: {
        id: appointmentId,
        patientName,
        doctorName,
        date,
        time,
        reason,
        appointmentType: appointmentType || 'in_person'
      }
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get single appointment by ID
app.get('/api/appointments/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const [appointments] = await pool.query(`
      SELECT a.*, 
             u.first_name, 
             u.last_name, 
             u.email, 
             u.phone,
             d.name as doctor_name
      FROM appointments a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN doctors d ON a.doctor_user_id = d.user_id
      WHERE a.id = ?
    `, [appointmentId]);
    
    if (appointments.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    return res.json(appointments[0]);
  } catch (e) {
    console.error('Error fetching appointment:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get doctor's appointment requests
app.get('/api/doctor/:doctorId/appointments', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const [appointments] = await pool.query(`
      SELECT a.*, 
             u.first_name, 
             u.last_name, 
             u.email, 
             u.phone, 
             u.gender, 
             u.age,
             p.id as payment_id,
             p.amount as payment_amount,
             p.payment_method,
             p.payment_status,
             p.created_at as payment_created_at
      FROM appointments a
      INNER JOIN users u ON a.user_id = u.id
      LEFT JOIN payments p ON a.id = p.appointment_id
      WHERE a.doctor_user_id = ?
      ORDER BY a.date, a.time
    `, [doctorId]);
    
    // Format dates and times as plain strings to avoid timezone conversion issues
    const formattedAppointments = appointments.map(row => ({
      ...row,
      date: row.date ? (typeof row.date === 'string' ? row.date.split('T')[0] : row.date.toISOString().split('T')[0]) : null,
      time: row.time ? (typeof row.time === 'string' ? row.time.substring(0, 8) : row.time.toString().substring(0, 8)) : null
    }));
    
    return res.json(formattedAppointments);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Mark payment as paid (for cash payments - doctor only)
app.put('/api/payments/:paymentId/mark-paid', async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    // Get payment details to verify it's a cash payment
    const [payments] = await pool.query(
      'SELECT * FROM payments WHERE id = ?',
      [paymentId]
    );
    
    if (payments.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    const payment = payments[0];
    
    // Only allow marking cash payments as paid
    if (payment.payment_method !== 'cash') {
      return res.status(400).json({ message: 'Only cash payments can be marked as paid manually' });
    }
    
    // Update payment status to completed
    await pool.query(
      'UPDATE payments SET payment_status = ? WHERE id = ?',
      ['completed', paymentId]
    );
    
    console.log(`Payment ${paymentId} marked as paid by doctor`);
    
    return res.json({
      success: true,
      message: 'Payment marked as paid successfully'
    });
  } catch (e) {
    console.error('Error marking payment as paid:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get patient profile data
app.get('/api/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const [users] = await pool.query(
      'SELECT id, email, first_name, last_name, phone, gender, age, date_of_birth, profile_picture, role FROM users WHERE id = ?',
      [patientId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    const user = users[0];
    return res.json({
      userId: user.id,
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      gender: user.gender,
      age: user.age,
      dateOfBirth: user.date_of_birth ? new Date(user.date_of_birth).toISOString().split('T')[0] : null,
      profilePicture: user.profile_picture,
      profileType: user.role
    });
  } catch (e) {
    console.error('Error fetching patient data:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get patient's appointments
app.get('/api/patient/:patientId/appointments', async (req, res) => {
  try {
    const { patientId } = req.params;
    console.log('Fetching appointments for patient ID:', patientId);
    
    // First, let's see all appointments to debug
    const [allAppointments] = await pool.query('SELECT * FROM appointments');
    console.log('All appointments in database:', allAppointments);
    
    const [appointments] = await pool.query(`
      SELECT a.*, 
             COALESCE(u.first_name, 'Unknown') as first_name,
             COALESCE(u.last_name, 'Unknown') as last_name,
             COALESCE(u.email, 'No email') as email,
             COALESCE(u.phone, 'No phone') as phone,
             COALESCE(u.gender, 'Not specified') as gender,
             COALESCE(u.age, 0) as age
      FROM appointments a
      LEFT JOIN users u ON a.doctor_user_id = u.id
      WHERE a.user_id = ?
      ORDER BY a.date, a.time
    `, [patientId]);
    
    console.log('Appointments found for patient:', appointments);
    return res.json(appointments);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Update patient account information
app.put('/api/patient/:patientId/update', upload.single('profilePicture'), [
  body('firstName').notEmpty(),
  body('lastName').notEmpty(),
  body('email').isEmail(),
  body('phone').notEmpty(),
  body('gender').isIn(['male', 'female', 'other', 'prefer_not_to_say']),
  body('age').isInt({ min: 1, max: 120 }).withMessage('Age must be a number between 1 and 120'),
  body('dateOfBirth').optional({ nullable: true, checkFalsy: true }).custom((value) => {
    if (value === null || value === undefined || value === '') {
      return true; // Allow null/empty
    }
    // Check if it's a valid date
    const date = new Date(value);
    return !isNaN(date.getTime());
  }).withMessage('Date of birth must be a valid date'),
  body('medicalHistory').optional({ nullable: true, checkFalsy: true }),
  body('currentPassword').optional({ nullable: true, checkFalsy: true }),
  body('newPassword').optional({ nullable: true, checkFalsy: true }).isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Patient update validation errors:', errors.array());
    return res.status(400).json({ errors: errors.array() });
  }

  const { patientId } = req.params;
  const { 
    firstName, 
    lastName, 
    email, 
    phone, 
    gender, 
    age, 
    dateOfBirth, 
    medicalHistory,
    currentPassword,
    newPassword,
    removeProfilePicture
  } = req.body;

  console.log('Updating patient account:', { patientId, firstName, lastName, email });

  try {
    // Check if patient exists
    const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [patientId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const patient = existing[0];

    // Check if email is being changed and if it's already taken
    if (email !== patient.email) {
      const [emailCheck] = await pool.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, patientId]);
      if (emailCheck.length > 0) {
        return res.status(409).json({ message: 'Email already exists' });
      }
    }

    // If password is being changed, verify current password
    if (newPassword && currentPassword) {
      const isValidPassword = await bcrypt.compare(currentPassword, patient.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
    }

    // Handle profile picture upload
    const profilePictureFile = req.file;
    
    // Prepare update data
    let updateFields = 'first_name = ?, last_name = ?, email = ?, phone = ?, gender = ?, age = ?';
    let updateValues = [firstName, lastName, email, phone, gender, age];

    // Add dateOfBirth if provided
    if (dateOfBirth) {
      updateFields += ', date_of_birth = ?';
      updateValues.push(dateOfBirth);
    }

    // Handle profile picture removal
    if (removeProfilePicture === 'true') {
      // Delete old profile picture if exists
      if (patient.profile_picture) {
        const oldPicturePath = path.join(__dirname, '..', patient.profile_picture);
        try {
          if (fs.existsSync(oldPicturePath)) {
            fs.unlinkSync(oldPicturePath);
          }
        } catch (err) {
          console.error('Error deleting old profile picture:', err);
        }
      }
      updateFields += ', profile_picture = ?';
      updateValues.push(null);
    }
    // Add profile picture if uploaded
    else if (profilePictureFile) {
      const profilePicturePath = `/uploads/${profilePictureFile.filename}`;
      // Delete old profile picture if exists
      if (patient.profile_picture) {
        const oldPicturePath = path.join(__dirname, '..', patient.profile_picture);
        try {
          if (fs.existsSync(oldPicturePath)) {
            fs.unlinkSync(oldPicturePath);
          }
        } catch (err) {
          console.error('Error deleting old profile picture:', err);
        }
      }
      updateFields += ', profile_picture = ?';
      updateValues.push(profilePicturePath);
    }

    // Add password update if provided
    if (newPassword && currentPassword) {
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      updateFields += ', password_hash = ?';
      updateValues.push(hashedPassword);
    }

    updateValues.push(patientId);

    // Update user information
    const [result] = await pool.query(
      `UPDATE users SET ${updateFields} WHERE id = ?`,
      updateValues
    );

    console.log('Patient account updated:', result);

    // Return updated patient data
    const [updatedPatient] = await pool.query('SELECT id, first_name, last_name, email, phone, gender, age, date_of_birth, profile_picture, role FROM users WHERE id = ?', [patientId]);
    
    const updatedPatientData = updatedPatient[0];
    console.log('Updated patient data from database:', {
      id: updatedPatientData.id,
      profile_picture: updatedPatientData.profile_picture
    });
    
    return res.json({
      success: true,
      message: 'Patient account updated successfully',
      patient: {
        id: updatedPatientData.id,
        firstName: updatedPatientData.first_name,
        lastName: updatedPatientData.last_name,
        email: updatedPatientData.email,
        phone: updatedPatientData.phone,
        gender: updatedPatientData.gender,
        age: updatedPatientData.age,
        dateOfBirth: updatedPatientData.date_of_birth,
        profilePicture: updatedPatientData.profile_picture,
        profileType: updatedPatientData.role
      }
    });

  } catch (e) {
    console.error('Error updating patient account:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Reschedule appointment
app.put('/api/appointments/:appointmentId/reschedule', [
  body('date').isDate(),
  body('time').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { appointmentId } = req.params;
  const { date, time } = req.body;

  console.log('Reschedule request:', { appointmentId, date, time });

  try {
    // Check if appointment exists
    const [existing] = await pool.query(
      'SELECT doctor_user_id FROM appointments WHERE id = ?',
      [appointmentId]
    );

    console.log('Existing appointment:', existing);

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const doctorId = existing[0].doctor_user_id;
    console.log('Doctor ID:', doctorId);

    // Only check for conflicts if we have a doctor_user_id
    if (doctorId) {
      const [conflict] = await pool.query(
        'SELECT id FROM appointments WHERE doctor_user_id = ? AND date = ? AND time = ? AND id != ?',
        [doctorId, date, time, appointmentId]
      );

      if (conflict.length > 0) {
        return res.status(409).json({ message: 'Time slot is no longer available' });
      }
    }

    // Update appointment
    console.log('Updating appointment with:', { date, time, appointmentId });
    const [updateResult] = await pool.query(
      'UPDATE appointments SET date = ?, time = ? WHERE id = ?',
      [date, time, appointmentId]
    );

    console.log('Update result:', updateResult);

    // Verify the update by fetching the updated appointment
    const [updatedAppointment] = await pool.query(
      'SELECT * FROM appointments WHERE id = ?',
      [appointmentId]
    );
    console.log('Updated appointment in database:', updatedAppointment[0]);

    return res.json({ 
      message: 'Appointment rescheduled successfully',
      updatedAppointment: updatedAppointment[0]
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Cancel appointment
app.delete('/api/appointments/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const [result] = await pool.query(
      'DELETE FROM appointments WHERE id = ?',
      [appointmentId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    return res.json({ message: 'Appointment cancelled successfully' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Chat endpoints
// Send a chat message
app.post('/api/chat/messages', [
  body('appointmentId').isInt(),
  body('senderId').isInt(),
  body('senderType').isIn(['patient', 'doctor']),
  body('message').notEmpty(),
  body('messageType').optional().isIn(['text', 'image', 'file'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { appointmentId, senderId, senderType, message, messageType = 'text', filePath = null } = req.body;

  try {
    // Verify appointment exists and is online
    const [appointment] = await pool.query(
      'SELECT id, appointment_type FROM appointments WHERE id = ?',
      [appointmentId]
    );

    if (appointment.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment[0].appointment_type !== 'online') {
      return res.status(400).json({ message: 'Chat is only available for online appointments' });
    }

    // Insert message
    const [result] = await pool.query(
      'INSERT INTO chat_messages (appointment_id, sender_id, sender_type, message, message_type, file_path) VALUES (?, ?, ?, ?, ?, ?)',
      [appointmentId, senderId, senderType, message, messageType, filePath]
    );

    return res.json({ 
      id: result.insertId, 
      message: 'Message sent successfully',
      timestamp: new Date().toISOString()
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get chat messages for an appointment
app.get('/api/chat/messages/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const offset = (page - 1) * limit;

    // Verify appointment exists and is online
    const [appointment] = await pool.query(
      'SELECT id, appointment_type FROM appointments WHERE id = ?',
      [appointmentId]
    );

    if (appointment.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment[0].appointment_type !== 'online') {
      return res.status(400).json({ message: 'Chat is only available for online appointments' });
    }

    // Get messages with sender information
    const [messages] = await pool.query(`
      SELECT cm.*, u.first_name, u.last_name, u.role
      FROM chat_messages cm
      INNER JOIN users u ON cm.sender_id = u.id
      WHERE cm.appointment_id = ?
      ORDER BY cm.created_at ASC
      LIMIT ? OFFSET ?
    `, [appointmentId, parseInt(limit), parseInt(offset)]);

    // Get total count for pagination
    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM chat_messages WHERE appointment_id = ?',
      [appointmentId]
    );

    return res.json({
      messages: messages.map(msg => ({
        id: msg.id,
        appointmentId: msg.appointment_id,
        senderId: msg.sender_id,
        senderType: msg.sender_type,
        senderName: `${msg.first_name} ${msg.last_name}`,
        message: msg.message,
        messageType: msg.message_type,
        filePath: msg.file_path,
        isRead: msg.is_read,
        createdAt: msg.created_at
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Mark messages as read
app.put('/api/chat/messages/:appointmentId/read', [
  body('userId').isInt()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { appointmentId } = req.params;
  const { userId } = req.body;

  try {
    // Mark messages as read for the other user (not the current user)
    const [result] = await pool.query(
      'UPDATE chat_messages SET is_read = TRUE WHERE appointment_id = ? AND sender_id != ?',
      [appointmentId, userId]
    );

    return res.json({ 
      message: 'Messages marked as read',
      updatedCount: result.affectedRows
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get unread message count for a user
app.get('/api/chat/unread/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Get unread message count for appointments where user is involved
    const [result] = await pool.query(`
      SELECT COUNT(*) as unreadCount
      FROM chat_messages cm
      INNER JOIN appointments a ON cm.appointment_id = a.id
      WHERE (a.user_id = ? OR a.doctor_user_id = ?) 
        AND cm.sender_id != ? 
        AND cm.is_read = FALSE
        AND a.appointment_type = 'online'
    `, [userId, userId, userId]);

    return res.json({ 
      unreadCount: result[0].unreadCount 
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Update doctor profile
app.put('/api/doctor/:doctorId/update', upload.single('profilePicture'), async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { name, email, phone, specialization, address, qualifications, education } = req.body;
    const profilePictureFile = req.file;

    console.log('Updating doctor profile:', { doctorId, name, email, phone, specialization });

    // Check if doctor exists, if not create a basic record
    let [existing] = await pool.query('SELECT * FROM doctors WHERE user_id = ?', [doctorId]);
    if (existing.length === 0) {
      // Doctor record doesn't exist, create it with provided data
      const [user] = await pool.query('SELECT first_name, last_name FROM users WHERE id = ?', [doctorId]);
      if (user.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      const defaultName = name || `${user[0].first_name} ${user[0].last_name}`;
      const defaultPhone = phone || '';
      const defaultAddress = address || '';
      const defaultSpecialization = specialization || 'General Practice';
      const defaultQualifications = qualifications || '';
      const defaultEducation = education || '';
      
      try {
        await pool.query(
          'INSERT INTO doctors (user_id, name, phone, address, specialization, qualifications, education) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [doctorId, defaultName, defaultPhone, defaultAddress, defaultSpecialization, defaultQualifications, defaultEducation]
        );
        console.log('Created new doctor record for user_id:', doctorId);
        // Re-fetch the newly created record
        [existing] = await pool.query('SELECT * FROM doctors WHERE user_id = ?', [doctorId]);
      } catch (insertError) {
        console.error('Error creating doctor record:', insertError);
        return res.status(500).json({ message: 'Failed to create doctor record: ' + insertError.message });
      }
    }

    // Check if email is being changed and if it's already taken
    if (email) {
      const [emailCheck] = await pool.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, doctorId]);
      if (emailCheck.length > 0) {
        return res.status(409).json({ message: 'Email already exists' });
      }
    }

    // Update user information
    if (email) {
      await pool.query(
        'UPDATE users SET email = ? WHERE id = ?',
        [email, doctorId]
      );
    }

    // Update doctor information
    const updateFields = [];
    const updateValues = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (phone) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }
    if (specialization) {
      updateFields.push('specialization = ?');
      updateValues.push(specialization);
    }
    if (address) {
      updateFields.push('address = ?');
      updateValues.push(address);
    }
    if (qualifications) {
      updateFields.push('qualifications = ?');
      updateValues.push(qualifications);
    }
    if (education) {
      updateFields.push('education = ?');
      updateValues.push(education);
    }
    if (profilePictureFile) {
      const profilePicturePath = `/uploads/${profilePictureFile.filename}`;
      updateFields.push('profile_picture = ?');
      updateValues.push(profilePicturePath);
    }

    if (updateFields.length > 0) {
      updateValues.push(doctorId);
      await pool.query(
        `UPDATE doctors SET ${updateFields.join(', ')} WHERE user_id = ?`,
        updateValues
      );
    }

    console.log('Doctor profile updated successfully');

    // Return updated doctor data
    const [updatedDoctor] = await pool.query(`
      SELECT d.*, u.email, u.first_name, u.last_name 
      FROM doctors d 
      INNER JOIN users u ON d.user_id = u.id 
      WHERE d.user_id = ?
    `, [doctorId]);
    
    return res.json({
      message: 'Profile updated successfully',
      doctor: updatedDoctor[0]
    });

  } catch (e) {
    console.error('Error updating doctor profile:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Change doctor password
app.put('/api/doctor/:doctorId/change-password', [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed',
      errors: errors.array() 
    });
  }

  const { doctorId } = req.params;
  const { currentPassword, newPassword } = req.body;

  try {
    // Check if user exists
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [doctorId]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = users[0];

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Check if new password is different from current
    const isSamePassword = await bcrypt.compare(newPassword, user.password_hash);
    if (isSamePassword) {
      return res.status(400).json({ message: 'New password must be different from your current password' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [hashedPassword, doctorId]
    );

    console.log(`Password changed successfully for doctor ID: ${doctorId}`);

    return res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (e) {
    console.error('Error changing password:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Payment Settings Endpoints
// Get doctor payment settings
app.get('/api/doctor/:doctorId/payment-settings', async (req, res) => {
  try {
    const { doctorId } = req.params;
    
    // First get the doctor's database ID
    const [doctor] = await pool.query('SELECT id FROM doctors WHERE user_id = ?', [doctorId]);
    if (doctor.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    const doctorDbId = doctor[0].id;
    
    const [settings] = await pool.query(
      'SELECT * FROM doctor_payment_settings WHERE doctor_id = ?',
      [doctorDbId]
    );
    
    if (settings.length === 0) {
      // Return default settings if none exist
      // Default to requiring payment setup - doctor must configure payment settings
      return res.json({
        consultation_fee: null, // null means payment settings not configured yet
        qr_code_image: null,
        payment_methods: ['qr_code'],
        is_active: false // Inactive until doctor sets up payment
      });
    }
    
    // Parse payment methods if it's a string
    let paymentMethods = settings[0].payment_methods;
    if (typeof paymentMethods === 'string') {
      try {
        paymentMethods = JSON.parse(paymentMethods);
      } catch (e) {
        paymentMethods = ['qr_code'];
      }
    }
    
    // Ensure is_active is a boolean
    const isActive = Boolean(settings[0].is_active);
    
    return res.json({
      ...settings[0],
      payment_methods: paymentMethods,
      is_active: isActive
    });
  } catch (e) {
    console.error('Error fetching payment settings:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Update doctor payment settings
app.post('/api/doctor/:doctorId/payment-settings', upload.single('qrCodeImage'), async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { consultationFee, paymentMethods, isActive } = req.body;
    const qrCodeFile = req.file;
    
    console.log('Updating payment settings:', { doctorId, consultationFee, paymentMethods, isActive });
    console.log('Raw form data:', req.body);
    
    // Parse paymentMethods if it's a string
    let parsedPaymentMethods = paymentMethods;
    if (typeof paymentMethods === 'string') {
      try {
        parsedPaymentMethods = JSON.parse(paymentMethods);
      } catch (e) {
        console.error('Error parsing payment methods:', e);
        parsedPaymentMethods = ['qr_code']; // Default fallback
      }
    }
    
    // Remove duplicates from payment methods
    parsedPaymentMethods = [...new Set(parsedPaymentMethods)];
    
    // Check if doctor exists
    const [doctorExists] = await pool.query('SELECT id FROM doctors WHERE user_id = ?', [doctorId]);
    if (doctorExists.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    const doctorDbId = doctorExists[0].id;
    
    // Check if payment settings already exist
    const [existing] = await pool.query(
      'SELECT id FROM doctor_payment_settings WHERE doctor_id = ?',
      [doctorDbId]
    );
    
    let qrCodePath = null;
    if (qrCodeFile) {
      qrCodePath = `/uploads/${qrCodeFile.filename}`;
    }
    
    // Convert isActive to boolean
    const isActiveBool = isActive === 'true' || isActive === true || isActive === 'on' || isActive === 1;
    
    if (existing.length > 0) {
      // Update existing settings
      const updateFields = ['consultation_fee = ?', 'payment_methods = ?', 'is_active = ?'];
      const updateValues = [consultationFee, JSON.stringify(parsedPaymentMethods), isActiveBool];
      
      if (qrCodePath) {
        updateFields.push('qr_code_image = ?');
        updateValues.push(qrCodePath);
      }
      
      updateValues.push(doctorDbId);
      
      await pool.query(
        `UPDATE doctor_payment_settings SET ${updateFields.join(', ')} WHERE doctor_id = ?`,
        updateValues
      );
    } else {
      // Create new settings
      await pool.query(
        'INSERT INTO doctor_payment_settings (doctor_id, consultation_fee, qr_code_image, payment_methods, is_active) VALUES (?, ?, ?, ?, ?)',
        [doctorDbId, consultationFee, qrCodePath, JSON.stringify(parsedPaymentMethods), isActiveBool]
      );
    }
    
    return res.json({ message: 'Payment settings saved successfully' });
  } catch (e) {
    console.error('Error updating payment settings:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Set appointment reminder
app.post('/api/appointments/:appointmentId/set-reminder', [
  body('doctorId').isInt(),
  body('patientEmail').isEmail(),
  body('reminderDays').isInt({ min: 1, max: 15 }).withMessage('Reminder days must be between 1 and 15'),
  body('appointmentDate').notEmpty()
], async (req, res) => {
  console.log('Set reminder endpoint called:', req.params.appointmentId, req.body);
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed',
      errors: errors.array() 
    });
  }

  const { appointmentId } = req.params;
  const { doctorId, patientEmail, reminderDays, appointmentDate } = req.body;

  try {
    // Verify appointment exists and belongs to this doctor
    const [appointments] = await pool.query(
      'SELECT * FROM appointments WHERE id = ? AND doctor_user_id = ?',
      [appointmentId, doctorId]
    );

    if (appointments.length === 0) {
      return res.status(404).json({ message: 'Appointment not found or access denied' });
    }

    const appointment = appointments[0];

    // Check if reminder already exists
    const [existingReminders] = await pool.query(
      'SELECT * FROM appointment_reminders WHERE appointment_id = ?',
      [appointmentId]
    );

    if (existingReminders.length > 0) {
      return res.status(409).json({ message: 'A reminder for this appointment already exists' });
    }

    // Calculate follow-up date
    // Parse appointmentDate - it might be in format "MM/DD/YYYY" or "YYYY-MM-DD"
    let originalDate;
    if (appointmentDate.includes('/')) {
      // Format: "MM/DD/YYYY"
      const [month, day, year] = appointmentDate.split('/');
      originalDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    } else {
      // Format: "YYYY-MM-DD" or ISO string
      originalDate = new Date(appointmentDate);
    }
    
    if (isNaN(originalDate.getTime())) {
      console.error('Invalid date format:', appointmentDate);
      return res.status(400).json({ message: 'Invalid appointment date format' });
    }
    
    const followupDate = new Date(originalDate);
    followupDate.setDate(followupDate.getDate() + parseInt(reminderDays));

    // Create reminder record
    const [result] = await pool.query(
      'INSERT INTO appointment_reminders (appointment_id, doctor_user_id, patient_user_id, patient_email, original_appointment_date, followup_days, followup_date, first_reminder_sent) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [appointmentId, doctorId, appointment.user_id, patientEmail, appointmentDate, reminderDays, followupDate.toISOString().split('T')[0], true]
    );

    const reminderId = result.insertId;

    // Send first reminder email immediately
    try {
      const doctorName = appointment.doctor || 'Your Doctor';
      await sendFollowupReminderEmail(
        patientEmail,
        doctorName,
        appointmentDate,
        followupDate.toISOString().split('T')[0],
        reminderDays,
        true // isFirstReminder
      );
      console.log(`First reminder email sent to ${patientEmail} for appointment ${appointmentId}`);
    } catch (emailError) {
      console.error('Error sending first reminder email:', emailError);
      // Don't fail the request if email fails, but log it
    }

    console.log(`Reminder set for appointment ${appointmentId}: ${reminderDays} days, follow-up on ${followupDate.toISOString().split('T')[0]}`);

    return res.json({
      success: true,
      message: 'Reminder set successfully. Patient will receive reminder emails.',
      reminder: {
        id: reminderId,
        followupDate: followupDate.toISOString().split('T')[0],
        reminderDays: reminderDays
      }
    });

  } catch (e) {
    console.error('Error setting reminder:', e);
    console.error('Error stack:', e.stack);
    return res.status(500).json({ 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? e.message : undefined
    });
  }
});

// Prescription Endpoints
// Create/Update prescription
app.post('/api/prescriptions', upload.single('prescriptionImage'), async (req, res) => {
  console.log('Prescription endpoint called:', req.body);
  try {
    const { appointmentId, doctorId, patientId, remarks } = req.body;

    // Verify appointment exists and belongs to this doctor
    const [appointments] = await pool.query(
      'SELECT * FROM appointments WHERE id = ? AND doctor_user_id = ? AND user_id = ?',
      [appointmentId, doctorId, patientId]
    );

    if (appointments.length === 0) {
      return res.status(404).json({ message: 'Appointment not found or access denied' });
    }

    // Handle image upload
    let prescriptionImagePath = null;
    if (req.file) {
      prescriptionImagePath = `/uploads/${req.file.filename}`;
    }

    // Check if prescription already exists
    const [existingPrescriptions] = await pool.query(
      'SELECT * FROM prescriptions WHERE appointment_id = ?',
      [appointmentId]
    );

    if (existingPrescriptions.length > 0) {
      // Update existing prescription
      const prescriptionId = existingPrescriptions[0].id;
      
      const updateFields = [];
      const updateValues = [];
      
      if (prescriptionImagePath) {
        updateFields.push('prescription_image = ?');
        updateValues.push(prescriptionImagePath);
      }
      
      updateFields.push('remarks = ?');
      updateValues.push(remarks || null);
      
      updateValues.push(prescriptionId);
      
      await pool.query(
        `UPDATE prescriptions SET ${updateFields.join(', ')} WHERE id = ?`,
        updateValues
      );
      
      console.log(`Prescription updated for appointment ${appointmentId}`);
      
      return res.json({
        success: true,
        message: 'Prescription updated successfully',
        prescriptionId: prescriptionId
      });
    } else {
      // Create new prescription
      const [result] = await pool.query(
        `INSERT INTO prescriptions (
          appointment_id, doctor_user_id, patient_user_id, prescription_image, remarks
        ) VALUES (?, ?, ?, ?, ?)`,
        [
          appointmentId, doctorId, patientId, prescriptionImagePath, remarks || null
        ]
      );
      
      console.log(`Prescription created for appointment ${appointmentId}`);
      
      return res.json({
        success: true,
        message: 'Prescription saved successfully',
        prescriptionId: result.insertId
      });
    }
  } catch (e) {
    console.error('Error saving prescription:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get prescription for an appointment
app.get('/api/prescriptions/appointment/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    
    const [prescriptions] = await pool.query(
      'SELECT * FROM prescriptions WHERE appointment_id = ?',
      [appointmentId]
    );
    
    if (prescriptions.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    return res.json(prescriptions[0]);
  } catch (e) {
    console.error('Error fetching prescription:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get all prescriptions for a patient
app.get('/api/prescriptions/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const [prescriptions] = await pool.query(
      `SELECT p.*, a.date, a.time, a.doctor, d.name as doctor_name
       FROM prescriptions p
       INNER JOIN appointments a ON p.appointment_id = a.id
       LEFT JOIN doctors d ON p.doctor_user_id = d.user_id
       WHERE p.patient_user_id = ?
       ORDER BY a.date DESC, a.time DESC`,
      [patientId]
    );
    
    return res.json(prescriptions);
  } catch (e) {
    console.error('Error fetching patient prescriptions:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Payment Endpoints
// Create payment
app.post('/api/payments/create', [
  body('appointmentId').isInt(),
  body('patientId').isInt(),
  body('doctorId').isInt(),
  body('amount').isDecimal(),
  body('paymentMethod').isIn(['qr_code', 'card', 'bank_transfer', 'cash'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  
  const { appointmentId, patientId, doctorId, amount, paymentMethod } = req.body;
  
  try {
    // Get doctor's database ID and payment settings
    const [doctor] = await pool.query(`
      SELECT d.id, d.name, dps.consultation_fee, dps.qr_code_image, dps.payment_methods
      FROM doctors d 
      LEFT JOIN doctor_payment_settings dps ON d.id = dps.doctor_id
      WHERE d.user_id = ?
    `, [doctorId]);
    
    if (doctor.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    const doctorData = doctor[0];
    const doctorDbId = doctorData.id;
    
    // For cash payments, set status to 'unpaid' instead of 'pending'
    // For other methods, use 'pending' (will be verified)
    const paymentStatus = paymentMethod === 'cash' ? 'unpaid' : 'pending';
    
    // Create payment record
    const [result] = await pool.query(
      'INSERT INTO payments (appointment_id, patient_id, doctor_id, amount, payment_method, payment_status) VALUES (?, ?, ?, ?, ?, ?)',
      [appointmentId, patientId, doctorDbId, amount, paymentMethod, paymentStatus]
    );
    
    const paymentId = result.insertId;
    
    // Only generate verification code for non-cash payments
    let verificationCode = null;
    if (paymentMethod !== 'cash') {
      verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
      
      // Create verification record
      await pool.query(
        'INSERT INTO payment_verifications (payment_id, verification_code, expires_at) VALUES (?, ?, ?)',
        [paymentId, verificationCode, expiresAt]
      );
    }
    
    let razorpayOrder = null;
    
    // For UPI QR code payments, we use the doctor's uploaded QR code image
    // The payment page already loads it from payment settings
    // We don't generate QR codes here to avoid using invalid hardcoded UPI IDs
    
    // Create Razorpay order for card payments
    if (paymentMethod === 'card') {
      try {
        const orderOptions = {
          amount: Math.round(amount * 100), // Convert to paise
          currency: 'INR',
          receipt: `HS${paymentId}`,
          notes: {
            appointmentId: appointmentId.toString(),
            patientId: patientId.toString(),
            doctorId: doctorId.toString()
          }
        };
        
        razorpayOrder = await razorpay.orders.create(orderOptions);
        
        // Update payment record with Razorpay order ID
        await pool.query(
          'UPDATE payments SET transaction_id = ? WHERE id = ?',
          [razorpayOrder.id, paymentId]
        );
      } catch (razorpayError) {
        console.error('Error creating Razorpay order:', razorpayError);
        return res.status(500).json({ message: 'Failed to create payment order' });
      }
    }
    
    return res.json({
      paymentId,
      verificationCode,
      razorpayOrder,
      paymentStatus: paymentStatus,
      message: paymentMethod === 'cash' ? 'Appointment booked. Payment will be collected at clinic.' : 'Payment created successfully'
      // qrCodeDataURL removed - payment page uses doctor's uploaded QR code from payment settings
    });
  } catch (e) {
    console.error('Error creating payment:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Verify payment
app.post('/api/payments/verify', [
  body('appointmentId').isInt(),
  body('verificationCode').isLength({ min: 6, max: 6 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  
  const { appointmentId, verificationCode } = req.body;
  
  try {
    // Get payment by appointment ID
    const [payments] = await pool.query(
      'SELECT p.*, pv.verification_code, pv.expires_at, pv.verification_attempts FROM payments p LEFT JOIN payment_verifications pv ON p.id = pv.payment_id WHERE p.appointment_id = ? AND p.payment_status = ?',
      [appointmentId, 'pending']
    );
    
    if (payments.length === 0) {
      return res.status(404).json({ message: 'No pending payment found for this appointment' });
    }
    
    const payment = payments[0];
    
    // Check if verification code is expired
    if (new Date() > new Date(payment.expires_at)) {
      return res.status(400).json({ message: 'Verification code has expired' });
    }
    
    // Check verification attempts
    if (payment.verification_attempts >= 3) {
      return res.status(400).json({ message: 'Too many verification attempts. Please try again later.' });
    }
    
    // Verify code
    if (payment.verification_code !== verificationCode) {
      // Increment verification attempts
      await pool.query(
        'UPDATE payment_verifications SET verification_attempts = verification_attempts + 1 WHERE payment_id = ?',
        [payment.id]
      );
      
      return res.status(400).json({ message: 'Invalid verification code' });
    }
    
    // Update payment status to completed
    await pool.query(
      'UPDATE payments SET payment_status = ? WHERE id = ?',
      ['completed', payment.id]
    );
    
    // Mark verification as completed
    await pool.query(
      'UPDATE payment_verifications SET is_verified = TRUE, verified_at = NOW() WHERE payment_id = ?',
      [payment.id]
    );
    
    return res.json({
      success: true,
      message: 'Payment verified successfully'
    });
  } catch (e) {
    console.error('Error verifying payment:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get payment history for patient
app.get('/api/payments/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const [payments] = await pool.query(`
      SELECT p.*, d.name as doctor_name, d.user_id as doctor_user_id, a.date, a.time, a.appointment_type
      FROM payments p
      INNER JOIN doctors d ON p.doctor_id = d.id
      INNER JOIN appointments a ON p.appointment_id = a.id
      WHERE p.patient_id = ?
      ORDER BY p.created_at DESC
    `, [patientId]);
    
    return res.json(payments);
  } catch (e) {
    console.error('Error fetching payment history:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Cancel payment (patient only)
app.put('/api/payments/:paymentId/cancel', async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    // Get payment details
    const [payments] = await pool.query(
      'SELECT * FROM payments WHERE id = ?',
      [paymentId]
    );
    
    if (payments.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    const payment = payments[0];
    
    // Only allow cancelling unpaid or pending payments
    if (payment.payment_status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel a completed payment' });
    }
    
    // Update payment status to failed (cancelled)
    await pool.query(
      'UPDATE payments SET payment_status = ? WHERE id = ?',
      ['failed', paymentId]
    );
    
    console.log(`Payment ${paymentId} cancelled by patient`);
    
    return res.json({
      success: true,
      message: 'Payment cancelled successfully'
    });
  } catch (e) {
    console.error('Error cancelling payment:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get payment history for doctor
app.get('/api/payments/doctor/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;
    
    // Get doctor's database ID
    const [doctor] = await pool.query('SELECT id FROM doctors WHERE user_id = ?', [doctorId]);
    if (doctor.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    const doctorDbId = doctor[0].id;
    
    const [payments] = await pool.query(`
      SELECT p.*, u.first_name, u.last_name, a.date, a.time, a.appointment_type
      FROM payments p
      INNER JOIN users u ON p.patient_id = u.id
      INNER JOIN appointments a ON p.appointment_id = a.id
      WHERE p.doctor_id = ?
      ORDER BY p.created_at DESC
    `, [doctorDbId]);
    
    return res.json(payments);
  } catch (e) {
    console.error('Error fetching payment history:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Razorpay payment verification
app.post('/api/payments/razorpay/verify', [
  body('razorpay_order_id').notEmpty(),
  body('razorpay_payment_id').notEmpty(),
  body('razorpay_signature').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  
  try {
    // Verify Razorpay signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret_1234567890')
      .update(body.toString())
      .digest('hex');
    
    const isAuthentic = expectedSignature === razorpay_signature;
    
    if (!isAuthentic) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }
    
    // Find payment by Razorpay order ID
    const [payments] = await pool.query(
      'SELECT * FROM payments WHERE transaction_id = ? AND payment_status = ?',
      [razorpay_order_id, 'pending']
    );
    
    if (payments.length === 0) {
      return res.status(404).json({ message: 'Payment not found or already processed' });
    }
    
    const payment = payments[0];
    
    // Update payment status to completed
    await pool.query(
      'UPDATE payments SET payment_status = ?, payment_reference = ? WHERE id = ?',
      ['completed', razorpay_payment_id, payment.id]
    );
    
    // Mark verification as completed if exists
    await pool.query(
      'UPDATE payment_verifications SET is_verified = TRUE, verified_at = NOW() WHERE payment_id = ?',
      [payment.id]
    );
    
    return res.json({
      success: true,
      message: 'Payment verified successfully',
      paymentId: payment.id
    });
  } catch (e) {
    console.error('Error verifying Razorpay payment:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get payment status
app.get('/api/payments/:paymentId/status', async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    const [payments] = await pool.query(`
      SELECT p.*, a.date, a.time, a.appointment_type, d.name as doctor_name, u.first_name, u.last_name
      FROM payments p
      INNER JOIN appointments a ON p.appointment_id = a.id
      INNER JOIN doctors d ON p.doctor_id = d.id
      INNER JOIN users u ON p.patient_id = u.id
      WHERE p.id = ?
    `, [paymentId]);
    
    if (payments.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    return res.json(payments[0]);
  } catch (e) {
    console.error('Error fetching payment status:', e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Serve static files from the parent directory (AFTER all API routes)
// This ensures API routes are matched before static file serving
app.use(express.static('../'));

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Set up daily check to send second reminder emails (1 day before follow-up)
// This runs every hour to check for reminders that need to be sent
async function checkAndSendReminders() {
  try {
    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Calculate tomorrow's date (1 day from now)
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    // Find reminders where follow-up date is tomorrow and second reminder hasn't been sent
    const [reminders] = await pool.query(
      `SELECT ar.*, a.doctor, d.name as doctor_name 
       FROM appointment_reminders ar
       INNER JOIN appointments a ON ar.appointment_id = a.id
       LEFT JOIN doctors d ON ar.doctor_user_id = d.user_id
       WHERE ar.followup_date = ? 
       AND ar.second_reminder_sent = FALSE
       AND ar.first_reminder_sent = TRUE`,
      [tomorrowStr]
    );
    
    if (reminders.length > 0) {
      console.log(`Found ${reminders.length} reminders to send for follow-up date: ${tomorrowStr}`);
    }
    
    for (const reminder of reminders) {
      try {
        const doctorName = reminder.doctor_name || reminder.doctor || 'Your Doctor';
        
        await sendFollowupReminderEmail(
          reminder.patient_email,
          doctorName,
          reminder.original_appointment_date.toISOString().split('T')[0],
          reminder.followup_date.toISOString().split('T')[0],
          reminder.followup_days,
          false // isFirstReminder = false (this is the second reminder)
        );
        
        // Mark second reminder as sent
        await pool.query(
          'UPDATE appointment_reminders SET second_reminder_sent = TRUE WHERE id = ?',
          [reminder.id]
        );
        
        console.log(`✅ Second reminder sent successfully for appointment ${reminder.appointment_id} to ${reminder.patient_email}`);
      } catch (emailError) {
        console.error(`❌ Error sending second reminder for appointment ${reminder.appointment_id}:`, emailError);
        // Continue with other reminders even if one fails
      }
    }
  } catch (error) {
    console.error('Error in reminder check:', error);
  }
}

// Run reminder check every hour (3600000 ms)
setInterval(checkAndSendReminders, 60 * 60 * 1000);

// Also run immediately on server start
checkAndSendReminders();

console.log('✅ Daily reminder checker initialized (runs every hour)');

// Generic error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  return res.status(500).json({ status: 'error', message: 'Internal server error. Please try again later.' });
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Server listening on ${port}`));


