# HealthSync 🏥

*Your Health, Our Priority - Smart Healthcare Management Platform*

## 📋 Project Description

HealthSync is a comprehensive healthcare management application designed to empower users with intelligent health monitoring, data tracking, and proactive health insights. The platform addresses the growing need for accessible, user-friendly health management tools in an era where personal health data is increasingly important.

### 🎯 The Problem It Solves
Traditional healthcare systems often lack integration and real-time monitoring capabilities. Patients struggle with fragmented health records, delayed insights, and limited access to personalized health recommendations. HealthSync bridges this gap by providing a centralized platform where users can track their health metrics, receive timely alerts, and access AI-powered suggestions for better health outcomes.

### 👥 Target Users
- **Patients**: Individuals seeking to monitor their health proactively
- **Healthcare Providers**: Doctors and nurses who need efficient patient data management
- **Health Enthusiasts**: Users interested in wellness tracking and preventive care
- **Families**: Caregivers managing health data for family members

### 🎯 Key Objectives
- Provide seamless health data tracking and visualization
- Enable early detection of potential health issues through smart analytics
- Deliver personalized health insights using AI and machine learning
- Ensure secure, compliant data management with user privacy protection
- Create an intuitive, accessible platform for users of all technical levels

## ✨ Features

### 🏃‍♂️ Health Tracking & Monitoring
Users can log and track various health metrics including vital signs, symptoms, medications, and lifestyle factors. The system provides comprehensive dashboards for visualizing health trends over time.

### 📊 Analytics Dashboard
Interactive dashboards display health data through charts, graphs, and trend analysis. Users can view historical data, set health goals, and monitor progress towards wellness objectives.

### 🚨 Smart Alerts & Notifications
The platform sends intelligent alerts for medication reminders, appointment schedules, abnormal health readings, and preventive care check-ups based on user data and health profiles.

### 🤖 AI-Powered Symptom Checker
An advanced symptom analysis tool that helps users understand potential health conditions based on reported symptoms. It provides preliminary insights and recommends appropriate next steps.

### 👤 User Authentication & Profiles
Secure user registration and login system with role-based access (patients, doctors, admins). Users can create detailed health profiles with medical history and preferences.

### 💳 Payment Integration
Integrated payment system for handling medical consultations, premium features, and healthcare services with support for multiple payment methods.

### 📧 Email Notifications & OTP
Automated email system for account verification, password resets, appointment confirmations, and health alerts using secure OTP (One-Time Password) verification.

### 📱 Responsive Design
Fully responsive web application that works seamlessly across desktop, tablet, and mobile devices, ensuring accessibility anywhere.

## 🛠️ Tech Stack

### Frontend
- **HTML5**: Semantic markup for web pages
- **CSS3**: Styling with responsive design principles
- **JavaScript (ES6+)**: Client-side interactivity and DOM manipulation
- **Font Awesome**: Icon library for enhanced UI elements

### Backend
- **Node.js**: JavaScript runtime for server-side development
- **Express.js**: Web application framework for building RESTful APIs
- **bcryptjs**: Password hashing for secure authentication
- **express-validator**: Input validation and sanitization
- **CORS**: Cross-origin resource sharing for API access

### Database & Storage
- **MySQL**: Relational database for structured data storage (with mock server fallback)
- **In-memory Storage**: Mock database for development and testing
- **File Upload**: Multer for handling file uploads (profile pictures, medical documents)

### Tools & Services
- **Nodemailer**: Email service for notifications and OTP delivery
- **QRCode**: QR code generation for secure access
- **Razorpay**: Payment gateway integration
- **JWT**: JSON Web Tokens for session management

### Development Tools
- **Git**: Version control system
- **VS Code**: Integrated development environment
- **Postman**: API testing and documentation
- **Browser Developer Tools**: Debugging and testing

## 📁 Project Structure

