/**
 * executor.js — Command Executor
 *
 * Executes system-level commands received from the GhostSwitch server.
 * All commands use built-in Windows CLI tools or PowerShell — no extra deps.
 *
 * Supported command types (commandType field from the server):
 *
 *   SHUTDOWN        — Shuts down in 10 seconds (with warning dialog)
 *   RESTART         — Restarts in 10 seconds
 *   CANCEL_SHUTDOWN — Cancels a pending shutdown/restart
 *   SLEEP           — Puts PC to sleep immediately
 *   LOCK            — Locks the workstation (Windows login screen)
 *   VOLUME_UP       — Increases system volume by 10%
 *   VOLUME_DOWN     — Decreases system volume by 10%
 *   VOLUME_MUTE     — Toggles mute on/off
 *   OPEN_APP        — Opens an application (payload: app name or path)
 *   RUN_COMMAND     — Runs a safe shell command (payload: command string)
 *
 * Returns: { success: boolean, output: string }
 */

const { exec } = require('child_process');

// ── Command Definitions ────────────────────────────────────────────────────

const COMMANDS = {
  SHUTDOWN: () =>
    run('shutdown /s /t 10 /c "GhostSwitch: Shutdown in 10 seconds"'),

  RESTART: () =>
    run('shutdown /r /t 10 /c "GhostSwitch: Restart in 10 seconds"'),

  CANCEL_SHUTDOWN: () =>
    run('shutdown /a'),

  SLEEP: () =>
    run('rundll32.exe powrprof.dll,SetSuspendState 0,1,0'),

  LOCK: () =>
    run('rundll32.exe user32.dll,LockWorkStation'),

  VOLUME_UP: () =>
    runPs(`
      $obj = New-Object -ComObject WScript.Shell;
      $obj.SendKeys([char]175);  # Volume Up key
      $obj.SendKeys([char]175);
      $obj.SendKeys([char]175);
      "Volume increased"
    `),

  VOLUME_DOWN: () =>
    runPs(`
      $obj = New-Object -ComObject WScript.Shell;
      $obj.SendKeys([char]174);  # Volume Down key
      $obj.SendKeys([char]174);
      $obj.SendKeys([char]174);
      "Volume decreased"
    `),

  VOLUME_MUTE: () =>
    runPs(`
      $obj = New-Object -ComObject WScript.Shell;
      $obj.SendKeys([char]173);  # Mute key
      "Mute toggled"
    `),

  OPEN_APP: (payload) => {
    if (!payload) return Promise.resolve({ success: false, output: 'No app specified' });
    // Sanitize: allow only safe app names / paths (alphanumeric, spaces, ., \, /, :, -)
    const safe = payload.replace(/[^a-zA-Z0-9 .\\/:_\-]/g, '');
    return runPs(`Start-Process "${safe}"; "Launched: ${safe}"`);
  },

  RUN_COMMAND: (payload) => {
    if (!payload) return Promise.resolve({ success: false, output: 'No command specified' });
    // Safety: block dangerous patterns
    const blocked = ['rm ', 'del ', 'format ', 'rd ', 'rmdir ', 'reg delete',
                     'net user', 'shutdown', 'taskkill', '> ', 'curl', 'wget'];
    const lower = payload.toLowerCase();
    if (blocked.some(b => lower.includes(b))) {
      return Promise.resolve({ success: false, output: `Blocked: '${payload}' is not allowed` });
    }
    return run(payload, 5000);  // 5 second timeout
  },
};

// ── Public API ─────────────────────────────────────────────────────────────

/**
 * Execute a command by type.
 *
 * @param {string} commandType - one of the COMMANDS keys above
 * @param {string|null} payload - optional payload (used by OPEN_APP, RUN_COMMAND)
 * @returns {Promise<{success: boolean, output: string}>}
 */
async function execute(commandType, payload) {
  const handler = COMMANDS[commandType];

  if (!handler) {
    return { success: false, output: `Unknown command type: ${commandType}` };
  }

  try {
    const result = await handler(payload);
    return result;
  } catch (err) {
    return { success: false, output: err.message };
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

/**
 * Run a Windows shell command via cmd.exe.
 */
function run(command, timeoutMs = 15000) {
  return new Promise((resolve) => {
    exec(command, { timeout: timeoutMs, shell: 'cmd.exe' }, (err, stdout, stderr) => {
      if (err && err.code !== 0) {
        resolve({ success: false, output: stderr || err.message });
      } else {
        resolve({ success: true, output: stdout.trim() || 'OK' });
      }
    });
  });
}

/**
 * Run a PowerShell command.
 */
function runPs(script, timeoutMs = 15000) {
  // Inline the script as a base64-encoded command to handle quotes safely
  const encoded = Buffer.from(script.trim(), 'utf16le').toString('base64');
  return new Promise((resolve) => {
    exec(
      `powershell.exe -NonInteractive -NoProfile -EncodedCommand ${encoded}`,
      { timeout: timeoutMs },
      (err, stdout, stderr) => {
        if (err && err.code !== 0) {
          resolve({ success: false, output: stderr?.trim() || err.message });
        } else {
          resolve({ success: true, output: stdout.trim() || 'OK' });
        }
      }
    );
  });
}

module.exports = { execute };
