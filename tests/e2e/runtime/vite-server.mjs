import net from 'node:net';
import path from 'node:path';
import fs from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';

function findEphemeralPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      server.close((closeErr) => {
        if (closeErr) return reject(closeErr);
        resolve(port);
      });
    });
  });
}

async function waitForHttpReady(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError = 'Server did not respond';
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Vite server timed out at ${url}: ${lastError}`);
}

export function killProcessTree(pid) {
  if (!pid || pid <= 0) return { killed: false, reason: 'no-pid' };
  if (process.platform === 'win32') {
    try {
      execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
      return { killed: true, method: 'taskkill' };
    } catch (err) {
      return { killed: false, reason: err instanceof Error ? err.message : String(err) };
    }
  }
  try {
    process.kill(pid, 'SIGKILL');
    return { killed: true, method: 'sigkill' };
  } catch (err) {
    return { killed: false, reason: err instanceof Error ? err.message : String(err) };
  }
}

function buildViteArgs(mode, port) {
  const baseArgs = ['--host', '127.0.0.1', '--port', String(port), '--strictPort'];
  if (mode === 'preview') return ['preview', ...baseArgs];
  return baseArgs;
}

export async function startViteServer(options) {
  const { repoRoot, mode = 'preview', timeoutMs = 15000 } = options;
  const viteBin = path.join(repoRoot, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!fs.existsSync(viteBin)) {
    throw new Error(`Vite binary not found at ${viteBin}`);
  }
  if (mode === 'preview' && !fs.existsSync(path.join(repoRoot, 'dist', 'index.html'))) {
    throw new Error('dist/index.html missing for preview mode; run npm run build first');
  }

  const port = await findEphemeralPort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const args = [viteBin, ...buildViteArgs(mode, port)];
  const logs = [];
  const child = spawn(process.execPath, args, {
    cwd: repoRoot,
    env: { ...process.env, DISABLE_HMR: 'true' },
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
  });

  child.stdout.on('data', (chunk) => logs.push(chunk.toString()));
  child.stderr.on('data', (chunk) => logs.push(chunk.toString()));

  try {
    await waitForHttpReady(baseUrl, timeoutMs);
  } catch (err) {
    killProcessTree(child.pid);
    const tail = logs.join('').slice(-600);
    throw new Error(`${err instanceof Error ? err.message : String(err)}\nVite logs:\n${tail}`);
  }

  return {
    baseUrl,
    port,
    pid: child.pid,
    stop: async () => killProcessTree(child.pid),
  };
}