```
HealthSync-Website/
├── index.html                 # Main landing page with hero section, features, and contact form
├── login.html                 # User login page with authentication forms
├── signup.html                # User registration page with profile type selection
├── verify-otp.html            # OTP verification page for email confirmation
├── patient.html               # Patient dashboard for health tracking and records
├── doctor.html                # Doctor dashboard for patient management
├── admin-contact.html         # Admin interface for managing contact inquiries
├── payment.html               # Payment processing page with Razorpay integration
├── symptom-checker.html       # AI-powered symptom analysis interface
├── add-records.html           # Form for adding health records and medical data
├── doctor-patient-records.html # Interface for viewing patient-doctor interactions
├── doctor-profile.html        # Doctor profile management and settings
├── patient-account.html       # Patient account settings and profile management
├── payment-dashboard.html     # Payment history and transaction management
├── book-appointment.html      # Appointment booking system
├── forgot-password.html       # Password reset functionality
├── reset-password.html        # Password reset confirmation page
├── chat.html                  # Real-time chat system for patient-doctor communication
├── animations.js              # CSS animations and transitions
├── script.js                  # Main JavaScript file for frontend interactions
├── login.js                   # Login page functionality and API calls
├── signup.js                  # Signup process and form validation
├── verify-otp.js              # OTP verification logic
├── patient.js                 # Patient dashboard JavaScript
├── doctor.js                  # Doctor dashboard functionality
├── payment.js                 # Payment processing and Razorpay integration
├── symptom-checker.js         # Symptom analysis algorithms and API calls
├── add-records.js             # Health record management scripts
├── doctor-patient-records.js  # Patient record viewing and management
├── doctor-profile.js          # Doctor profile update functionality
├── patient-account.js         # Patient account management
├── payment-dashboard.js       # Payment dashboard interactions
├── book-appointment.js        # Appointment booking logic
├── forgot-password.js         # Password reset workflow
├── reset-password.js          # Password reset confirmation
├── chat.js                    # Chat system implementation
├── admin-contact.js           # Admin contact management
├── back-button.js             # Navigation back button functionality
├── auth-utils.js              # Authentication utility functions
├── check-database.js          # Database connection and health checks
├── debug-payments.js          # Payment debugging utilities
├── fix-payment-settings.js    # Payment configuration fixes
├── install-payment-deps.js    # Payment dependency installation
├── test-appointment-payment.js # Appointment payment testing
├── test-enhanced-payment.js   # Enhanced payment system testing
├── test-payment.js            # Basic payment functionality tests
├── test-server-logs.js        # Server log analysis and testing
├── styles.css                 # Main stylesheet with responsive design
├── HealthSync-Website/
│   └── payment.js             # Additional payment processing scripts
├── server/
│   ├── index.js               # Main server entry point (Express app)
│   ├── mock-server.js         # Mock API server for development
│   ├── emailService.js        # Email sending service with Nodemailer
│   ├── package.json           # Node.js dependencies and scripts
│   ├── schema.sql             # Database schema definitions
│   ├── update-database.js     # Database migration scripts
│   ├── update-database.sql    # SQL update scripts
│   ├── update-schema.js       # Schema update utilities
│   ├── update-payment-tables.js # Payment table modifications
│   ├── add-date-of-birth-column.js # Database column additions
│   ├── add-profile-picture-column.js # Profile picture column management
│   ├── add-unpaid-payment-status.js # Payment status updates
│   ├── create-admin.js        # Admin user creation scripts
│   ├── create-otp-table.js    # OTP table creation
│   ├── create-password-reset-table.js # Password reset table setup
│   ├── reset-doctor-password.js # Doctor password reset utilities
│   ├── get-doctor-credentials.js # Doctor credential retrieval
│   ├── check-env-format.js    # Environment variable validation
│   ├── check-password-hash.js # Password hashing verification
│   ├── fix-env.js             # Environment configuration fixes
│   ├── recreate-env.js        # Environment recreation scripts
│   ├── quick-env-test.js      # Environment testing utilities
│   ├── test-email.js          # Email service testing
│   ├── start-server.ps1       # PowerShell server startup script
│   ├── start-server.bat       # Windows batch server startup
│   ├── frontend-server.js     # Static file serving server
│   ├── COMPLETE_ENV_EXAMPLE.txt # Environment configuration example
│   ├── EMAIL_CONFIG_TEMPLATE.txt # Email configuration template
│   └── uploads/               # File upload directory
├── AI_SYMPTOM_CHECKER_QUICK_REFERENCE.md # Symptom checker documentation
├── AI_SYMPTOM_CHECKER_TECHNICAL_DOCUMENTATION.md # Technical details
├── AI_SYMPTOM_CHECKER_VISUAL_EXPLANATION.md # Visual guides
├── OTP_SETUP_GUIDE.md         # OTP setup instructions
├── PASSWORD_RESET_SETUP.md    # Password reset configuration
├── PAYMENT_SYSTEM_README.md   # Payment system documentation
├── PROJECT_COMPLETION_ASSESSMENT.md # Project status assessment
├── PROJECT_REPORT.md          # Comprehensive project report
├── QUICK_EMAIL_SETUP.md       # Email setup quick guide
├── QUICK_FIX_PASSWORD_RESET.md # Password reset fixes
├── RUN_HEALTHSYNC.md          # Quick start guide
├── SYMPTOM_CHECKER_SETUP.md   # Symptom checker setup
├── TESTING_GUIDE.md           # Testing procedures
├── project-architecture.md    # System architecture documentation
├── dataflow-diagram.md        # Data flow visualization
├── sequence-diagram.md        # System sequence diagrams
├── use-case-diagram.md        # Use case documentation
└── README.md                  # This file
```

