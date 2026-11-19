function parseCdpMessage(rawData) {
  try {
    return JSON.parse(String(rawData));
  } catch (err) {
    return { parseError: err instanceof Error ? err.message : String(err) };
  }
}

function rejectAllPending(pendingMap, reason) {
  for (const [id, entry] of pendingMap.entries()) {
    clearTimeout(entry.timer);
    entry.reject(new Error(reason));
    pendingMap.delete(id);
  }
}

export async function connectCdpClient(wsUrl) {
  if (typeof globalThis.WebSocket !== 'function') {
    throw new Error('Node 22 globalThis.WebSocket is required for CDP client');
  }

  const socket = new globalThis.WebSocket(wsUrl);
  const pending = new Map();
  const listeners = new Map();
  let nextId = 1;

  await new Promise((resolve, reject) => {
    socket.addEventListener('open', () => resolve());
    socket.addEventListener('error', (event) => {
      reject(new Error(`CDP WebSocket connection error: ${event.message || 'unknown'}`));
    });
  });

  socket.addEventListener('message', (event) => {
    const payload = parseCdpMessage(event.data);
    if (payload.parseError) return;
    if (payload.id) {
      const entry = pending.get(payload.id);
      if (!entry) return;
      clearTimeout(entry.timer);
      pending.delete(payload.id);
      if (payload.error) return entry.reject(new Error(`CDP ${entry.method}: ${payload.error.message}`));
      return entry.resolve(payload.result || {});
    }
    if (!payload.method) return;
    const handlers = listeners.get(payload.method) || [];
    for (const handler of handlers) {
      handler(payload.params || {}, payload.sessionId || null);
    }
  });

  socket.addEventListener('close', () => {
    rejectAllPending(pending, 'CDP WebSocket closed');
  });

  function send(command) {
    const { method, params = {}, sessionId = null, timeoutMs = 15000 } = command;
    const id = nextId++;
    const body = sessionId ? { id, method, params, sessionId } : { id, method, params };
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP command timed out (${timeoutMs}ms): ${method}`));
      }, timeoutMs);
      pending.set(id, { method, resolve, reject, timer });
      socket.send(JSON.stringify(body));
    });
  }

  function on(method, handler) {
    const list = listeners.get(method) || [];
    list.push(handler);
    listeners.set(method, list);
    return () => off(method, handler);
  }

  function off(method, handler) {
    const list = listeners.get(method) || [];
    listeners.set(method, list.filter((fn) => fn !== handler));
  }

  async function createSession(options = {}) {
    const { browserContextId = null } = options;
    const targetParams = browserContextId
      ? { url: 'about:blank', browserContextId }
      : { url: 'about:blank' };
    const { targetId } = await send({ method: 'Target.createTarget', params: targetParams });
    const { sessionId } = await send({
      method: 'Target.attachToTarget',
      params: { targetId, flatten: true },
    });
    return { targetId, sessionId };
  }

  async function closeBrowser() {
    try {
      await send({ method: 'Browser.close', timeoutMs: 3000 });
    } catch (err) {
      return { closedGracefully: false, reason: err instanceof Error ? err.message : String(err) };
    }
    socket.close();
    return { closedGracefully: true };
  }

  return { send, on, off, createSession, closeBrowser, socket };
}
