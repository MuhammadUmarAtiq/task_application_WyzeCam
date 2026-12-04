import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createInitialState, createReducer, reviewLines, selectedCount, totals } from '../src/state/bundle.js';
import { restoreState } from '../src/state/storage.js';

const catalog = JSON.parse(readFileSync(new URL('../src/data/catalog.json', import.meta.url)));
const reducer = createReducer(catalog);
const start = createInitialState(catalog);
const add = (state, productId, variantId, delta) =>
  reducer(state, { type: 'changeQuantity', productId, variantId, delta });

test('seeded totals match the design', () => {
  assert.deepEqual(totals(catalog, reviewLines(catalog, start)), {
    total: 18789, compareTotal: 23881, savings: 5092, monthly: 1919,
  });
});

test('selected count is distinct products per step', () => {
  assert.deepEqual(catalog.steps.map((s) => selectedCount(catalog, start, s.id)), [2, 1, 2, 1]);
});

test('each variant keeps its own quantity and review line', () => {
  let state = add(start, 'cam-v4', 'black', 2);
  state = reducer(state, { type: 'selectVariant', productId: 'cam-v4', variantId: 'grey' });
  assert.equal(state.quantities['cam-v4'].grey, 0);
  assert.equal(state.quantities['cam-v4'].black, 2);
  const lines = reviewLines(catalog, state).filter((l) => l.product.id === 'cam-v4');
  assert.deepEqual(lines.map((l) => [l.variantId, l.quantity]), [['white', 1], ['black', 2]]);
  assert.equal(selectedCount(catalog, state, 'cameras'), 2);
});

test('quantities never go below zero and the required hub is locked', () => {
  assert.equal(add(start, 'duo-doorbell', 'default', -1).quantities['duo-doorbell'].default, 0);
  assert.equal(add(start, 'sense-hub', 'default', 1), start);
});

test('saved state is restored; bad data falls back safely', () => {
  const state = add(start, 'floodlight-v2', 'black', 3);
  assert.deepEqual(restoreState(catalog, JSON.stringify(state)), state);
  assert.deepEqual(restoreState(catalog, 'not json'), start);
  assert.deepEqual(restoreState(catalog, '{"quantities":{"cam-v4":{"white":-5}},"openStep":"x"}'), start);
});
