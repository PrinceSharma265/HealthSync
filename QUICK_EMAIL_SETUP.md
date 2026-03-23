# Quick Email Setup - Fix "Failed to send verification code"

## Problem
The error "Failed to send verification code" occurs because the email service is not configured.

## Solution - 3 Steps

### Step 1: Create `.env` file
Create a file named `.env` in the `server` directory (same folder as `index.js`)

### Step 2: Add Email Configuration

**For Gmail (Recommended):**

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password:**
   - Go to: https://myaccount.google.com/security
   - Click "2-Step Verification" → "App passwords"
   - Select "Mail" and "Other (Custom name)"
   - Enter "HealthSync" as the name
   - Click "Generate"
   - **Copy the 16-character password** (it looks like: `abcd efgh ijkl mnop`)

3. **Add to `.env` file:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
EMAIL_FROM=your-email@gmail.com
```

**Important:** 
- Use the **App Password** (16 characters), NOT your regular Gmail password
- Remove spaces from the app password when pasting

### Step 3: Test Configuration

Run the test script:
```bash
cd server
node test-email.js
```

You should see: `✅ Email configuration is valid!`

## Alternative: Outlook/Hotmail

```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-outlook-password
EMAIL_FROM=your-email@outlook.com
```

## Troubleshooting

**Still getting errors?**

1. **Check `.env` file location:** Must be in `server/` directory
2. **Check file name:** Must be exactly `.env` (not `.env.txt`)
3. **Restart server:** After creating `.env`, restart your Node.js server
4. **Check credentials:** Verify SMTP_USER and SMTP_PASS are correct
5. **For Gmail:** Make sure you're using App Password, not regular password

## Example `.env` file structure:

```
server/
  ├── index.js
  ├── .env          ← Create this file here
  ├── package.json
  └── ...
```

## After Setup

Once configured, try signing up again. The OTP should be sent to your email!







