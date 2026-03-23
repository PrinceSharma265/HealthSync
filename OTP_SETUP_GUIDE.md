# OTP-Based Signup Setup Guide

## Overview
The HealthSync signup system now uses OTP (One-Time Password) verification via email instead of password-based signup. Users receive a 6-digit code via email to complete their account creation.

## Database Setup

### 1. Run the Database Migration
Execute the SQL file to create the `signup_otps` table:

```bash
mysql -u root -p healthsync < server/signup-otp-schema.sql
```

Or manually run the SQL in your MySQL client:
```sql
USE healthsync;
SOURCE server/signup-otp-schema.sql;
```

## Email Service Configuration

### Option 1: Gmail SMTP (Recommended for Development)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Copy the 16-character password

3. **Create `.env` file** in the `server` directory:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_db_password
DB_NAME=healthsync

# Email Configuration (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
EMAIL_FROM=your-email@gmail.com
```

### Option 2: Outlook/Hotmail SMTP

```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
EMAIL_FROM=your-email@outlook.com
```

### Option 3: Custom SMTP Server

```env
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-username
SMTP_PASS=your-password
EMAIL_FROM=noreply@yourdomain.com
```

## Testing Email Configuration

1. **Start the server**:
```bash
cd server
npm start
```

2. **Test email service** (optional - you can add a test endpoint):
The email service will be tested automatically when you try to sign up.

## How It Works

### Signup Flow:
1. User fills signup form (no password field)
2. User clicks "Send Verification Code"
3. System generates 6-digit OTP
4. OTP is hashed and stored in database
5. Email with OTP is sent to user
6. User is redirected to OTP verification page
7. User enters 6-digit OTP
8. System verifies OTP and creates account
9. OTP hash becomes the account password
10. User is redirected to dashboard

### Security Features:
- ✅ OTP expires in 10 minutes
- ✅ Maximum 5 verification attempts per OTP
- ✅ Rate limiting: 1 OTP per 2 minutes per email
- ✅ OTPs are hashed before storage
- ✅ Previous OTPs are invalidated when new one is requested
- ✅ Automatic cleanup of expired OTPs

## API Endpoints

### Request OTP
```
POST /api/signup/request-otp
Body: {
  email: "user@example.com",
  firstName: "John",
  lastName: "Doe",
  phone: "1234567890",
  profileType: "patient",
  gender: "male",
  age: 25
}
```

### Verify OTP
```
POST /api/signup/verify-otp
Body: {
  email: "user@example.com",
  otp: "123456"
}
```

### Resend OTP
```
POST /api/signup/resend-otp
Body: {
  email: "user@example.com"
}
```

## Troubleshooting

### Email Not Sending

1. **Check SMTP credentials** in `.env` file
2. **Verify Gmail App Password** (if using Gmail)
3. **Check server logs** for error messages
4. **Test SMTP connection** manually
5. **Check spam folder** - emails might be filtered

### OTP Not Working

1. **Check database** - ensure `signup_otps` table exists
2. **Verify OTP expiration** - OTPs expire after 10 minutes
3. **Check attempt count** - max 5 attempts per OTP
4. **Check server logs** for verification errors

### Common Issues

**Issue**: "Failed to send verification email"
- **Solution**: Check email configuration in `.env` file
- Verify SMTP credentials are correct
- For Gmail, ensure App Password is used (not regular password)

**Issue**: "OTP expired"
- **Solution**: Request a new OTP using the "Resend" button

**Issue**: "Too many verification attempts"
- **Solution**: Request a new OTP

**Issue**: "Email already exists"
- **Solution**: User should login instead of signing up

## Production Deployment

### For AWS Deployment (Future):
1. Replace SMTP with AWS SES
2. Update `emailService.js` to use SES
3. Configure SES domain/email verification
4. Update environment variables

### Email Service Migration:
The email service is designed to be easily migrated to AWS SES:
- Change `EMAIL_SERVICE=ses` in `.env`
- Configure AWS credentials
- Update `emailService.js` to use AWS SDK

## Notes

- OTPs are stored temporarily and automatically cleaned up
- The OTP hash becomes the user's password (they can change it later)
- Email templates are HTML-formatted for better appearance
- All OTPs are cryptographically secure (using crypto.randomInt)

## Support

For issues or questions:
1. Check server logs for detailed error messages
2. Verify database connection
3. Test email configuration separately
4. Check browser console for frontend errors







