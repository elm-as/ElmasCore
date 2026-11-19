export function createCheckRunner(options = {}) {
  const { specFilter = null } = options;
  const results = [];
  const screenshots = [];

  function matchesFilter(id) {
    if (!specFilter) return true;
    return id.toLowerCase().includes(specFilter.toLowerCase());
  }

  async function runCheck(meta, fn) {
    const { id, tier, description } = meta;
    if (!matchesFilter(id)) return;
    const startedAt = Date.now();
    try {
      const details = await fn();
      const durationMs = Date.now() - startedAt;
      results.push({ id, tier, description, status: 'pass', durationMs, details: details || null });
      console.log(`  [PASS] ${id} (${durationMs}ms) — ${description}`);
    } catch (err) {
      const durationMs = Date.now() - startedAt;
      const message = err instanceof Error ? err.message : String(err);
      results.push({ id, tier, description, status: 'fail', durationMs, message });
      console.log(`  [FAIL] ${id} (${durationMs}ms) — ${message}`);
    }
  }

  function skipCheck(meta, reason) {
    const { id, tier, description } = meta;
    if (!matchesFilter(id)) return;
    results.push({ id, tier, description, status: 'skip', durationMs: 0, message: reason });
    console.log(`  [SKIP] ${id} — ${reason}`);
  }

  function addScreenshot(entry) {
    screenshots.push(entry);
  }

  function buildSummary() {
    const passed = results.filter((r) => r.status === 'pass').length;
    const failed = results.filter((r) => r.status === 'fail').length;
    const skipped = results.filter((r) => r.status === 'skip').length;
    return {
      summary: { total: results.length, passed, failed, skipped },
      failures: results.filter((r) => r.status === 'fail'),
      results,
      screenshots,
    };
  }

  return { runCheck, skipCheck, addScreenshot, buildSummary };
}
