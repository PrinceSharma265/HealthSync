# HealthSync - Comprehensive Project Report

## Executive Summary

**HealthSync** is a full-stack web application designed to bridge the gap between patients and healthcare providers, facilitating seamless appointment booking, communication, and medical record management. The platform serves as a digital healthcare ecosystem that enables patients to book appointments with doctors, communicate through secure messaging, manage medical records, and handle payments, while providing doctors with tools to manage their schedules, patient interactions, and prescriptions.

**Project Status:** Fully Functional and Production-Ready  
**Development Period:** Ongoing  
**Technology Stack:** Node.js, Express.js, MySQL, Vanilla JavaScript, HTML5, CSS3  
**Deployment:** Local/On-Premise (Ready for Cloud Migration)

---

## 1. Project Overview

### 1.1 Purpose
HealthSync aims to digitize and streamline healthcare services by providing:
- **For Patients:** Easy appointment booking, secure communication with doctors, access to medical records and prescriptions, and convenient payment options.
- **For Doctors:** Efficient schedule management, patient communication tools, prescription management, and payment tracking.
- **For Administrators:** Contact form submission management and system oversight.

### 1.2 Key Objectives
1. Provide a user-friendly platform for healthcare appointment management
2. Enable secure communication between patients and doctors
3. Facilitate digital prescription and medical record management
4. Integrate payment processing for consultation fees
5. Implement robust security measures for sensitive health data
6. Support multiple user roles with role-based access control

### 1.3 Target Users
- **Patients:** Individuals seeking healthcare services
- **Doctors:** Healthcare providers offering consultation services
- **Administrators:** System administrators managing the platform

---

## 2. Technology Stack

### 2.1 Frontend Technologies
- **HTML5:** Semantic markup for structure
- **CSS3:** Modern styling with animations and responsive design
- **Vanilla JavaScript (ES6+):** Client-side logic and DOM manipulation
- **Font Awesome 6.0:** Icon library for UI elements
- **Google Fonts (Inter):** Typography

### 2.2 Backend Technologies
- **Node.js:** JavaScript runtime environment
- **Express.js 4.19.2:** Web application framework
- **MySQL2 3.11.0:** Database driver with connection pooling
- **Bcryptjs 2.4.3:** Password hashing and security
- **Express-validator 7.0.1:** Input validation and sanitization
- **Multer 1.4.5:** File upload handling
- **Nodemailer 7.0.11:** Email service integration
- **QRCode 1.5.4:** QR code generation for payments
- **Razorpay 2.9.6:** Payment gateway integration
- **CORS 2.8.5:** Cross-origin resource sharing
- **Dotenv 16.4.5:** Environment variable management

### 2.3 Database
- **MySQL:** Relational database management system
- **Connection Pooling:** Efficient database connection management
- **Foreign Key Constraints:** Data integrity enforcement

### 2.4 Development Tools
- **ES6 Modules:** Modern JavaScript module system
- **File System Storage:** Local file storage for uploads
- **Environment Variables:** Secure configuration management

---

## 3. System Architecture

### 3.1 Architecture Pattern
The application follows a **three-tier architecture**:
1. **Presentation Layer:** HTML/CSS/JavaScript frontend
2. **Application Layer:** Node.js/Express.js RESTful API
3. **Data Layer:** MySQL database

### 3.2 Request Flow
```
User Request → Frontend (HTML/JS) → API Endpoint (Express) → Database (MySQL) → Response
```

### 3.3 File Structure
```
HealthSync-Website/
├── server/                 # Backend server
│   ├── index.js           # Main server file (API routes)
│   ├── emailService.js    # Email service configuration
│   ├── create-admin.js    # Admin account creation script
│   └── package.json       # Dependencies
├── *.html                  # Frontend pages
├── *.js                    # Frontend JavaScript files
├── styles.css             # Global styles
├── uploads/                # File storage directory
└── README files            # Documentation
```

---

## 4. Features and Functionality

### 4.1 User Authentication & Authorization

