# Password Reset Setup Guide

## Overview
The forgot password feature has been implemented with OTP-based verification. Users can request a password reset, receive an OTP via email, verify it, and set a new password.

## Database Setup

### 1. Create the Password Reset OTP Table

Run the SQL file to create the `password_reset_otps` table:

```bash
mysql -u root -p healthsync < server/password-reset-otp-schema.sql
```

Or manually run the SQL in your MySQL client:
```sql
USE healthsync;
SOURCE server/password-reset-otp-schema.sql;
```

The table will store temporary OTPs for password reset verification.

## How It Works

### Password Reset Flow:
1. User clicks "Forgot Password?" on login page
2. User enters their email address
3. System sends 6-digit OTP to email
4. User is redirected to reset password page
5. User enters OTP and new password
6. System verifies OTP and updates password
7. User is redirected to login page

### Security Features:
- ✅ OTP expires in 10 minutes
- ✅ Maximum 5 verification attempts per OTP
- ✅ Rate limiting: 1 OTP per 2 minutes per email
- ✅ OTPs are hashed before storage
- ✅ Previous OTPs are invalidated when new one is requested
- ✅ Email existence is not revealed (security best practice)

## API Endpoints

### Request Password Reset OTP
```
POST /api/forgot-password/request-otp
Body: {
  email: "user@example.com"
}
```

### Verify OTP
```
POST /api/forgot-password/verify-otp
Body: {
  email: "user@example.com",
  otp: "123456"
}
```

### Reset Password
```
POST /api/forgot-password/reset
Body: {
  email: "user@example.com",
  otp: "123456",
  newPassword: "newpassword123"
}
```

### Resend OTP
```
POST /api/forgot-password/resend-otp
Body: {
  email: "user@example.com"
}
```

## Frontend Pages

1. **forgot-password.html** - User enters email to request password reset
2. **reset-password.html** - User verifies OTP and sets new password

## Testing

1. **Start the server:**
   ```bash
   cd server
   npm start
   ```

2. **Test the flow:**
   - Go to login page
   - Click "Forgot Password?"
   - Enter a registered email
   - Check email for OTP
   - Enter OTP and new password
   - Login with new password

## Email Configuration

The password reset feature uses the same email service as signup OTP. Make sure your email is configured in `.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
```

See `OTP_SETUP_GUIDE.md` for detailed email setup instructions.

## Troubleshooting

### OTP Not Received
- Check email configuration in `.env` file
- Verify email is in spam folder
- Check server logs for errors
- Ensure database table exists

### Invalid OTP Error
- OTP expires after 10 minutes
- Maximum 5 attempts per OTP
- Request a new OTP if expired

### Password Reset Fails
- Ensure OTP is verified before resetting password
- Password must be at least 6 characters
- Check server logs for detailed errors

## Notes

- OTPs are automatically cleaned up after expiration
- Used OTPs are deleted after successful password reset
- The system doesn't reveal if an email exists (security best practice)
- All OTPs are cryptographically secure (using crypto.randomInt)







