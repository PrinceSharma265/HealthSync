import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';

const app = express();
app.use(cors());
app.use(express.json());

// Mock database - in-memory storage
let users = [];
let nextUserId = 1;

// Mock OTP storage for signup verification
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
let otpStore = {};

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Signup
app.post(
  '/api/signup',
  [
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').notEmpty(),
    body('lastName').notEmpty(),
    body('profileType').isIn(['patient', 'doctor']),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password, firstName, lastName, phone, profileType, doctorProfile } = req.body;
    
    try {
      // Check if user already exists
      const existingUser = users.find(u => u.email === email);
      if (existingUser) {
        return res.status(409).json({ message: 'Email already exists' });
      }

      // Hash password
      const hash = await bcrypt.hash(password, 10);
      
      // Create user
      const user = {
        id: nextUserId++,
        email,
        password_hash: hash,
        first_name: firstName,
        last_name: lastName,
        phone: phone || null,
        role: profileType,
        created_at: new Date()
      };
      
      users.push(user);
      
      // If doctor, add doctor profile
      if (profileType === 'doctor' && doctorProfile) {
        // For mock purposes, we'll just store doctor info in the user object
        user.doctorProfile = doctorProfile;
      }
      
      return res.json({ id: user.id });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

// Request OTP for signup
app.post('/api/signup/request-otp', [
  body('email').isEmail(),
  body('firstName').notEmpty(),
  body('lastName').notEmpty(),
  body('phone').optional(),
  body('profileType').isIn(['patient', 'doctor'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, firstName, lastName, phone, profileType } = req.body;
  
  try {
      // Check if user already exists
      const existingUser = users.find(u => u.email === email);
      if (existingUser) {
        return res.status(409).json({ message: 'Email already exists' });
      }

      // Generate mock OTP (in real app, this would be sent via email/SMS)
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + OTP_TTL_MS;

      // Store OTP in memory for verification
      otpStore[email] = {
        otp,
        expiresAt,
        firstName,
        lastName,
        phone,
        profileType
      };

      console.log(`Mock OTP for signup(${email}): ${otp} (expires ${new Date(expiresAt).toISOString()})`);

      return res.json({ 
        success: true, 
        message: 'OTP sent successfully',
        expiresIn: OTP_TTL_MS / 1000,
        otp // Mock response for local testing only
      });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ message: 'Server error' });
    }
});

// Resend OTP for signup
app.post('/api/signup/resend-otp', [
  body('email').isEmail()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email } = req.body;

  try {
    const existingOtpEntry = otpStore[email];
    if (!existingOtpEntry) {
      return res.status(404).json({ message: 'No OTP request found for this email. Please submit your signup details again.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + OTP_TTL_MS;

    otpStore[email] = {
      ...existingOtpEntry,
      otp,
      expiresAt
    };

    console.log(`Mock OTP resent for signup(${email}): ${otp} (expires ${new Date(expiresAt).toISOString()})`);

    return res.json({
      success: true,
      message: 'New OTP has been sent',
      expiresIn: OTP_TTL_MS / 1000,
      otp // Mock response for local testing only
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Verify OTP for signup
app.post('/api/signup/verify-otp', [
  body('email').isEmail(),
  body('otp').isLength({ min: 6, max: 6 }),
  body('firstName').notEmpty(),
  body('lastName').notEmpty(),
  body('phone').optional(),
  body('profileType').isIn(['patient', 'doctor'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, otp, firstName, lastName, phone, profileType } = req.body;
  
  try {
    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const otpEntry = otpStore[email];
    if (!otpEntry) {
      return res.status(404).json({ message: 'No OTP request found. Please request a new code.' });
    }

    if (Date.now() > otpEntry.expiresAt) {
      delete otpStore[email];
      return res.status(400).json({ message: 'OTP has expired. Please request a new code.' });
    }

    if (otpEntry.otp !== otp) {
      return res.status(400).json({ message: 'Incorrect OTP. Please check the code and try again.' });
    }

    // Create user
    const user = {
      id: nextUserId++,
      email,
      first_name: firstName,
      last_name: lastName,
      phone: phone || null,
      role: profileType,
      created_at: new Date()
    };
    
    users.push(user);
    delete otpStore[email];
    
    console.log(`Mock user created: ${email} (${profileType})`);
    
    return res.json({ 
      success: true, 
      message: 'Account created successfully',
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      profileType: user.role
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/login', [body('email').isEmail(), body('password').notEmpty(), body('profileType').isIn(['patient', 'doctor'])], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  
  const { email, password, profileType } = req.body;
  
  try {
    const user = users.find(u => u.email === email);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    
    // Validate that the user's role matches the selected profile type
    if (user.role !== profileType) {
      return res.status(400).json({ message: `This account is registered as a ${user.role}, but you selected ${profileType}. Please select the correct profile type.` });
    }
    
    return res.json({ 
      id: user.id, 
      email: user.email, 
      role: user.role, 
      firstName: user.first_name, 
      lastName: user.last_name, 
      phone: user.phone 
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Appointments
app.post(
  '/api/appointments',
  [body('userId').isInt(), body('doctor').notEmpty(), body('date').notEmpty(), body('time').notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    
    const { userId, doctor, date, time, reason } = req.body;
    
    try {
      // Mock appointment creation
      const appointment = {
        id: Date.now(), // Simple ID generation
        userId,
        doctor,
        date,
        time,
        reason: reason || null,
        created_at: new Date()
      };
      
      return res.json({ id: appointment.id, message: 'Appointment created successfully' });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

// Get appointments
app.get('/api/appointments/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    // Mock appointments - return empty array for now
    return res.json([]);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get doctors
app.get('/api/doctors', async (req, res) => {
  try {
    // Return mock doctors
    const mockDoctors = [
      {
        id: 1,
        name: 'Dr. John Smith',
        specialization: 'Cardiology',
        phone: '555-0101',
        address: '123 Medical St, City, State'
      },
      {
        id: 2,
        name: 'Dr. Jane Doe',
        specialization: 'Dermatology',
        phone: '555-0102',
        address: '456 Health Ave, City, State'
      }
    ];
    
    return res.json(mockDoctors);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Contact form endpoint
app.post('/api/contact', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('message').notEmpty().withMessage('Message is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      message: 'Validation failed',
      errors: errors.array() 
    });
  }

  const { name, email, subject, message } = req.body;

  try {
    // Mock contact submission
    console.log('Mock contact form submission:', { name, email, subject, message });
    
    return res.json({
      success: true,
      message: 'Thank you for your message! We will get back to you soon.',
      submissionId: Date.now()
    });
  } catch (error) {
    console.error('Error processing contact form:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to send message. Please try again later.' 
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Mock server listening on port ${PORT}`);
  console.log('Server is ready for testing!');
});