#### 4.1.1 Signup Process
- **Email-based Registration:** Users register with email and password
- **OTP Verification:** 6-digit OTP sent via email for account verification
- **Role Selection:** Users choose between Patient, Doctor, or Admin roles
- **Password Security:** Passwords hashed using bcrypt (10 salt rounds)
- **Validation:** Email format, password strength, and input sanitization

#### 4.1.2 Login System
- **Multi-role Login:** Separate login options for Patient, Doctor, and Admin
- **Credential Verification:** Secure password comparison
- **Session Management:** User data stored in localStorage
- **Role-based Redirect:** Automatic redirection to appropriate dashboard

#### 4.1.3 Password Reset
- **OTP-based Reset:** Secure password reset via email OTP
- **Time-limited OTPs:** 10-minute expiration window
- **Attempt Limiting:** Maximum 5 verification attempts per OTP
- **Rate Limiting:** 1 OTP request per 2 minutes per email

### 4.2 Patient Features

#### 4.2.1 Dashboard
- **Profile Overview:** Personal information display
- **Appointment Management:** View upcoming and previous appointments
- **Prescription Access:** View prescriptions from doctors
- **Payment History:** Track payment transactions
- **Medical Records:** Upload and manage medical records (frontend)

#### 4.2.2 Appointment Booking
- **Doctor Selection:** Browse available doctors with profiles
- **Date & Time Selection:** Choose appointment date and time
- **Appointment Types:** Select between in-person or online consultations
- **Reason Specification:** Add reason for appointment
- **Payment Integration:** Automatic payment processing for consultation fees
- **Conflict Prevention:** Time slot availability checking

#### 4.2.3 Appointment Management
- **View Appointments:** Categorized as "Upcoming" or "Previous"
- **Reschedule:** Modify appointment date and time
- **Cancel:** Cancel appointments with confirmation
- **Appointment Details:** View doctor information, date, time, and status

#### 4.2.4 Communication
- **Chat System:** Real-time messaging with doctors for online appointments
- **Message History:** View past conversations
- **Read Status:** Track message read/unread status
- **File Sharing:** Support for image and file sharing (planned)

#### 4.2.5 Prescription Viewing
- **Prescription Display:** View prescriptions with images and remarks
- **Appointment-linked:** Prescriptions linked to specific appointments
- **Historical Access:** View all past prescriptions

### 4.3 Doctor Features

#### 4.3.1 Dashboard
- **Profile Management:** Edit doctor profile information
- **Appointment Overview:** View all appointments (upcoming and previous)
- **Patient Management:** Access patient records and information
- **Payment Settings:** Configure consultation fees and payment methods
- **Payment Dashboard:** Track received payments

#### 4.3.2 Profile Management
- **Personal Information:** Update name, phone, address
- **Professional Details:** Specialization, qualifications, education
- **Profile Picture:** Upload and update profile picture
- **Specialization Autocomplete:** Dropdown with common specializations
- **Password Change:** Secure password update with current password verification

#### 4.3.3 Appointment Management
- **View Appointments:** See all appointments in "Upcoming" and "Previous" tabs
- **Appointment Details:** Patient information, date, time, reason
- **Follow-up Reminders:** Set reminders for follow-up appointments (1-15 days)
- **Prescription Management:** Add prescriptions with images and remarks

#### 4.3.4 Follow-up Reminder System
- **Reminder Setting:** Doctors can set follow-up reminders for patients
- **Dual Email Notifications:**
  - First email sent immediately when reminder is set
  - Second email sent 1 day before follow-up date
- **Automated Scheduling:** Server-side cron job checks and sends reminders hourly
- **Reminder Range:** 1-15 days from original appointment

#### 4.3.5 Prescription Management
- **Prescription Creation:** Add prescriptions for previous appointments
- **Image Upload:** Attach prescription images
- **Remarks Section:** Add detailed remarks and notes
- **Patient Access:** Prescriptions automatically visible to patients

