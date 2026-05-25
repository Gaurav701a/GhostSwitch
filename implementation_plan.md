# GhostSwitch — Remote Laptop Controller

A production-ready, modular full-stack application for remotely controlling and monitoring laptops from any browser or mobile device.

## Architecture Overview

```mermaid
graph TB
    subgraph "Client Layer"
        A["React + Vite Frontend<br/>(Browser / Mobile)"]
    end
    subgraph "Server Layer"
        B["Spring Boot Backend<br/>(REST + WebSocket)"]
        C["MySQL Database"]
    end
    subgraph "Agent Layer"
        D["Node.js Desktop Agent<br/>(Background Service)"]
    end

    A -- "REST API (JWT)" --> B
    A -- "WebSocket (STOMP)" --> B
    B --> C
    B -- "WebSocket (STOMP)" --> D
    D -- "System Commands" --> E["OS (Win/Mac/Linux)"]
```

---

## Tech Stack Decisions

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | React 18 + Vite 5 + Tailwind CSS 3 + Framer Motion | Fast HMR, utility CSS, production animations |
| Backend | Spring Boot 3.2 + Spring Security + JWT | Enterprise-grade Java stack, mature WebSocket support |
| Database | MySQL 8 | Relational, widely supported, good for structured data |
| Desktop Agent | **Node.js** (chosen over Java) | Lighter footprint, native `child_process`, faster dev cycle, cross-platform `systeminformation` library |
| Realtime | WebSocket via STOMP protocol | Bi-directional, Spring-native, topic-based routing |

---

## User Review Required

> [!IMPORTANT]
> **Tailwind CSS Version**: You requested Tailwind CSS. I'll use **Tailwind CSS v3** with PostCSS (stable, widely documented). Tailwind v4 is newer but has breaking changes. Confirm if v3 is acceptable.

> [!IMPORTANT]
> **Desktop Agent — Node.js chosen**: Node.js is significantly lighter for background system monitoring (via `systeminformation` npm package) and command execution (via `child_process`). A Java agent would require a JRE on each machine. Confirm this is acceptable.

> [!WARNING]
> **Spring Boot requires Java 17+ and Maven/Gradle**: The backend will be generated as a Maven project. You'll need JDK 17+ and Maven installed to build and run it. The plan will include a `docker-compose.yml` for the MySQL database.

> [!IMPORTANT]
> **Scope**: This is a very large project (~150+ files). I will build a **fully functional, production-structured** application with all core features wired end-to-end. Mock data will be used where a live OS agent isn't connected, but all WebSocket plumbing, JWT auth, and API contracts will be real and functional.

---

## Open Questions

> [!NOTE]
> 1. **MySQL Setup**: Should I include a `docker-compose.yml` for MySQL, or do you have a local MySQL instance? I'll default to including Docker Compose.
> 2. **Agent Auto-Start**: Should the desktop agent install as a Windows service / systemd unit, or just run as a normal Node.js process?
> 3. **Multi-device**: Should a single user be able to pair multiple laptops, or just one?

I'll proceed with sensible defaults (Docker Compose, normal process, multi-device support) unless you specify otherwise.

---

## Proposed Changes

### Phase 1: Project Scaffolding & Shared Config

#### Frontend (`ghostswitch-frontend/`)

##### [NEW] Vite + React + Tailwind project

