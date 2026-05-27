# 🚀 How to Run GhostSwitch

## Prerequisites

Make sure you have these installed:
- **Java 17+** → `java -version`
- **Maven** → `mvn -version`
- **Node.js 18+** → `node -version`
- **npm** → `npm -version`

---

## Step 1: Start the Backend (Spring Boot)

Open **Terminal 1** and run:

```powershell
cd d:\GhostSwitch\ghostswitch-backend

$env:DB_URL='jdbc:postgresql://db.hufckanckhiboylhuudv.supabase.co:5432/postgres?sslmode=require'
$env:DB_USER='postgres'
$env:DB_PASS='!p%QWERTy#$b3KR'
$env:JWT_SECRET='404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970'

mvn spring-boot:run
```

✅ Wait until you see: `Started GhostSwitchApplication in XX seconds`
Backend runs on **http://localhost:8080**

---

## Step 2: Start the Frontend (Vite + React)

Open **Terminal 2** and run:

```powershell
cd d:\GhostSwitch\ghostswitch-frontend
npm run dev
```

✅ Wait until you see: `VITE ready in XXX ms`
Frontend runs on **http://localhost:3000**

---

## Step 3: Start the Desktop Agent (Node.js)

### First Time — Pairing

Open **Terminal 3** and run:

```powershell
cd d:\GhostSwitch\ghostswitch-agent
node pairing.js
```

1. Press **Enter** to accept the default server URL (`http://localhost:8080`)
2. Go to http://localhost:3000 → Login → Click **"Add Device"** → **"Generate Code"**
3. Enter the 6-digit code into the agent terminal
4. Press **Enter** for the device name (uses your PC name)

### After Pairing — Run the Agent

```powershell
cd d:\GhostSwitch\ghostswitch-agent
node agent.js
```

✅ You should see: `✅ Connected to GhostSwitch backend`

---

## Quick Start (All-in-One)

You can also copy-paste this single block to start backend + frontend:

```powershell
# Terminal 1 — Backend
cd d:\GhostSwitch\ghostswitch-backend; $env:DB_URL='jdbc:postgresql://db.hufckanckhiboylhuudv.supabase.co:5432/postgres?sslmode=require'; $env:DB_USER='postgres'; $env:DB_PASS='!p%QWERTy#$b3KR'; $env:JWT_SECRET='404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970'; mvn spring-boot:run
```

```powershell
# Terminal 2 — Frontend
cd d:\GhostSwitch\ghostswitch-frontend; npm run dev
```

```powershell
# Terminal 3 — Agent
cd d:\GhostSwitch\ghostswitch-agent; node agent.js
```

---

## Login Credentials

| Username  | Password    |
|-----------|-------------|
| testuser  | Test@1234   |

Or register a new account at http://localhost:3000/register

---

## Ports Used

| Service   | Port |
|-----------|------|
| Backend   | 8080 |
| Frontend  | 3000 |
| WebSocket | 8080 (same as backend) |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Backend won't start | Make sure no other process is using port 8080: `netstat -ano \| findstr :8080` |
| Frontend won't start | Make sure port 3000 is free, or run `npm run dev -- --port 3001` |
| Agent says "not paired" | Run `node pairing.js` first to pair |
| "Connection refused" | Start the backend before the agent |
| Expired JWT / 401 errors | Re-login at http://localhost:3000/login |