#### 4.3.6 Payment Configuration
- **Consultation Fee:** Set consultation fees for appointments
- **Payment Methods:** Configure multiple payment options (QR code, card, bank transfer, cash)
- **QR Code Generation:** Automatic QR code generation for payment
- **QR Code Upload:** Option to upload custom QR code images
- **Payment Tracking:** View all payments received from patients

#### 4.3.7 Patient Records
- **Medical Records Access:** View patient medical records
- **Appointment History:** Complete appointment history with patients
- **Communication History:** Chat message history

### 4.4 Admin Features

#### 4.4.1 Contact Management
- **Contact Submissions:** View all contact form submissions
- **Status Management:** Mark submissions as "new", "in_progress", or "resolved"
- **Submission Details:** View full submission details including name, email, subject, and message
- **Email Notifications:** Automatic email notifications for new submissions

#### 4.4.2 Admin Account Creation
- **Command-line Tool:** `create-admin.js` script for easy admin account creation
- **Interactive Setup:** Prompts for email, password, and name
- **Account Promotion:** Can promote existing users to admin role

### 4.5 Payment System

#### 4.5.1 Payment Methods
- **QR Code Payment:** Generate or upload QR codes for payment
- **Card Payment:** Razorpay integration for card payments
- **Bank Transfer:** Manual bank transfer option
- **Cash Payment:** Cash payment option with verification

#### 4.5.2 Payment Flow
1. Patient books appointment with doctor
2. System checks if doctor has payment settings configured
3. If consultation fee is set, payment is required
4. Patient selects payment method
5. Payment is processed (Razorpay for cards, QR/manual for others)
6. Payment verification code generated for manual payments
7. Doctor verifies payment and marks as completed
8. Payment status updated in database

#### 4.5.3 Payment Tracking
- **Patient Dashboard:** View payment history and status
- **Doctor Dashboard:** Track received payments
- **Payment Status:** Pending, Completed, Failed, Refunded
- **Transaction Records:** Complete transaction history with timestamps

### 4.6 AI Symptom Checker

#### 4.6.1 Symptom Analysis
- **Symptom Input:** Users can describe their symptoms
- **AI Analysis:** Integration with AI service for symptom analysis
- **Recommendations:** Get preliminary health recommendations
- **Doctor Suggestions:** Recommendations for appropriate specialists

### 4.7 Email Services

#### 4.7.1 Email Types
- **OTP Emails:** Account verification and password reset
- **Contact Form Emails:** Notifications for contact submissions
- **Follow-up Reminder Emails:** Automated appointment reminders
- **HTML Templates:** Professional HTML email templates

#### 4.7.2 Email Configuration
- **SMTP Support:** Gmail, Outlook, or custom SMTP servers
- **AWS SES Ready:** Prepared for AWS Simple Email Service integration
- **Error Handling:** Comprehensive error messages for configuration issues

---

## 5. Database Schema

### 5.1 Core Tables

#### 5.1.1 `users`
Stores user account information.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- email (VARCHAR(255), UNIQUE, NOT NULL)
- password_hash (VARCHAR(255), NOT NULL)
- first_name (VARCHAR(100), NOT NULL)
- last_name (VARCHAR(100), NOT NULL)
- phone (VARCHAR(50))
- gender (ENUM: 'male', 'female', 'other', 'prefer_not_to_say')
- age (INT)
- date_of_birth (DATE)
- profile_picture (VARCHAR(500))
- role (VARCHAR(20), NOT NULL) -- 'patient', 'doctor', 'admin'
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

#### 5.1.2 `doctors`
Stores doctor-specific information.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- user_id (INT, FOREIGN KEY → users.id)
- name (VARCHAR(255), NOT NULL)
- phone (VARCHAR(50), NOT NULL)
- address (VARCHAR(255), NOT NULL)
- specialization (VARCHAR(100), NOT NULL)
- qualifications (VARCHAR(255), NOT NULL)
- education (VARCHAR(255), NOT NULL)
- profile_picture (VARCHAR(500))
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

