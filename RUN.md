# 🚀 How to Run GhostSwitch

## Prerequisites

Make sure you have these installed:
- **Java 17+** → `java -version`
- **Maven** → `mvn -version`
- **Node.js 18+** → `node -version`
- **npm** → `npm -version`

---

## ⚡ Easy Way (Startup Scripts)

Open **3 separate terminals** in the project root (`d:\GhostSwitch`) and run:

**Terminal 1 — Backend:**
```powershell
.\start-backend.ps1
```

**Terminal 2 — Frontend:**
```powershell
.\start-frontend.ps1
```

**Terminal 3 — Agent:**
```powershell
.\start-agent.ps1
```

That's it! The scripts handle everything — loading env variables, installing dependencies, and pairing.

---

## 🔧 Manual Way (If Scripts Don't Work)

### Step 1: Start the Backend

```powershell
cd d:\GhostSwitch\ghostswitch-backend

$env:DB_URL='jdbc:postgresql://db.hufckanckhiboylhuudv.supabase.co:5432/postgres?sslmode=require'
$env:DB_USER='postgres'
$env:DB_PASS='!p%QWERTy#$b3KR'
$env:JWT_SECRET='404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970'

mvn spring-boot:run
```

✅ Wait for: `Started GhostSwitchApplication in XX seconds`

### Step 2: Start the Frontend

```powershell
cd d:\GhostSwitch\ghostswitch-frontend
npm run dev
```

✅ Wait for: `VITE ready in XXX ms`

### Step 3: Start the Agent

```powershell
cd d:\GhostSwitch\ghostswitch-agent
node agent.js
```

> **First time?** Run `node pairing.js` first, press Enter for the server URL, then enter the 6-digit code from the browser dashboard.

---

## Login Credentials

| Username  | Password    |
|-----------|-------------|
| testuser  | Test@1234   |

Or register a new account at http://localhost:3000/register

---

## Ports Used

| Service   | Port | URL |
|-----------|------|-----|
| Backend   | 8080 | http://localhost:8080 |
| Frontend  | 3000 | http://localhost:3000 |
| WebSocket | 8080 | ws://localhost:8080/ws |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Backend won't start | Make sure port 8080 is free: `netstat -ano \| findstr :8080` |
| Frontend won't start | Make sure port 3000 is free, or run `npm run dev -- --port 3001` |
| Agent says "not paired" | Run `node pairing.js` first |
| "Connection refused" | Start the backend before the agent |
| Expired JWT / 401 errors | Re-login at http://localhost:3000/login |
| PowerShell execution policy | Run: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
