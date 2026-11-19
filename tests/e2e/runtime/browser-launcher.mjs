import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { CHROME_CANDIDATES, EDGE_CANDIDATES } from '../config/suite-config.mjs';
import { killProcessTree } from './vite-server.mjs';

function pickFirstExisting(candidates) {
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

export function discoverBrowserBinary(preference = 'auto') {
  if (preference === 'chrome') {
    const chrome = pickFirstExisting(CHROME_CANDIDATES);
    return chrome ? { name: 'chrome', path: chrome } : null;
  }
  if (preference === 'edge') {
    const edge = pickFirstExisting(EDGE_CANDIDATES);
    return edge ? { name: 'edge', path: edge } : null;
  }
  const chrome = pickFirstExisting(CHROME_CANDIDATES);
  if (chrome) return { name: 'chrome', path: chrome };
  const edge = pickFirstExisting(EDGE_CANDIDATES);
  if (edge) return { name: 'edge', path: edge };
  return null;
}

function waitForDevToolsWsUrl(child, timeoutMs) {
  return new Promise((resolve, reject) => {
    let buffer = '';
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for DevTools WebSocket URL. Output:\n${buffer}`));
    }, timeoutMs);

    const onChunk = (chunk) => {
      buffer += chunk.toString();
      const match = buffer.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (!match) return;
      clearTimeout(timer);
      child.stderr.off('data', onChunk);
      resolve(match[1]);
    };

    child.stderr.on('data', onChunk);
    child.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Browser exited prematurely with code ${code}. Output:\n${buffer}`));
    });
  });
}

function removeUserDataDir(userDataDir) {
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 200 });
    return { removed: true };
  } catch (err) {
    return { removed: false, reason: err instanceof Error ? err.message : String(err) };
  }
}

export async function launchHeadlessBrowser(options = {}) {
  const { browserPreference = 'auto', timeoutMs = 15000 } = options;
  const binary = discoverBrowserBinary(browserPreference);
  if (!binary) {
    throw new Error(`No Chrome or Edge binary found for preference "${browserPreference}"`);
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'elmas-e2e-profile-'));
  const args = [
    '--headless=new',
    '--remote-debugging-port=0',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-extensions',
    '--disable-gpu',
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ];

  const child = spawn(binary.path, args, {
    stdio: ['ignore', 'ignore', 'pipe'],
    shell: false,
  });

  let wsEndpoint = '';
  try {
    wsEndpoint = await waitForDevToolsWsUrl(child, timeoutMs);
  } catch (err) {
    killProcessTree(child.pid);
    removeUserDataDir(userDataDir);
    throw err;
  }

  return {
    browserName: binary.name,
    executablePath: binary.path,
    pid: child.pid,
    userDataDir,
    wsEndpoint,
    cleanup: async (cdpClient) => {
      if (cdpClient) await cdpClient.closeBrowser();
      await new Promise((r) => setTimeout(r, 150));
      killProcessTree(child.pid);
      return removeUserDataDir(userDataDir);
    },
  };
}
