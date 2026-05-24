/**
 * monitor.js — System Statistics Collector
 *
 * Uses the `systeminformation` library to collect real-time OS metrics.
 * Called by agent.js on a 5-second interval to build the heartbeat payload.
 *
 * Returns a SystemStats object matching the Spring Boot backend's DTO:
 * {
 *   deviceKey, cpuUsage, ramUsage, ramTotal,
 *   batteryPercent, batteryCharging, networkUp, diskUsage, ipAddress
 * }
 */

const si = require('systeminformation');
const os = require('os');

/**
 * Collect all system stats in parallel.
 * @param {string} deviceKey - the device's unique key (included in the payload)
 * @returns {Promise<Object>} SystemStats payload ready to send via WebSocket
 */
async function collectStats(deviceKey) {
  // Run all collections in parallel for speed
  const [cpuLoad, mem, battery, networkIfaces, fsData] = await Promise.allSettled([
    si.currentLoad(),
    si.mem(),
    si.battery(),
    si.networkInterfaces(),
    si.fsSize(),
  ]);

  // ── CPU ──
  const cpuUsage = cpuLoad.status === 'fulfilled'
    ? parseFloat(cpuLoad.value.currentLoad.toFixed(1))
    : null;

  // ── RAM ──
  const ramUsage = mem.status === 'fulfilled'
    ? parseFloat(((mem.value.active / mem.value.total) * 100).toFixed(1))
    : null;
  const ramTotal = mem.status === 'fulfilled'
    ? parseFloat((mem.value.total / (1024 ** 3)).toFixed(2))  // GB
    : null;

  // ── Battery ──
  const batteryPercent  = battery.status === 'fulfilled' ? (battery.value.percent  ?? null) : null;
  const batteryCharging = battery.status === 'fulfilled' ? (battery.value.isCharging ?? false) : false;

  // ── Network ──
  const networkUp = networkIfaces.status === 'fulfilled'
    ? networkIfaces.value.some(iface =>
        !iface.internal &&
        iface.operstate === 'up' &&
        (iface.ip4 || iface.ip6))
    : true;

  // ── Disk (primary drive) ──
  let diskUsage = null;
  if (fsData.status === 'fulfilled' && fsData.value.length > 0) {
    // Find the largest drive (usually C: on Windows)
    const primary = fsData.value.reduce((a, b) => a.size > b.size ? a : b);
    diskUsage = parseFloat(primary.use.toFixed(1));
  }

  // ── IP Address ──
  const ipAddress = getLocalIp();

  return {
    deviceKey,
    cpuUsage,
    ramUsage,
    ramTotal,
    batteryPercent,
    batteryCharging,
    networkUp,
    diskUsage,
    ipAddress,
  };
}

/**
 * Get the primary local IPv4 address (non-loopback).
 */
function getLocalIp() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

module.exports = { collectStats };