### 📂 Detailed Folder/File Explanations

#### Root Level Files
- **HTML Files**: Static web pages for different application sections (login, signup, dashboards, etc.)
- **JavaScript Files**: Client-side logic for each page's functionality
- **CSS File**: Global stylesheets for consistent UI/UX
- **Markdown Files**: Documentation, guides, and project reports
- **Test Files**: Scripts for testing various system components

#### server/ Directory
- **index.js**: Main Express server configuration with middleware, routes, and database connections
- **mock-server.js**: Development server with in-memory data storage for testing without database setup
- **emailService.js**: Handles email sending for notifications, OTP, and password resets
- **Database Scripts**: SQL files and JavaScript utilities for database schema management and migrations
- **Configuration Files**: Environment setup, email templates, and server startup scripts

#### uploads/ Directory
- Stores user-uploaded files like profile pictures and medical documents

## 🔄 How It Works

### 1. User Registration & Authentication
Users start by selecting their profile type (Patient/Doctor) and registering with basic information. The system sends an OTP to their email for verification. Upon successful verification, user accounts are created with secure password hashing.

### 2. Data Collection & Processing
Users input health data through various forms (vital signs, symptoms, medications). This data is validated, sanitized, and stored securely in the database with proper encryption.

### 3. Analytics & Insights Generation
The system processes collected data using algorithms to generate health insights, trends, and recommendations. AI components analyze patterns to detect potential health issues.

### 4. Alert System & Notifications
Based on user data and predefined health thresholds, the system triggers alerts via email or in-app notifications. Medication reminders and appointment notifications are automated.

### 5. Dashboard Visualization
Processed data is presented through interactive dashboards with charts and graphs. Users can view historical trends, set goals, and track progress.

### 6. Payment & Service Integration
For premium features or consultations, users can make payments through integrated gateways. The system handles transaction processing and provides receipts.

### Data Flow Architecture
```
User Input → Frontend Validation → API Request → Server Processing → Database Storage → Analytics Engine → Insights Generation → User Dashboard → Notifications/Alerts
```

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v16 or higher) - JavaScript runtime
- **npm** or **yarn** - Package manager
- **MySQL** (optional for production, mock server available for development)
- **Git** - Version control system
- **Web Browser** - Modern browser with JavaScript enabled

### Step-by-Step Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/healthsync.git
   cd healthsync
   ```

2. **Install Backend Dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Environment Configuration**
   - Copy `COMPLETE_ENV_EXAMPLE.txt` to `.env`
   - Fill in your configuration values (database credentials, email settings, API keys)

4. **Database Setup** (Optional - skip for mock server)
   ```bash
   # Import schema
   mysql -u username -p database_name < schema.sql
   
   # Run migrations
   node update-database.js
   ```

5. **Start the Application**
   
   **Option A: Mock Server (Recommended for development)**
   ```bash
   # Start mock API server
   node mock-server.js
   
   # In another terminal, start frontend server
   node frontend-server.js
   ```
   
   **Option B: Full Server**
   ```bash
   # Start main server
   npm run dev
   ```

6. **Access the Application**
   - Open your browser and navigate to `http://localhost:3000`
   - The application will be running with full functionality

