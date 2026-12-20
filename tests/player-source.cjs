'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '..', 'player.js'), 'utf8');

// Exercise each real initializer with its own simulated browser and clocks.
function mount(name) {
  const start = source.indexOf('  function mount' + name + '() {');
  const end = source.indexOf('\n  }', start);
  assert.ok(start >= 0 && end > start, 'Missing player initializer mount' + name);
  return '(' + source.slice(start, end + 4) + ')();';
}

module.exports = { source, mount };
