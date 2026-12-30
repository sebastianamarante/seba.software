import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulate, evaluateCase, scenarios } from '../js/refunds.js';

test('A fails exactly repeated confirmation and retry after lost reply', () => {
  assert.deepEqual(scenarios.map(s => evaluateCase(s, 'A')), [true, true, true, false, false, true]);
});
test('B meets all six independent oracles', () => {
  assert.equal(scenarios.length, 6);
  for (const s of scenarios) assert.ok(evaluateCase(s, 'B'));
});
test('the receipt shows the same success but different ledger totals', () => {
  const rows = ['A', 'B'].map(version => simulate(['lost', 'retry'], version));
  assert.deepEqual(rows.map(r => r.screen), ['credited', 'credited']);
  assert.deepEqual(rows.map(r => r.credits.length * 25), [50, 25]);
});
test('only a prior confirmation permits a retry', () => {
  for (const v of ['A', 'B']) {
    assert.deepEqual(simulate(['retry'], v), {screen: 'approval', credits: []});
    assert.deepEqual(simulate(['lost'], v), {screen: 'pending', credits: ['A']});
  }
});
test('B keeps both distinct orders across repeated deliveries', () => {
  assert.deepEqual(simulate(['lost', 'retry', 'another', 'retry'], 'B').credits, ['A', 'B']);
});
