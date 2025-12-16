const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const repoRoot = path.join(__dirname, '..');
const scriptPath = path.join(repoRoot, 'scripts', 'process_data.py');
const dataDir = path.join(repoRoot, 'data');

if (!fs.existsSync(scriptPath)) {
  throw new Error(`Python processing script not found at ${scriptPath}`);
}

function buildPythonCandidates() {
  const candidates = [];
  const seen = new Set();

  const add = (cmd, args = []) => {
    if (!cmd) return;
    const key = [cmd, ...args].join('|');
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ cmd, args });
  };

  // Explicit env overrides
  add(process.env.PYTHON);
  add(process.env.PYTHON_PATH);

  // Common Windows install location, e.g. %LOCALAPPDATA%\Programs\Python\Python3XX\python.exe
  const localApp = process.env.LOCALAPPDATA;
  if (localApp) {
    const baseDir = path.join(localApp, 'Programs', 'Python');
    if (fs.existsSync(baseDir)) {
      fs.readdirSync(baseDir).forEach((folder) => {
        const exe = path.join(baseDir, folder, 'python.exe');
        if (fs.existsSync(exe)) {
          add(exe);
        }
      });
    }
  }

  // Generic fallbacks (py launcher with -3 first, then without flag, then python/python3 on PATH)
  add('py', ['-3']);
  add('py');
  add('python');
  add('python3');

  return candidates;
}

let cachedData = null;

function runPython() {
  let lastEnoent = null;
  const pythonCandidates = buildPythonCandidates();

  for (const candidate of pythonCandidates) {
    const { cmd, args = [] } = candidate;
    try {
      const output = execFileSync(cmd, [...args, scriptPath, '--data-dir', dataDir], {
        encoding: 'utf-8',
        cwd: repoRoot,
        windowsHide: true,
        maxBuffer: 64 * 1024 * 1024 // allow larger output without ENOBUFS
      });
      return output;
    } catch (err) {
      // If Python was found but the script failed, surface that immediately.
      if (err?.code && err.code !== 'ENOENT') {
        throw err;
      }
      lastEnoent = err;
    }
  }

  const errMessage =
    lastEnoent?.message ||
    'Failed to execute Python. Set $PYTHON to your interpreter (e.g. C:\\Path\\to\\python.exe) and restart the server.';
  throw new Error(errMessage);
}

function loadData({ refresh = false } = {}) {
  if (cachedData && !refresh) {
    return cachedData;
  }

  const raw = runPython();
  cachedData = JSON.parse(raw);
  cachedData.loadedAt = new Date().toISOString();
  return cachedData;
}

module.exports = {
  loadData
};
