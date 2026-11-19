import fs from 'node:fs';
import path from 'node:path';

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createPageDriver(options) {
  const { cdp, sessionId, baseUrl } = options;

  async function enableDomains() {
    await cdp.send({ method: 'Page.enable', sessionId });
    await cdp.send({ method: 'Runtime.enable', sessionId });
    await cdp.send({ method: 'Network.enable', sessionId });
    await cdp.send({ method: 'DOM.enable', sessionId });
  }

  async function setViewport(viewport) {
    const { width, height, isMobile = false } = viewport;
    await cdp.send({
      method: 'Emulation.setDeviceMetricsOverride',
      params: {
        width,
        height,
        deviceScaleFactor: isMobile ? 2 : 1,
        mobile: isMobile,
      },
      sessionId,
    });
    await sleep(160);
  }

  async function evaluateFn(fn, arg = undefined) {
    const serialized = arg === undefined ? 'undefined' : JSON.stringify(arg);
    const expression = `(${fn.toString()})(${serialized})`;
    const result = await cdp.send({
      method: 'Runtime.evaluate',
      params: { expression, returnByValue: true, awaitPromise: true },
      sessionId,
    });
    if (result.exceptionDetails) {
      const msg = result.exceptionDetails.exception?.description || result.exceptionDetails.text;
      throw new Error(`Page evaluation error: ${msg}`);
    }
    return result.result?.value;
  }

  async function waitFor(predicateFn, opts = {}) {
    const { arg = undefined, timeoutMs = 8000, intervalMs = 100, label = 'condition' } = opts;
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const value = await evaluateFn(predicateFn, arg);
      if (value) return value;
      await sleep(intervalMs);
    }
    throw new Error(`Timed out after ${timeoutMs}ms waiting for ${label}`);
  }

  async function navigate(routePath = '/') {
    const targetUrl = routePath.startsWith('http') ? routePath : `${baseUrl}${routePath}`;
    await cdp.send({ method: 'Page.navigate', params: { url: targetUrl }, sessionId });
    await waitFor(() => document.readyState === 'complete' && Boolean(document.querySelector('#root')?.children.length), {
      timeoutMs: 12000,
      label: `route ${routePath} hydration`,
    });
    await sleep(250);
  }

  async function moveMouse(x, y) {
    await cdp.send({
      method: 'Input.dispatchMouseEvent',
      params: { type: 'mouseMoved', x: Math.round(x), y: Math.round(y), pointerType: 'mouse' },
      sessionId,
    });
  }

  async function clickPoint(x, y, opts = {}) {
    const { clickCount = 1 } = opts;
    const px = Math.round(x);
    const py = Math.round(y);
    await moveMouse(px, py);
    await cdp.send({
      method: 'Input.dispatchMouseEvent',
      params: { type: 'mousePressed', x: px, y: py, button: 'left', clickCount, buttons: 1, pointerType: 'mouse' },
      sessionId,
    });
    await cdp.send({
      method: 'Input.dispatchMouseEvent',
      params: { type: 'mouseReleased', x: px, y: py, button: 'left', clickCount, buttons: 0, pointerType: 'mouse' },
      sessionId,
    });
    await sleep(140);
  }

  async function dragPoints(from, to, steps = 10) {
    const sx = Math.round(from.x);
    const sy = Math.round(from.y);
    await moveMouse(sx, sy);
    await cdp.send({
      method: 'Input.dispatchMouseEvent',
      params: { type: 'mousePressed', x: sx, y: sy, button: 'left', clickCount: 1, buttons: 1, pointerType: 'mouse' },
      sessionId,
    });
    for (let i = 1; i <= steps; i += 1) {
      const cx = Math.round(sx + ((to.x - sx) * i) / steps);
      const cy = Math.round(sy + ((to.y - sy) * i) / steps);
      await cdp.send({
        method: 'Input.dispatchMouseEvent',
        params: { type: 'mouseMoved', x: cx, y: cy, button: 'left', buttons: 1, pointerType: 'mouse' },
        sessionId,
      });
      await sleep(16);
    }
    await cdp.send({
      method: 'Input.dispatchMouseEvent',
      params: { type: 'mouseReleased', x: Math.round(to.x), y: Math.round(to.y), button: 'left', clickCount: 1, buttons: 0, pointerType: 'mouse' },
      sessionId,
    });
    await sleep(220);
  }

  async function pressKey(key) {
    await cdp.send({ method: 'Input.dispatchKeyEvent', params: { type: 'keyDown', key }, sessionId });
    await cdp.send({ method: 'Input.dispatchKeyEvent', params: { type: 'keyUp', key }, sessionId });
    await sleep(120);
  }

  async function captureScreenshot(outputPath) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    const { data } = await cdp.send({
      method: 'Page.captureScreenshot',
      params: { format: 'png' },
      sessionId,
    });
    fs.writeFileSync(outputPath, Buffer.from(data, 'base64'));
    return outputPath;
  }

  return {
    enableDomains,
    setViewport,
    evaluateFn,
    waitFor,
    navigate,
    moveMouse,
    clickPoint,
    dragPoints,
    pressKey,
    captureScreenshot,
  };
}
