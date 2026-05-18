#!/usr/bin/env node
const raw = process.env.NEEDS_JSON;
if (!raw) {
  console.error('NEEDS_JSON env var is empty');
  process.exit(2);
}

let data;
try {
  data = JSON.parse(raw);
} catch (err) {
  console.error(`Cannot parse NEEDS_JSON: ${err.message}`);
  process.exit(2);
}

const failed = Object.entries(data)
  .filter(([, info]) => info?.result !== 'success')
  .map(([name, info]) => `${name}: ${info?.result ?? 'unknown'}`);

if (failed.length) {
  console.error('Failed required jobs:');
  for (const f of failed) console.error(`  - ${f}`);
  process.exit(1);
}

console.log('All required jobs passed.');