```
ghostswitch-frontend/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env
├── .env.example
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css                  # Tailwind directives + custom theme
    ├── components/                # Shared/reusable UI components
    │   ├── ui/
    │   │   ├── Button.jsx
    │   │   ├── Card.jsx
    │   │   ├── Badge.jsx
    │   │   ├── Input.jsx
    │   │   ├── Modal.jsx
    │   │   ├── Skeleton.jsx
    │   │   ├── Toast.jsx
    │   │   └── ProgressBar.jsx
    │   ├── charts/
    │   │   ├── CpuChart.jsx
    │   │   ├── RamChart.jsx
    │   │   └── BatteryGauge.jsx
    │   └── layout/
    │       ├── Sidebar.jsx
    │       ├── TopBar.jsx
    │       ├── MobileNav.jsx
    │       └── PageWrapper.jsx
    ├── modules/
    │   ├── auth/
    │   │   ├── components/
    │   │   │   ├── LoginForm.jsx
    │   │   │   ├── RegisterForm.jsx
    │   │   │   └── AuthGuard.jsx
    │   │   ├── hooks/
    │   │   │   └── useAuth.js
    │   │   ├── services/
    │   │   │   └── authService.js
    │   │   └── pages/
    │   │       ├── LoginPage.jsx
    │   │       └── RegisterPage.jsx
    │   ├── devices/
    │   │   ├── components/
    │   │   │   ├── DeviceCard.jsx
    │   │   │   ├── DevicePairingModal.jsx
    │   │   │   ├── StatusBadge.jsx
    │   │   │   └── DeviceList.jsx
    │   │   ├── hooks/
    │   │   │   └── useDevices.js
    │   │   ├── services/
    │   │   │   └── deviceService.js
    │   │   └── pages/
    │   │       ├── DevicePairingPage.jsx
    │   │       └── DeviceMonitoringPage.jsx
    │   ├── dashboard/
    │   │   ├── components/
    │   │   │   ├── StatsGrid.jsx
    │   │   │   ├── SystemMetricCard.jsx
    │   │   │   ├── QuickActions.jsx
    │   │   │   └── ActivityFeed.jsx
    │   │   ├── hooks/
    │   │   │   └── useDashboard.js
    │   │   └── pages/
    │   │       └── DashboardPage.jsx
    │   ├── commands/
    │   │   ├── components/
    │   │   │   ├── CommandCard.jsx
    │   │   │   ├── CommandGrid.jsx
    │   │   │   ├── CustomCommandModal.jsx
    │   │   │   └── CommandFeedback.jsx
    │   │   ├── hooks/
    │   │   │   └── useCommands.js
    │   │   ├── services/
    │   │   │   └── commandService.js
    │   │   └── pages/
    │   │       └── CommandsPage.jsx
    │   ├── logs/
    │   │   ├── components/
    │   │   │   ├── LogEntry.jsx
    │   │   │   └── LogFilters.jsx
    │   │   ├── services/
    │   │   │   └── logService.js
    │   │   └── pages/
    │   │       └── ActivityLogsPage.jsx
    │   └── settings/
    │       ├── components/
    │       │   └── SettingsForm.jsx
    │       └── pages/
    │           └── SettingsPage.jsx
    ├── store/
    │   ├── authStore.js           # Zustand store for auth
    │   ├── deviceStore.js         # Zustand store for devices
    │   └── uiStore.js             # Zustand store for UI state
    ├── hooks/
    │   ├── useWebSocket.js
    │   └── useDebounce.js
    ├── services/
    │   └── api.js                 # Axios instance with interceptors
    ├── websocket/
    │   ├── wsClient.js            # STOMP client singleton
    │   └── wsEvents.js            # Event type constants
    ├── utils/
    │   ├── constants.js
    │   ├── formatters.js
    │   └── validators.js
    ├── routes/
    │   └── AppRouter.jsx
    └── layouts/
        ├── AuthLayout.jsx
        └── MainLayout.jsx
```

---

#### Backend (`ghostswitch-backend/`)

##### [NEW] Spring Boot Maven project

```
ghostswitch-backend/
├── pom.xml
├── src/main/
│   ├── java/com/ghostswitch/
│   │   ├── GhostSwitchApplication.java
│   │   ├── auth/
│   │   │   ├── controller/AuthController.java
│   │   │   ├── dto/LoginRequest.java
│   │   │   ├── dto/RegisterRequest.java
│   │   │   ├── dto/AuthResponse.java
│   │   │   ├── model/User.java
│   │   │   ├── model/Role.java
│   │   │   ├── repository/UserRepository.java
│   │   │   └── service/AuthService.java
│   │   ├── device/
│   │   │   ├── controller/DeviceController.java
│   │   │   ├── dto/DeviceDto.java
│   │   │   ├── dto/PairRequest.java
│   │   │   ├── model/Device.java
│   │   │   ├── model/DeviceStatus.java
│   │   │   ├── repository/DeviceRepository.java
│   │   │   └── service/DeviceService.java
│   │   ├── commands/
│   │   │   ├── controller/CommandController.java
│   │   │   ├── dto/CommandRequest.java
│   │   │   ├── dto/CommandResponse.java
│   │   │   ├── model/CommandLog.java
│   │   │   ├── model/CommandType.java
│   │   │   ├── repository/CommandLogRepository.java
│   │   │   └── service/CommandService.java
│   │   ├── monitoring/
│   │   │   ├── controller/MonitoringController.java
│   │   │   ├── dto/SystemStats.java
│   │   │   ├── model/MetricSnapshot.java
│   │   │   ├── repository/MetricSnapshotRepository.java
│   │   │   └── service/MonitoringService.java
│   │   ├── logs/
│   │   │   ├── controller/ActivityLogController.java
│   │   │   ├── model/ActivityLog.java
│   │   │   ├── repository/ActivityLogRepository.java
│   │   │   └── service/ActivityLogService.java
│   │   ├── websocket/
│   │   │   ├── config/WebSocketConfig.java
│   │   │   ├── controller/WsCommandController.java
│   │   │   ├── controller/WsStatusController.java
│   │   │   ├── handler/AgentSessionHandler.java
│   │   │   └── dto/WsMessage.java
│   │   ├── security/
│   │   │   ├── SecurityConfig.java
│   │   │   ├── JwtTokenProvider.java
│   │   │   ├── JwtAuthFilter.java
│   │   │   ├── UserDetailsServiceImpl.java
│   │   │   └── RateLimitFilter.java
│   │   ├── config/
│   │   │   ├── CorsConfig.java
│   │   │   └── AppConfig.java
│   │   └── common/
│   │       ├── exception/GlobalExceptionHandler.java
│   │       ├── exception/ResourceNotFoundException.java
│   │       ├── dto/ApiResponse.java
│   │       └── util/DateUtils.java
│   └── resources/
│       ├── application.yml
│       ├── application-dev.yml
│       └── schema.sql
```