#### 5.1.3 `appointments`
Stores appointment records.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- user_id (INT, FOREIGN KEY → users.id)
- doctor_user_id (INT, FOREIGN KEY → users.id)
- doctor (VARCHAR(255), NOT NULL)
- date (DATE, NOT NULL)
- time (TIME, NOT NULL)
- reason (VARCHAR(255))
- appointment_type (ENUM: 'in_person', 'online', DEFAULT 'in_person')
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

#### 5.1.4 `chat_messages`
Stores chat messages between patients and doctors.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- appointment_id (INT, FOREIGN KEY → appointments.id)
- sender_id (INT, FOREIGN KEY → users.id)
- sender_type (ENUM: 'patient', 'doctor', NOT NULL)
- message (TEXT, NOT NULL)
- message_type (ENUM: 'text', 'image', 'file', DEFAULT 'text')
- file_path (VARCHAR(500))
- is_read (BOOLEAN, DEFAULT FALSE)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

### 5.2 Payment Tables

#### 5.2.1 `doctor_payment_settings`
Stores doctor payment configuration.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- doctor_id (INT, FOREIGN KEY → doctors.id, UNIQUE)
- consultation_fee (DECIMAL(10,2), DEFAULT 0.00)
- qr_code_image (VARCHAR(500))
- payment_methods (JSON)
- is_active (BOOLEAN, DEFAULT TRUE)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- updated_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
```

#### 5.2.2 `payments`
Stores payment transactions.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- appointment_id (INT, FOREIGN KEY → appointments.id)
- patient_id (INT, FOREIGN KEY → users.id)
- doctor_id (INT, FOREIGN KEY → doctors.id)
- amount (DECIMAL(10,2), NOT NULL)
- currency (VARCHAR(3), DEFAULT 'INR')
- payment_method (ENUM: 'qr_code', 'card', 'bank_transfer', 'cash')
- payment_status (ENUM: 'pending', 'completed', 'failed', 'refunded', DEFAULT 'pending')
- transaction_id (VARCHAR(255))
- payment_reference (VARCHAR(255))
- qr_code_data (TEXT)
- payment_proof (VARCHAR(500))
- notes (TEXT)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- updated_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
```

#### 5.2.3 `payment_verifications`
Stores payment verification codes.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- payment_id (INT, FOREIGN KEY → payments.id)
- verification_code (VARCHAR(10), NOT NULL)
- is_verified (BOOLEAN, DEFAULT FALSE)
- verified_at (TIMESTAMP)
- verification_attempts (INT, DEFAULT 0)
- expires_at (TIMESTAMP, NOT NULL)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

### 5.3 Additional Tables

#### 5.3.1 `signup_otps`
Stores OTP codes for account verification.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- email (VARCHAR(255), NOT NULL)
- otp_hash (VARCHAR(255), NOT NULL)
- expires_at (TIMESTAMP, NOT NULL)
- attempts (INT, DEFAULT 0)
- is_verified (BOOLEAN, DEFAULT FALSE)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

#### 5.3.2 `password_reset_otps`
Stores OTP codes for password reset.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- email (VARCHAR(255), NOT NULL)
- otp_hash (VARCHAR(255), NOT NULL)
- expires_at (TIMESTAMP, NOT NULL)
- attempts (INT, DEFAULT 0)
- is_verified (BOOLEAN, DEFAULT FALSE)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

#### 5.3.3 `doctor_ratings`
Stores patient ratings for doctors.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- doctor_user_id (INT, FOREIGN KEY → users.id)
- patient_user_id (INT, FOREIGN KEY → users.id)
- appointment_id (INT, FOREIGN KEY → appointments.id)
- rating (INT, CHECK: 1-5)
- review (TEXT)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

#### 5.3.4 `contact_submissions`
Stores contact form submissions.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- name (VARCHAR(255), NOT NULL)
- email (VARCHAR(255), NOT NULL)
- subject (VARCHAR(255), NOT NULL)
- message (TEXT, NOT NULL)
- status (ENUM: 'new', 'in_progress', 'resolved', DEFAULT 'new')
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- updated_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
```

#### 5.3.5 `appointment_reminders`
Stores follow-up appointment reminders.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- appointment_id (INT, FOREIGN KEY → appointments.id)
- doctor_user_id (INT, FOREIGN KEY → users.id)
- patient_user_id (INT, FOREIGN KEY → users.id)
- original_date (DATE, NOT NULL)
- followup_date (DATE, NOT NULL)
- reminder_days (INT, NOT NULL)
- first_reminder_sent (BOOLEAN, DEFAULT FALSE)
- second_reminder_sent (BOOLEAN, DEFAULT FALSE)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
```

