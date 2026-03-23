# Symptom Checker Setup Guide

## Issue: "API endpoint not found"

If you're getting this error, follow these steps:

### Step 1: Restart Your Server

**This is the most common cause!** The server needs to be restarted to register the new endpoint.

1. Stop your server (Ctrl+C in the terminal)
2. Restart it:
   ```bash
   cd server
   npm start
   ```

### Step 2: Verify the Endpoint is Registered

After restarting, you should see the server start message:
```
Server listening on 3001
```

### Step 3: Test the Endpoint

You can test if the endpoint is working by visiting:
```
http://localhost:3001/api/symptoms/test
```

This should return: `{"message":"Symptom API is working!"}`

If this works, then the main endpoint should also work:
```
POST http://localhost:3001/api/symptoms/analyze
```

### Step 4: Check Browser Console

Open your browser's developer console (F12) and check:
1. **Network tab** - See if the request is being made
2. **Console tab** - Check for any JavaScript errors
3. Look for the exact error message

### Common Issues:

1. **Server not restarted** → Restart the server
2. **Wrong port** → Make sure server is on port 3001
3. **CORS error** → Should be handled, but check server logs
4. **404 error** → Server needs restart or route not registered

### Verify Route is in Server

The endpoint should be at line ~957 in `server/index.js`:
```javascript
app.post('/api/symptoms/analyze', [
  body('symptoms').notEmpty().trim().isLength({ min: 3 }),
], async (req, res) => {
  // ... endpoint code
});
```

### Quick Test

Try this in your browser console on the symptom checker page:
```javascript
fetch('http://localhost:3001/api/symptoms/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ symptoms: 'cough and fever' })
})
.then(r => r.json())
.then(console.log)
.catch(console.error);
```

This will help identify if it's a frontend or backend issue.







