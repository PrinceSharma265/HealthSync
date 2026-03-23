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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Mock server listening on port ${PORT}`);
  console.log('Server is ready for testing!');
});
