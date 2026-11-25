#!/usr/bin/env node
/**
 * test-assembled-syntax.js - Mandatory gate: every assembled inline script block must parse.
 * Prevents the @850 incident where raw CSS appended to a JS template produced
 * "Private field '#selector' must be declared in an enclosing class" and blanked the Dashboard.
 */

const { assembleHtml } = require('./browser/harness/assemble-html');

const html = assembleHtml();
const re = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g;
let m, index = 0, checked = 0, failures = [];

while ((m = re.exec(html))) {
  const attrs = m[0].slice(0, m[0].indexOf('>'));
  if (/\bsrc\s*=/.test(attrs)) { index++; continue; }
  const src = m[1];
  if (!src.trim()) { index++; continue; }
  checked++;
  try {
    new Function(src);
  } catch (e) {
    failures.push({ index, message: e.message, head: src.trim().slice(0, 160).replace(/\s+/g, ' ') });
  }
  index++;
}

if (failures.length) {
  console.error(`FAILED: ${failures.length}/${checked} assembled script block(s) do not parse`);
  for (const f of failures) {
    console.error(`  script #${f.index}: ${f.message}`);
    console.error(`    ${f.head}`);
  }
  process.exit(1);
}

if (checked === 0) {
  console.error('FAILED: no inline script blocks found — assembly produced unexpected output');
  process.exit(1);
}

console.log(`${checked}/${checked} assembled script blocks parse successfully`);
