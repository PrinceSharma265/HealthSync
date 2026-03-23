# HealthSync Testing Guide

## Before Testing - Clear Browser Data

**IMPORTANT:** Before testing, clear your browser's local storage to remove any old test data:

1. Open your browser's Developer Tools (F12)
2. Go to Application/Storage tab
3. Click "Local Storage" in the left sidebar
4. Delete all entries for your localhost
5. Refresh the page

## Testing Steps

### 1. Ensure Server is Running
- The server should be running on http://localhost:3001
- You should see "Server listening on 3001" in the terminal

### 2. Test Patient Signup
1. Go to http://localhost:3001/signup.html (or open signup.html directly)
2. Select "Patient" profile type
3. Fill in all required fields
4. Submit the form
5. Should redirect to patient.html

### 3. Test Patient Login
1. Go to http://localhost:3001/login.html (or open login.html directly)
2. Select "Patient" profile type
3. Enter the same credentials you used for signup
4. Should redirect to patient.html

### 4. Test Doctor Signup & Login
1. Repeat steps 2-3 but select "Doctor" profile type
2. Fill in doctor-specific fields
3. Test login with doctor credentials

## Expected Behavior

- ✅ Signup saves data to MySQL database
- ✅ Login retrieves data from MySQL database
- ✅ No more "Login failed" errors
- ✅ Proper redirects to correct homepages

## Troubleshooting

If you still get "Login failed":
1. Check if server is running (visit http://localhost:3001/api/health)
2. Clear browser local storage
3. Check browser console for error messages
4. Verify database has your account data