---

#### Desktop Agent (`ghostswitch-agent/`)

##### [NEW] Node.js background service

```
ghostswitch-agent/
├── package.json
├── .env
├── .env.example
├── src/
│   ├── index.js                   # Entry point
│   ├── config/
│   │   └── config.js              # Environment-based config
│   ├── communication/
│   │   ├── wsClient.js            # STOMP WebSocket client
│   │   └── heartbeat.js           # Heartbeat sender
│   ├── commands/
│   │   ├── commandRouter.js       # Routes command types to handlers
│   │   ├── handlers/
│   │   │   ├── powerHandler.js    # shutdown, restart, sleep
│   │   │   ├── screenHandler.js   # lock, brightness
│   │   │   ├── volumeHandler.js   # volume control
│   │   │   ├── appHandler.js      # open applications
│   │   │   └── customHandler.js   # custom command execution
│   │   └── commandRegistry.js     # Plugin-ready command registry
│   ├── monitoring/
│   │   ├── systemStats.js         # CPU, RAM, battery, network
│   │   └── statsReporter.js       # Periodic stats push
│   ├── os/
│   │   └── platform.js            # OS abstraction layer
│   └── utils/
│       ├── logger.js
│       └── retry.js               # Auto-reconnect logic
```

---

#### Infrastructure

##### [NEW] `docker-compose.yml` (root)
- MySQL 8 container with volume persistence
- Configurable ports and credentials via `.env`

##### [NEW] `README.md` (root)
- Project overview, setup instructions, architecture diagram

---

### Phase 2: Database Schema

```sql
-- Users table
CREATE TABLE users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50) UNIQUE NOT NULL,
    email       VARCHAR(100) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    role        ENUM('USER','ADMIN') DEFAULT 'USER',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Devices table
CREATE TABLE devices (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    device_name     VARCHAR(100) NOT NULL,
    device_key      VARCHAR(64) UNIQUE NOT NULL,   -- pairing key
    os_type         VARCHAR(20),
    status          ENUM('ONLINE','OFFLINE') DEFAULT 'OFFLINE',
    last_seen       TIMESTAMP,
    ip_address      VARCHAR(45),
    paired_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Command logs
CREATE TABLE command_logs (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_id       BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    command_type    VARCHAR(50) NOT NULL,
    command_payload TEXT,
    status          ENUM('PENDING','SENT','EXECUTED','FAILED') DEFAULT 'PENDING',
    response        TEXT,
    executed_at     TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Metric snapshots (time-series for charts)
CREATE TABLE metric_snapshots (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_id       BIGINT NOT NULL,
    cpu_usage       DOUBLE,
    ram_usage       DOUBLE,
    ram_total       DOUBLE,
    battery_percent INT,
    battery_charging BOOLEAN,
    network_up      BOOLEAN,
    disk_usage      DOUBLE,
    recorded_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
);

-- Activity logs (audit trail)
CREATE TABLE activity_logs (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    device_id       BIGINT,
    action          VARCHAR(100) NOT NULL,
    details         TEXT,
    ip_address      VARCHAR(45),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

### Phase 3: API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login, returns JWT |
| POST | `/api/v1/auth/refresh` | Refresh JWT token |
| GET | `/api/v1/devices` | List user's devices |
| POST | `/api/v1/devices/pair` | Pair a new device |
| DELETE | `/api/v1/devices/{id}` | Unpair device |
| GET | `/api/v1/devices/{id}/status` | Get device status |
| POST | `/api/v1/commands/send` | Send command to device |
| GET | `/api/v1/commands/history/{deviceId}` | Command history |
| GET | `/api/v1/monitoring/{deviceId}/stats` | Latest system stats |
| GET | `/api/v1/monitoring/{deviceId}/history` | Historical metrics |
| GET | `/api/v1/logs` | Activity logs |
| GET | `/api/v1/settings` | User settings |
| PUT | `/api/v1/settings` | Update settings |

---

### Phase 4: WebSocket Architecture

```mermaid
sequenceDiagram
    participant Browser as Browser (React)
    participant Server as Spring Boot
    participant Agent as Desktop Agent

    Agent->>Server: CONNECT /ws (device-key auth)
    Server-->>Agent: CONNECTED
    
    loop Every 5s
        Agent->>Server: /app/agent.heartbeat {stats}
        Server-->>Browser: /topic/device.{id}.status {stats}
    end

    Browser->>Server: /app/command.send {type, deviceId}
    Server-->>Agent: /topic/agent.{deviceKey}.command {type, payload}
    Agent->>Server: /app/command.result {id, status, output}
    Server-->>Browser: /topic/device.{id}.command.result {status}