#### 5.3.6 `prescriptions`
Stores prescription records.
```sql
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- appointment_id (INT, FOREIGN KEY → appointments.id)
- doctor_user_id (INT, FOREIGN KEY → users.id)
- patient_user_id (INT, FOREIGN KEY → users.id)
- prescription_image (VARCHAR(500))
- remarks (TEXT)
- created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- updated_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
```

### 5.4 Database Relationships
- **One-to-Many:** Users → Appointments, Doctors → Appointments
- **One-to-One:** Users → Doctors, Doctors → Payment Settings
- **Many-to-Many:** Appointments ↔ Chat Messages, Appointments ↔ Prescriptions

---

## 6. Security Measures

### 6.1 Authentication Security
- **Password Hashing:** Bcrypt with 10 salt rounds
- **OTP Security:** OTPs hashed before storage
- **Session Management:** Secure localStorage usage
- **Role-based Access:** Strict role validation on login

### 6.2 Input Validation
- **Express-validator:** Server-side input validation
- **Email Validation:** Format and domain validation
- **SQL Injection Prevention:** Parameterized queries
- **XSS Prevention:** Input sanitization

### 6.3 Data Protection
- **Password Security:** Never stored in plain text
- **OTP Expiration:** Time-limited OTPs (10 minutes)
- **Attempt Limiting:** Maximum verification attempts
- **Rate Limiting:** OTP request throttling

### 6.4 File Upload Security
- **File Type Validation:** Only image files allowed
- **File Size Limits:** 5MB maximum file size
- **Unique Filenames:** Timestamp-based naming to prevent conflicts
- **Storage Isolation:** Files stored in dedicated uploads directory

### 6.5 API Security
- **CORS Configuration:** Controlled cross-origin access
- **Admin Middleware:** `checkAdmin` middleware for admin routes
- **Error Handling:** Generic error messages to prevent information leakage
- **Input Sanitization:** All user inputs validated and sanitized

### 6.6 Payment Security
- **Razorpay Integration:** Secure payment gateway
- **Verification Codes:** Unique codes for manual payment verification
- **Transaction Records:** Complete audit trail
- **Payment Status Tracking:** Secure status management

---

## 7. API Documentation

### 7.1 Authentication Endpoints

#### POST `/api/signup`
Register a new user account.
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "profileType": "patient"
}
```

#### POST `/api/login`
Authenticate user and return user data.
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "profileType": "patient"
}
```

#### POST `/api/verify-otp`
Verify OTP for account activation.
**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

### 7.2 Appointment Endpoints

#### GET `/api/appointments`
Get all appointments for the logged-in user.

#### POST `/api/appointments/book`
Book a new appointment.
**Request Body:**
```json
{
  "doctorId": 1,
  "date": "2025-12-10",
  "time": "10:00:00",
  "reason": "General checkup",
  "appointmentType": "in_person"
}
```

#### PUT `/api/appointments/:appointmentId/reschedule`
Reschedule an appointment.

#### DELETE `/api/appointments/:appointmentId`
Cancel an appointment.

#### POST `/api/appointments/:appointmentId/set-reminder`
Set a follow-up reminder for an appointment.

### 7.3 Doctor Endpoints

#### GET `/api/doctors`
Get list of all doctors.

#### GET `/api/doctor/:doctorId/schedule`
Get doctor's appointment schedule.

#### GET `/api/doctor/:doctorId/appointments`
Get all appointments for a doctor.

#### PUT `/api/doctor/:doctorId/update`
Update doctor profile.

#### PUT `/api/doctor/:doctorId/change-password`
Change doctor password.

