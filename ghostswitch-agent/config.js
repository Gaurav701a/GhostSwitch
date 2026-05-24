/**
 * config.js — Local config reader/writer for the GhostSwitch agent.
 *
 * Stores persistent state (deviceKey, deviceToken, serverUrl) in config.json
 * in the same directory as this file.
 */

const fs   = require('fs');
const path = require('path');

const CONFIG_FILE = path.join(__dirname, 'config.json');

const DEFAULTS = {
  serverUrl:   'http://localhost:8080',
  deviceKey:   null,
  deviceToken: null,
  deviceName:  null,
  pairedAt:    null,
};

/**
 * Load config from disk. Returns defaults if file doesn't exist yet.
 */
function load() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = fs.readFileSync(CONFIG_FILE, 'utf8');
      return { ...DEFAULTS, ...JSON.parse(raw) };
    }
  } catch (err) {
    console.error('[config] Failed to read config.json:', err.message);
  }
  return { ...DEFAULTS };
}

/**
 * Save config to disk (pretty-printed JSON).
 */
function save(config) {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf8');
  } catch (err) {
    console.error('[config] Failed to write config.json:', err.message);
    throw err;
  }
}

/**
 * Check whether the agent is already paired (has deviceKey + deviceToken).
 */
function isPaired(config) {
  return !!(config.deviceKey && config.deviceToken && config.serverUrl);
}

/**
 * Build the raw WebSocket URL for the STOMP broker.
 * Converts http(s):// to ws(s):// and appends the JWT token.
 */
function buildWsUrl(config) {
  const base = config.serverUrl
    .replace(/^http:\/\//,  'ws://')
    .replace(/^https:\/\//, 'wss://');
  return `${base}/ws?token=${config.deviceToken}`;
}

module.exports = { load, save, isPaired, buildWsUrl };
