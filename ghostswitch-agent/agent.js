/**
 * agent.js — GhostSwitch Desktop Agent
 *
 * Main entry point. Run with: node agent.js
 *
 * On first run (not paired): redirects user to run pairing.js first.
 * When paired: maintains a persistent STOMP/WebSocket connection to the
 * GhostSwitch backend and:
 *
 *   1. Sends a heartbeat with system stats every 5 seconds
 *      → /app/agent.heartbeat
 *
 *   2. Listens for incoming commands from the server
 *      ← /topic/agent.{deviceKey}.command
 *      → Executes via executor.js
 *      → Reports result to /app/agent.command.result
 *
 * Auto-reconnects with exponential backoff on disconnect.
 */

// Polyfill WebSocket globally — required by @stomp/stompjs in Node.js
const WebSocket = require('ws');
Object.assign(global, { WebSocket });

const { Client } = require('@stomp/stompjs');
const config     = require('./config');
const monitor    = require('./monitor');
const executor   = require('./executor');

// ── Constants ──────────────────────────────────────────────────────────────

const HEARTBEAT_INTERVAL_MS = 5000;   // Send stats every 5 seconds
const MIN_RECONNECT_DELAY   = 3000;   // Start reconnect after 3s
const MAX_RECONNECT_DELAY   = 60000;  // Cap reconnect delay at 60s

// ── State ──────────────────────────────────────────────────────────────────

let cfg             = null;
let stompClient     = null;
let heartbeatTimer  = null;
let reconnectDelay  = MIN_RECONNECT_DELAY;
let isShuttingDown  = false;

// ── Startup ────────────────────────────────────────────────────────────────

function start() {
  cfg = config.load();

  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║        GhostSwitch Agent v1.0.0          ║');
  console.log('╚══════════════════════════════════════════╝\n');

  if (!config.isPaired(cfg)) {
    console.error('❌ Agent is not paired yet!');
    console.error('   Run: node pairing.js\n');
    process.exit(1);
  }

  console.log(`  Device : ${cfg.deviceName}`);
  console.log(`  Server : ${cfg.serverUrl}`);
  console.log(`  Key    : ${cfg.deviceKey.substring(0, 8)}...`);
  console.log('');

  connectStomp();

  // Graceful shutdown handlers
  process.on('SIGINT',  () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

// ── STOMP Connection ───────────────────────────────────────────────────────

function connectStomp() {
  const wsUrl = config.buildWsUrl(cfg);
  console.log(`[agent] Connecting to ${cfg.serverUrl}...`);

  stompClient = new Client({
    brokerURL:       wsUrl,
    reconnectDelay:  0,  // We handle reconnect ourselves for backoff

    // ── On connected ──
    onConnect: (frame) => {
      console.log(`[agent] ✅ Connected to GhostSwitch backend`);
      reconnectDelay = MIN_RECONNECT_DELAY;  // Reset backoff

      // Subscribe to incoming commands for this device
      subscribeToCommands();

      // Start sending heartbeats
      startHeartbeat();
    },

    // ── On disconnected ──
    onDisconnect: () => {
      console.log('[agent] Disconnected from backend');
      stopHeartbeat();
      if (!isShuttingDown) scheduleReconnect();
    },

    // ── On STOMP error ──
    onStompError: (frame) => {
      console.error('[agent] STOMP error:', frame.headers?.message || frame.body);
    },

    // ── On WebSocket error ──
    onWebSocketError: (error) => {
      console.error('[agent] WebSocket error:', error.message || error);
      stopHeartbeat();
      if (!isShuttingDown) scheduleReconnect();
    },

    // ── On WebSocket closed ──
    onWebSocketClose: () => {
      console.log('[agent] WebSocket connection closed');
      stopHeartbeat();
      if (!isShuttingDown) scheduleReconnect();
    },

    // Suppress verbose internal debug logs
    debug: () => {},
  });

  stompClient.activate();
}

// ── Command Subscription ───────────────────────────────────────────────────

function subscribeToCommands() {
  const topic = `/topic/agent.${cfg.deviceKey}.command`;

  stompClient.subscribe(topic, async (message) => {
    let payload;
    try {
      payload = JSON.parse(message.body);
    } catch {
      console.error('[agent] Received malformed command payload:', message.body);
      return;
    }

    const { commandId, type: commandType, payload: cmdPayload } = payload;
    console.log(`[agent] 📩 Command received: ${commandType} (id=${commandId})`);

    // Execute the command
    const result = await executor.execute(commandType, cmdPayload);

    console.log(`[agent] ${result.success ? '✅' : '❌'} Command ${commandType}: ${result.output}`);

    // Report result back to server
    sendCommandResult(commandId, result.success ? 'EXECUTED' : 'FAILED', result.output);
  });

  console.log(`[agent] 📡 Subscribed to ${topic}`);
}

// ── Heartbeat ──────────────────────────────────────────────────────────────

function startHeartbeat() {
  stopHeartbeat();

  // Send first heartbeat immediately
  sendHeartbeat();

  // Then every HEARTBEAT_INTERVAL_MS
  heartbeatTimer = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);
}

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

async function sendHeartbeat() {
  if (!stompClient?.connected) return;

  try {
    const stats = await monitor.collectStats(cfg.deviceKey);
    stompClient.publish({
      destination: '/app/agent.heartbeat',
      body:        JSON.stringify(stats),
    });
    process.stdout.write('.');  // Minimal progress indicator
  } catch (err) {
    console.error('\n[agent] Failed to send heartbeat:', err.message);
  }
}

// ── Command Result ─────────────────────────────────────────────────────────

function sendCommandResult(commandId, status, response) {
  if (!stompClient?.connected) {
    console.warn('[agent] Cannot send result — not connected');
    return;
  }

  stompClient.publish({
    destination: '/app/agent.command.result',
    body: JSON.stringify({ commandId, status, response }),
  });
}

// ── Reconnect ──────────────────────────────────────────────────────────────

function scheduleReconnect() {
  console.log(`\n[agent] Reconnecting in ${reconnectDelay / 1000}s...`);

  setTimeout(() => {
    if (isShuttingDown) return;
    console.log('[agent] Attempting reconnect...');
    // Reactivate the client
    if (stompClient) {
      try { stompClient.deactivate(); } catch {}
    }
    connectStomp();
  }, reconnectDelay);

  // Exponential backoff: double delay each attempt, cap at MAX
  reconnectDelay = Math.min(reconnectDelay * 2, MAX_RECONNECT_DELAY);
}

// ── Graceful Shutdown ──────────────────────────────────────────────────────

async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n[agent] Received ${signal} — shutting down gracefully...`);
  stopHeartbeat();

  if (stompClient?.connected) {
    await stompClient.deactivate();
  }

  console.log('[agent] Goodbye! 👋\n');
  process.exit(0);
}

// ── Entry Point ────────────────────────────────────────────────────────────
start();