```

**STOMP Destinations:**

| Destination | Direction | Purpose |
|------------|-----------|---------|
| `/app/agent.heartbeat` | Agent → Server | System stats + heartbeat |
| `/app/command.send` | Browser → Server | Send command request |
| `/app/command.result` | Agent → Server | Command execution result |
| `/topic/device.{id}.status` | Server → Browser | Live device status |
| `/topic/device.{id}.command.result` | Server → Browser | Command feedback |
| `/topic/agent.{key}.command` | Server → Agent | Command to execute |

---

### Phase 5: Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as MySQL

    U->>F: Enter credentials
    F->>B: POST /api/v1/auth/login
    B->>DB: Verify user
    DB-->>B: User found
    B->>B: Generate JWT (access + refresh)
    B-->>F: {accessToken, refreshToken, user}
    F->>F: Store in Zustand + localStorage
    F->>B: Subsequent requests with Authorization: Bearer {token}
    B->>B: JwtAuthFilter validates token
    B-->>F: 200 OK / 401 Unauthorized
```

**Device Pairing Flow:**
1. User clicks "Pair New Device" → backend generates a 6-digit pairing code (valid 5 mins)
2. User enters code in the desktop agent CLI
3. Agent sends code + machine info to backend via REST
4. Backend validates code, creates device record, returns device-key
5. Agent stores device-key locally and connects via WebSocket

---

### Phase 6: UI Component Library

All shared UI components will be built with:
- **Tailwind CSS** for styling (dark theme, glassmorphism, neon accents)
- **Framer Motion** for animations
- **Consistent design tokens**: Colors (`cyan-400`, `violet-500`, `emerald-400`), border-radius, shadows

Key reusable components:
| Component | Purpose |
|-----------|---------|
| `GlassCard` | Glassmorphism container with backdrop blur |
| `NeonButton` | Glowing button with hover animation |
| `StatusBadge` | Animated online/offline indicator |
| `MetricGauge` | Radial progress for CPU/RAM/Battery |
| `AnimatedCounter` | Smooth number transitions |
| `Skeleton` | Loading placeholder |
| `Toast` | Notification system |
| `CommandCard` | Interactive command tile with feedback |
| `Sidebar` | Collapsible navigation |

---

## Build Order

I'll build in this order to ensure each layer is testable independently:

| Step | What | Files (approx) |
|------|------|----------------|
| 1 | Root config (docker-compose, README) | 3 |
| 2 | Backend: Core + Security + Auth module | 20 |
| 3 | Backend: Device + Command + Monitoring + Logs modules | 25 |
| 4 | Backend: WebSocket configuration + controllers | 8 |
| 5 | Frontend: Vite scaffold + Tailwind + design system | 15 |
| 6 | Frontend: Auth module (login/register pages) | 10 |
| 7 | Frontend: Layout (sidebar, topbar, routing) | 8 |
| 8 | Frontend: Dashboard + Device modules | 15 |
| 9 | Frontend: Commands + Logs + Settings modules | 15 |
| 10 | Frontend: WebSocket integration + realtime UI | 5 |
| 11 | Desktop Agent: Full Node.js agent | 15 |
| **Total** | | **~140 files** |

---

## Verification Plan

### Automated Tests
- `mvn clean compile` — backend compiles without errors
- `npm run build` — frontend builds without errors
- `npm run dev` — frontend runs and renders login page
- Manual browser test of all pages

### Manual Verification
- Start MySQL via `docker-compose up -d`
- Start backend via `mvn spring-boot:run`
- Start frontend via `npm run dev`
- Register a user, login, verify JWT flow
- Open dashboard, verify WebSocket connection
- Start agent, verify device appears online
- Send a command, verify execution feedback