### Troubleshooting
- If ports 3000 or 3003 are in use, modify the port settings in the server files
- Ensure all environment variables are properly configured
- Check server logs for detailed error messages

## 📖 Usage

### For New Users
1. **Visit the Homepage**: Navigate to `http://localhost:3000` to see the landing page
2. **Sign Up**: Click "Sign Up" and choose your profile type (Patient or Doctor)
3. **Verify Email**: Enter the OTP sent to your email to complete registration
4. **Set Up Profile**: Add personal and health information to your profile

### For Existing Users
1. **Login**: Use your email and password to access your account
2. **Dashboard**: View your health dashboard with metrics and insights
3. **Add Records**: Log health data, symptoms, or book appointments
4. **Monitor Health**: Check analytics, receive alerts, and track progress

### Example Workflow: Health Monitoring
1. User logs daily health metrics (blood pressure, weight, symptoms)
2. System analyzes data and generates trend reports
3. AI engine checks for abnormal patterns and sends alerts if needed
4. User receives personalized health recommendations
5. Doctor can access patient data for consultations

## 🔗 API Endpoints

### Authentication Endpoints
- `POST /api/signup` - User registration
- `POST /api/signup/request-otp` - Request OTP for signup
- `POST /api/signup/verify-otp` - Verify OTP and create account
- `POST /api/login` - User login
- `GET /api/logout` - User logout

### Health Data Endpoints
- `GET /api/appointments/:userId` - Get user appointments
- `POST /api/records` - Add health records
- `GET /api/records/:userId` - Get user health records
- `POST /api/symptom-check` - Analyze symptoms with AI

### Payment Endpoints
- `POST /api/payment/create` - Create payment order
- `POST /api/payment/verify` - Verify payment completion
- `GET /api/payment/history/:userId` - Get payment history

### Communication Endpoints
- `POST /api/contact` - Submit contact form
- `GET /api/doctors` - Get available doctors
- `POST /api/appointments/book` - Book appointment

### Admin Endpoints
- `GET /api/admin/contacts` - View contact inquiries
- `POST /api/admin/users` - Manage user accounts

## 🚀 Future Enhancements

### 🤖 AI Doctor Suggestions
- Implement machine learning models for personalized health recommendations
- Integrate with medical databases for evidence-based suggestions
- Add predictive analytics for disease prevention

### 📹 Telemedicine Integration
- Video calling functionality for remote consultations
- Secure, HIPAA-compliant communication channels
- Appointment scheduling with video conference links

### 📈 Advanced Health Analytics
- Real-time health monitoring with wearable device integration
- Advanced data visualization with predictive modeling
- Comparative analytics against population health data

### ☁️ SaaS Model & Subscription System
- Multi-tier subscription plans (Basic, Premium, Enterprise)
- Usage-based billing and feature access control
- API access for third-party integrations

### 🔒 Enhanced Security Features
- Two-factor authentication (2FA) beyond OTP
- End-to-end encryption for sensitive health data
- Blockchain-based health record verification

### 🌐 Multi-Language Support
- Localization for multiple languages and regions
- Cultural adaptation for health recommendations
- International compliance with various healthcare regulations

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help improve HealthSync:

### Getting Started
1. Fork the repository on GitHub
2. Clone your forked repository locally
3. Create a new branch for your feature or bug fix

### Development Guidelines
- Follow the existing code style and structure
- Write clear, concise commit messages
- Add tests for new features and bug fixes
- Update documentation for any changes

### Code Standards
- Use ES6+ JavaScript features
- Follow consistent naming conventions
- Add JSDoc comments for functions and classes
- Ensure responsive design for all new UI components

### Testing
- Test your changes across different browsers
- Verify API endpoints with Postman or similar tools
- Run existing test suites before submitting PRs

### Submitting Changes
1. Ensure all tests pass
2. Update the README if needed
3. Create a pull request with a detailed description
4. Wait for code review and address any feedback

### Reporting Issues
- Use GitHub Issues for bug reports and feature requests
- Provide detailed steps to reproduce bugs
- Include browser/console logs when applicable

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**HealthSync** - Empowering healthier lives through technology. 🏥✨

For questions or support, please contact us at healthsync0001@gmail.com