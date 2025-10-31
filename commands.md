# 1) Quick checks - ensure Node/npm are installed
node -v
npm -v

# 2) Backend: install deps and create .env
cd .\backend
npm install

# create a simple .env (edit values if you want)
@"
JWT_SECRET=change-me-secure
ENCRYPTION_KEY=32charslongpasswordmustbe32bytes!
PORT=4000
"@ > .env

# 3) Frontend: install deps and build production bundle
cd ..\frontend
npm install
npm run build

# 4) Back to backend and start server (serves API + built frontend)
cd ..\backend
# Run in foreground to see logs:
node server.js
# (If you prefer run in background, open a separate terminal and use Start-Process)
# Start-Process -NoNewWindow -FilePath "node" -ArgumentList "server.js"

# 5) Open the app in your browser (use one of these)
# Preferred in PowerShell:
Start-Process "http://localhost:4000"
# Or, per dev-container instruction (if $BROWSER is set):
$BROWSER http://localhost:4000

# 6) Quick API checks (use another terminal while server runs)
# Ping API
curl http://localhost:4000/api/ping

# Test register (replace test@example.com / password)
curl -X POST http://localhost:4000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{"email":"test@example.com","password":"pass1234"}'

# Test login (copy token from response; then use it to add a period)
curl -X POST http://localhost:4000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"test@example.com","password":"pass1234"}'

# Example: add a period (replace <TOKEN> and date)
curl -X POST http://localhost:4000/api/periods `
  -H "Authorization: Bearer <TOKEN>" `
  -H "Content-Type: application/json" `
  -d '{"start_date":"2025-10-31","length":5}'

# Example: get prediction
curl -H "Authorization: Bearer <TOKEN>" http://localhost:4000/api/periods/predict