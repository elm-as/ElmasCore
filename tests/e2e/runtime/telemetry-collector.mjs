import { ASSET_EXTENSIONS } from '../config/suite-config.mjs';

function hasAssetExtension(urlString) {
  let pathname = '';
  try {
    pathname = new URL(urlString).pathname.toLowerCase();
  } catch (err) {
    pathname = urlString.toLowerCase().split('?')[0];
  }
  return ASSET_EXTENSIONS.some((ext) => pathname.endsWith(ext));
}

function isLocalAssetUrl(urlString, baseUrl) {
  if (!baseUrl || !urlString.startsWith(baseUrl)) return false;
  return hasAssetExtension(urlString);
}

function buildConsoleText(args = []) {
  return args.map((item) => item.value ?? item.description ?? '[object]').join(' ');
}

function isSuppressed(text, patterns) {
  return patterns.some((pattern) => text.includes(pattern));
}

async function handlePausedRequest(opts) {
  const { cdp, sessionId, params, rules } = opts;
  const url = params.request?.url || '';
  const match = rules.find((rule) => url.includes(rule.urlContains));
  try {
    if (!match) {
      await cdp.send({ method: 'Fetch.continueRequest', params: { requestId: params.requestId }, sessionId });
      return;
    }
    if (params.request?.method === 'OPTIONS') {
      await cdp.send({
        method: 'Fetch.fulfillRequest',
        params: {
          requestId: params.requestId,
          responseCode: 204,
          responseHeaders: [
            { name: 'Access-Control-Allow-Origin', value: '*' },
            { name: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, PATCH, DELETE, OPTIONS' },
            { name: 'Access-Control-Allow-Headers', value: '*' },
          ],
        },
        sessionId,
      });
      return;
    }
    if (match.action === 'abort') {
      await cdp.send({
        method: 'Fetch.failRequest',
        params: { requestId: params.requestId, errorReason: 'Failed' },
        sessionId,
      });
      return;
    }
    const body = typeof match.body === 'string' ? match.body : JSON.stringify(match.body || {});
    await cdp.send({
      method: 'Fetch.fulfillRequest',
      params: {
        requestId: params.requestId,
        responseCode: match.status || 200,
        responseHeaders: [
          { name: 'Content-Type', value: match.contentType || 'application/json' },
          { name: 'Access-Control-Allow-Origin', value: '*' },
          { name: 'Access-Control-Allow-Headers', value: '*' },
        ],
        body: Buffer.from(body, 'utf8').toString('base64'),
      },
      sessionId,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('Invalid InterceptionId')) return;
    throw new Error(`Fetch interception error on ${url}: ${msg}`);
  }
}

export function createTelemetryCollector(options) {
  const { cdp, sessionId, baseUrl } = options;
  const state = {
    consoleErrors: [],
    pageErrors: [],
    assetFailures: [],
    githubRequests: [],
    supabaseRequests: [],
    pendingRequests: new Map(),
    fetchRules: [],
    suppressedPatterns: [],
    unsubscribers: [],
  };

  const onConsole = (params, sid) => {
    if (sid !== sessionId || params.type !== 'error') return;
    const text = buildConsoleText(params.args);
    if (isSuppressed(text, state.suppressedPatterns)) return;
    state.consoleErrors.push({ text, timestamp: Date.now() });
  };

  const onException = (params, sid) => {
    if (sid !== sessionId) return;
    const details = params.exceptionDetails || {};
    const text = details.exception?.description || details.text || 'Uncaught exception';
    state.pageErrors.push({ text, line: details.lineNumber, timestamp: Date.now() });
  };

  const onRequest = (params, sid) => {
    if (sid !== sessionId) return;
    const req = params.request || {};
    state.pendingRequests.set(params.requestId, req.url || '');
    if ((req.url || '').includes('api.github.com')) {
      state.githubRequests.push({ url: req.url, headers: req.headers || {}, method: req.method });
    }
    if ((req.url || '').includes('supabase.co')) {
      state.supabaseRequests.push({ url: req.url, method: req.method });
    }
  };

  const onResponse = (params, sid) => {
    if (sid !== sessionId) return;
    const res = params.response || {};
    const url = res.url || '';
    if (!url.startsWith(baseUrl)) return;
    const ct = String(res.headers?.['content-type'] || res.headers?.['Content-Type'] || '').toLowerCase();
    if (res.status >= 400) {
      state.assetFailures.push({ url, reason: `HTTP ${res.status}`, contentType: ct });
      return;
    }
    if (isLocalAssetUrl(url, baseUrl) && ct.includes('text/html')) {
      state.assetFailures.push({ url, reason: 'SPA fallback text/html for asset', contentType: ct });
    }
  };

  const onFailed = (params, sid) => {
    if (sid !== sessionId || params.canceled) return;
    const url = state.pendingRequests.get(params.requestId) || '';
    if (!url.startsWith(baseUrl)) return;
    if (isSuppressed(url, state.suppressedPatterns)) return;
    state.assetFailures.push({ url, reason: params.errorText || 'Network.loadingFailed' });
  };

  const onPaused = (params, sid) => {
    if (sid !== sessionId) return;
    handlePausedRequest({ cdp, sessionId, params, rules: state.fetchRules }).catch((err) => {
      state.pageErrors.push({ text: err.message, timestamp: Date.now() });
    });
  };

  state.unsubscribers.push(
    cdp.on('Runtime.consoleAPICalled', onConsole),
    cdp.on('Runtime.exceptionThrown', onException),
    cdp.on('Network.requestWillBeSent', onRequest),
    cdp.on('Network.responseReceived', onResponse),
    cdp.on('Network.loadingFailed', onFailed),
    cdp.on('Fetch.requestPaused', onPaused),
  );

  async function setFetchRules(rules) {
    state.fetchRules = rules || [];
    if (state.fetchRules.length === 0) {
      await cdp.send({ method: 'Fetch.disable', sessionId });
      return;
    }
    const patterns = state.fetchRules.map((rule) => ({ urlPattern: rule.pattern || '*' }));
    await cdp.send({ method: 'Fetch.enable', params: { patterns }, sessionId });
  }

  function resetCounters() {
    state.consoleErrors.length = 0;
    state.pageErrors.length = 0;
    state.assetFailures.length = 0;
  }

  function setSuppressedPatterns(patterns) {
    state.suppressedPatterns = patterns || [];
  }

  function dispose() {
    for (const unsub of state.unsubscribers) unsub();
    state.unsubscribers.length = 0;
  }

  return { state, setFetchRules, setSuppressedPatterns, resetCounters, dispose };
}