#### GET `/api/doctor/:doctorId/payment-settings`
Get doctor payment settings.

#### POST `/api/doctor/:doctorId/payment-settings`
Update doctor payment settings.

### 7.4 Payment Endpoints

#### POST `/api/payments/create`
Create a payment record.

#### POST `/api/payments/verify`
Verify a payment.

#### GET `/api/payments/patient/:patientId`
Get payment history for a patient.

#### GET `/api/payments/doctor/:doctorId`
Get payment history for a doctor.

### 7.5 Prescription Endpoints

#### POST `/api/prescriptions`
Create or update a prescription.

#### GET `/api/prescriptions/appointment/:appointmentId`
Get prescription for an appointment.

#### GET `/api/prescriptions/patient/:patientId`
Get all prescriptions for a patient.

### 7.6 Chat Endpoints

#### POST `/api/chat/messages`
Send a chat message.

#### GET `/api/chat/messages/:appointmentId`
Get chat messages for an appointment.

#### PUT `/api/chat/messages/:appointmentId/read`
Mark messages as read.

### 7.7 Admin Endpoints

#### GET `/api/admin/contact-submissions`
Get all contact submissions (Admin only).

#### GET `/api/admin/contact-submissions/:id`
Get specific contact submission (Admin only).

#### PUT `/api/admin/contact-submissions/:id/status`
Update contact submission status (Admin only).

### 7.8 Contact Endpoint

#### POST `/api/contact`
Submit contact form.

---

## 8. User Roles and Access Control

### 8.1 Patient Role
**Access:**
- View and edit own profile
- Book appointments with doctors
- View own appointments
- Access own prescriptions
- View payment history
- Chat with doctors for online appointments
- Upload medical records (frontend)

**Restrictions:**
- Cannot access doctor dashboards
- Cannot view other patients' data
- Cannot manage appointments of other users

### 8.2 Doctor Role
**Access:**
- View and edit own profile
- View all own appointments
- Set follow-up reminders
- Create prescriptions
- Configure payment settings
- View payment dashboard
- Chat with patients
- Access patient records

**Restrictions:**
- Cannot book appointments
- Cannot access admin features
- Cannot modify other doctors' data

### 8.3 Admin Role
**Access:**
- Manage contact form submissions
- View submission status
- Update submission status
- Access admin dashboard

**Restrictions:**
- Cannot access patient/doctor dashboards
- Cannot modify user accounts (via UI)

---

## 9. Deployment and Configuration

### 9.1 Environment Setup

#### 9.1.1 Required Environment Variables
Create a `.env` file in the `server/` directory:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=healthsync

# Email Configuration (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@healthsync.com

# Razorpay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

#### 9.1.2 Database Setup
1. Create MySQL database:
```sql
CREATE DATABASE healthsync;
```

2. Run schema file:
```bash
mysql -u root -p healthsync < server/schema.sql
```

3. Or use the automatic table creation (tables are created automatically on server start)

#### 9.1.3 Server Installation
```bash
cd server
npm install
node index.js
```

### 9.2 Admin Account Creation
```bash
cd server
node create-admin.js
```

Follow the interactive prompts to create an admin account.

### 9.3 File Storage
- Uploads are stored in the `uploads/` directory
- Directory is created automatically if it doesn't exist
- Files are served statically at `/uploads/` endpoint

### 9.4 Email Configuration
- Configure SMTP settings in `.env` file
- For Gmail, use App Password (not regular password)
- Test email configuration using `server/test-email.js`

---

## 10. Key Features Implementation Details

### 10.1 Follow-up Reminder System
**Implementation:**
- Doctors can set reminders for follow-up appointments (1-15 days)
- First email sent immediately when reminder is set
- Server-side cron job runs hourly to check for reminders due tomorrow
- Second email sent 1 day before follow-up date
- Reminders stored in `appointment_reminders` table

**Cron Job Logic:**
```javascript
setInterval(async () => {
  // Check for reminders due tomorrow
  // Send second reminder emails
}, 3600000); // Every hour
```

