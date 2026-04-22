# Run HealthSync Locally

## Prerequisites
- Windows machine
- Node.js installed (appears installed in `C:\Program Files\nodejs`)
- MySQL running locally with a database named `healthsync`
- `.env` file configured in `server/` (already present)

## Startup steps

1. Open PowerShell in `HealthSync-Website/server`
2. Install dependencies (if not installed yet):
   ```powershell
   .\start-server.ps1 -Install
   ```
3. Start the backend server:
   ```powershell
   .\start-server.ps1
   ```
4. Open the app in your browser:
   - `http://localhost:3001`

## Alternative root start
From the repository root, you can launch the backend and open the browser with:
```powershell
.\start-healthsync.ps1
```

## Notes
- The backend serves the frontend from the parent directory.
- If the server fails, check `server/.env` and MySQL connection.
- If your MySQL schema is not created, use `server/schema.sql` or `server/signup-otp-schema.sql`.
