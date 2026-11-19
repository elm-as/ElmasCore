import fs from 'node:fs';
import path from 'node:path';

export function writeJsonReport(reportPath, report) {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  return reportPath;
}

export function printConsoleSummary(report) {
  const { summary, failures, screenshots } = report;
  console.log('\n=== E2E VERIFICATION SUMMARY ===');
  console.log(`Server: ${report.serverMode} (${report.baseUrl}) | Browser: ${report.browserName}`);
  console.log(`Total: ${summary.total} | Passed: ${summary.passed} | Failed: ${summary.failed} | Skipped: ${summary.skipped}`);
  if (screenshots.length > 0) {
    console.log(`Screenshots captured: ${screenshots.length}`);
  }
  if (failures.length > 0) {
    console.log('\nFailed Checks:');
    for (const item of failures) {
      console.log(`  [FAIL] ${item.id}: ${item.message}`);
    }
  }
  console.log(`JSON report: ${report.reportPath}\n`);
}
