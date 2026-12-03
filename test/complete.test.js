'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { createCompleteTracker, COMPLETE_TARGET } = require('../complete.js');

test('target is 95000', () => assert.strictEqual(COMPLETE_TARGET, 95000));

test('owner example: 94500 then +1400 bonus -> complete at 95900', () => {
  const t = createCompleteTracker();
  assert.strictEqual(t.update(0), false);
  assert.strictEqual(t.update(94500), false);
  assert.strictEqual(t.update(95900), true);
  assert.strictEqual(t.completed, true);
});

test('low point follows investment; gain counted from the lowest point', () => {
  const t = createCompleteTracker();
  t.update(0); t.update(-3000);            // invested 3000 balls
  t.update(-1600);                          // hit +1400
  t.update(-5000);                          // invested more -> new low
  assert.strictEqual(t.low, -5000);
  assert.strictEqual(t.update(89999), false); // +94999 from low
  assert.strictEqual(t.update(90000), true);  // +95000 exactly
});

test('fires only once, and reset starts over', () => {
  const t = createCompleteTracker(100);
  assert.strictEqual(t.update(100), false); // first value is the low
  assert.strictEqual(t.update(200), true);
  assert.strictEqual(t.update(500), false);
  t.reset();
  assert.strictEqual(t.completed, false);
  assert.strictEqual(t.update(500), false);
  assert.strictEqual(t.low, 500);
});
