#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const [, , summaryPath, thresholdArg] = process.argv;
if (!summaryPath) {
  console.error(
    'Usage: check-coverage.mjs <coverage-summary.json> [threshold]'
  );
  process.exit(2);
}

const threshold = Number(thresholdArg ?? 60);
if (!Number.isFinite(threshold)) {
  console.error(`Invalid threshold: ${thresholdArg}`);
  process.exit(2);
}

let summary;
try {
  summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
} catch (err) {
  console.error(
    `Cannot read coverage summary at ${summaryPath}: ${err.message}`
  );
  process.exit(2);
}

const total = summary.total;
if (!total) {
  console.error('coverage-summary.json missing "total" key');
  process.exit(2);
}

const metrics = ['lines', 'statements', 'functions', 'branches'];
const failures = [];

for (const metric of metrics) {
  const pct = total[metric]?.pct ?? 0;
  const status = pct >= threshold ? 'OK' : 'FAIL';
  console.log(
    `${metric.padEnd(11)} ${pct.toFixed(2)}%  (min ${threshold}%)  ${status}`
  );
  if (pct < threshold)
    failures.push(`${metric} ${pct.toFixed(2)}% < ${threshold}%`);
}

if (failures.length) {
  console.error('\nCoverage threshold not met:');
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log('\nCoverage threshold met.');