### 10.2 Prescription Management
**Implementation:**
- Doctors can add prescriptions for previous appointments
- Prescriptions include image upload and remarks
- Prescriptions automatically visible to patients
- Linked to specific appointments for context

### 10.3 Payment Integration
**Implementation:**
- Razorpay integration for card payments
- QR code generation for QR payments
- Manual payment verification with codes
- Payment status tracking and history

### 10.4 Date/Time Handling
**Implementation:**
- Robust date parsing to handle timezone issues
- Appointment categorization (upcoming vs. previous)
- Local timezone comparison for accurate filtering

---

## 11. Testing and Quality Assurance

### 11.1 Testing Approach
- **Manual Testing:** All features tested manually
- **Error Handling:** Comprehensive try-catch blocks
- **Input Validation:** Server-side validation for all inputs
- **Edge Cases:** Handled timezone issues, missing data, etc.

### 11.2 Known Issues and Solutions
- **Timezone Issues:** Resolved with robust date parsing
- **Payment Defaults:** Fixed to require payment for new doctors
- **Profile Updates:** Handled cases where doctor records don't exist

---

## 12. Future Enhancements

### 12.1 Planned Features
1. **Video Consultations:** WebRTC integration for video calls
2. **Medical Records Backend:** Full backend support for medical records
3. **SMS Notifications:** SMS reminders via AWS SNS
4. **Advanced Analytics:** Dashboard analytics for doctors
5. **Mobile App:** React Native mobile application
6. **Cloud Migration:** AWS deployment (S3, RDS, Lambda, SES)

### 12.2 Scalability Improvements
1. **Database Optimization:** Indexing and query optimization
2. **Caching:** Redis caching for frequently accessed data
3. **Load Balancing:** Multiple server instances
4. **CDN Integration:** Content delivery network for static assets

### 12.3 Security Enhancements
1. **JWT Tokens:** Token-based authentication
2. **HTTPS:** SSL/TLS encryption
3. **Rate Limiting:** API rate limiting
4. **Audit Logging:** Comprehensive audit trails

---

## 13. Project Statistics

### 13.1 Code Metrics
- **Total API Endpoints:** 45+
- **Database Tables:** 12+
- **Frontend Pages:** 15+
- **Lines of Code:** ~3,600+ (backend), ~5,000+ (frontend)

### 13.2 Features Count
- **User Roles:** 3 (Patient, Doctor, Admin)
- **Appointment Types:** 2 (In-person, Online)
- **Payment Methods:** 4 (QR, Card, Bank Transfer, Cash)
- **Email Types:** 4 (OTP, Password Reset, Contact, Reminders)

---

## 14. Conclusion

HealthSync is a comprehensive healthcare management platform that successfully bridges the gap between patients and healthcare providers. The system provides a robust foundation for appointment management, communication, prescription handling, and payment processing.

### 14.1 Key Achievements
✅ **Complete User Management:** Multi-role authentication and authorization  
✅ **Appointment System:** Full CRUD operations with conflict prevention  
✅ **Payment Integration:** Multiple payment methods with verification  
✅ **Communication:** Real-time chat system  
✅ **Prescription Management:** Digital prescription system  
✅ **Reminder System:** Automated follow-up reminders  
✅ **Admin Dashboard:** Contact management system  
✅ **Security:** Comprehensive security measures  

### 14.2 Production Readiness
The application is **production-ready** for local/on-premise deployment. For cloud deployment, migration to AWS services (S3, RDS, Lambda, SES) is recommended.

### 14.3 Maintenance
- Regular database backups recommended
- Monitor server logs for errors
- Update dependencies regularly
- Review security measures periodically

---

## 15. Contact and Support

For technical support or questions regarding the HealthSync project:
- **Email:** healthsync0001@gmail.com
- **Documentation:** See individual README files in the project directory

---

**Report Generated:** December 2025  
**Project Version:** 1.0.0  
**Status:** Production Ready

---

*This report provides a comprehensive overview of the HealthSync project. For detailed implementation guides, refer to the individual documentation files in the project directory.*



