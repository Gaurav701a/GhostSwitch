/**
 * pairing.js — GhostSwitch Agent Pairing Flow
 *
 * Run with: node pairing.js
 *
 * Guides the user through:
 *   1. Enter server URL (default: http://localhost:8080)
 *   2. Enter the 6-digit pairing code shown in the browser
 *   3. POST to /api/v1/agent/pair
 *   4. Save deviceKey + deviceToken to config.json
 */

const readline = require('readline');
const os       = require('os');
const http     = require('http');
const https    = require('https');
const config   = require('./config');

// ── Helpers ────────────────────────────────────────────────────────────────

const rl = readline.createInterface({
  input:  process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise(resolve => rl.question(question, ans => resolve(ans.trim())));
}

function httpPost(url, body) {
  return new Promise((resolve, reject) => {
    const parsed  = new URL(url);
    const payload = JSON.stringify(body);
    const lib     = parsed.protocol === 'https:' ? https : http;

    const options = {
      hostname: parsed.hostname,
      port:     parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path:     parsed.pathname,
      method:   'POST',
      headers:  {
        'Content-Type':   'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    };

    const req = lib.request(options, res => {
      let data = '';
      res.on('data', chunk => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function httpGet(url) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const lib    = parsed.protocol === 'https:' ? https : http;
    lib.get(url, res => {
      let data = '';
      res.on('data', chunk => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

// ── Main Pairing Flow ──────────────────────────────────────────────────────

async function runPairing() {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║   GhostSwitch Agent — Pairing Setup  ║');
  console.log('╚══════════════════════════════════════╝\n');

  const existingConfig = config.load();

  // Step 1: Server URL
  const defaultUrl = existingConfig.serverUrl || 'http://localhost:8080';
  const rawUrl     = await ask(`Server URL [${defaultUrl}]: `);
  const serverUrl  = rawUrl || defaultUrl;

  // Step 2: Verify server is reachable
  console.log('\n🔍 Checking server connectivity...');
  try {
    const ping = await httpGet(`${serverUrl}/api/v1/agent/ping`);
    if (ping.status !== 200) throw new Error(`HTTP ${ping.status}`);
    console.log('✅ Server is online!\n');
  } catch (err) {
    console.error(`❌ Cannot reach server at ${serverUrl}: ${err.message}`);
    console.error('   Make sure the GhostSwitch backend is running.\n');
    rl.close();
    process.exit(1);
  }

  // Step 3: Pairing code
  console.log('📋 Go to the GhostSwitch browser dashboard → "Pair New Device"');
  console.log('   A 6-digit code will be displayed.\n');
  const pairingCode = await ask('Enter 6-digit pairing code: ');

  if (!/^\d{6}$/.test(pairingCode)) {
    console.error('❌ Invalid code. Must be exactly 6 digits.\n');
    rl.close();
    process.exit(1);
  }

  // Step 4: Device name
  const defaultName = existingConfig.deviceName || os.hostname();
  const rawName     = await ask(`Device name [${defaultName}]: `);
  const deviceName  = rawName || defaultName;

  // Step 5: POST to backend
  console.log('\n🔗 Pairing with server...');
  try {
    const result = await httpPost(`${serverUrl}/api/v1/agent/pair`, {
      pairingCode,
      deviceName,
      osType: getOsType(),
    });

    if (result.status !== 200 || !result.body.success) {
      const msg = result.body?.message || `HTTP ${result.status}`;
      console.error(`❌ Pairing failed: ${msg}\n`);
      rl.close();
      process.exit(1);
    }

    const device = result.body.data;

    // Step 6: Save config
    const newConfig = {
      serverUrl,
      deviceKey:   device.deviceKey,
      deviceToken: device.deviceToken,
      deviceName:  device.deviceName,
      pairedAt:    new Date().toISOString(),
    };

    config.save(newConfig);

    console.log('\n╔═══════════════════════════════════════════╗');
    console.log('║           ✅ Pairing Successful!           ║');
    console.log('╚═══════════════════════════════════════════╝');
    console.log(`\n  Device Name : ${device.deviceName}`);
    console.log(`  Device Key  : ${device.deviceKey}`);
    console.log(`  Server      : ${serverUrl}`);
    console.log('\n  Run "node agent.js" to start the agent.\n');

  } catch (err) {
    console.error(`❌ Network error during pairing: ${err.message}\n`);
    rl.close();
    process.exit(1);
  }

  rl.close();
}

function getOsType() {
  const p = process.platform;
  if (p === 'win32')  return 'Windows';
  if (p === 'darwin') return 'macOS';
  return 'Linux';
}

// ── Entry Point ────────────────────────────────────────────────────────────
runPairing().catch(err => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
