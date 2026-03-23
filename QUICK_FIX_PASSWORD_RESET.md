# Quick Fix for Password Reset 404 Error

## The Problem
You're getting a 404 error because the database table `password_reset_otps` doesn't exist yet.

## Quick Fix (2 steps):

### Step 1: Create the Database Table
Run this command in your terminal:

```bash
mysql -u root -p healthsync < server/password-reset-otp-schema.sql
```

Or manually in MySQL:
```sql
USE healthsync;
SOURCE server/password-reset-otp-schema.sql;
```

### Step 2: Restart the Server
Stop your server (Ctrl+C) and restart it:

```bash
cd server
npm start
```

## Verify It's Working

1. Make sure the server is running on port 3001
2. Go to `http://localhost:3001/forgot-password.html`
3. Enter an email address
4. You should now get a proper response (not 404)

## If Still Getting 404:

1. **Check server is running:**
   - Look for "Server listening on 3001" in terminal
   - Try accessing `http://localhost:3001/api/health`

2. **Check database table exists:**
   ```sql
   USE healthsync;
   SHOW TABLES LIKE 'password_reset_otps';
   ```
   Should show the table.

3. **Check server logs:**
   - Look for any error messages when you try to request password reset
   - Check for "ER_NO_SUCH_TABLE" errors

## Common Issues:

- **Table doesn't exist** → Run the SQL schema file
- **Server not restarted** → Restart the server after adding routes
- **Wrong port** → Make sure server is on port 3001
- **Database connection error** → Check your .env file database credentials







