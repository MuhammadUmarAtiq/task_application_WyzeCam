import { createInitialState, MAX_QUANTITY } from './bundle.js';

export const STORAGE_KEY = 'bundle-builder:v1';

// Returns true on success. Storage can throw (private mode, quota, blocked).
export function saveSystem(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}


//  * Merge saved data over the seeded state. Only values that still exist in the
//  * catalog are accepted, so old or corrupted saves cannot break the app.
 
export function restoreState(catalog, raw) {
  const state = createInitialState(catalog);
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return state;
  }
  if (!saved || typeof saved !== 'object') return state;

  for (const product of catalog.products) {
    for (const variantId of Object.keys(state.quantities[product.id])) {
      const n = saved.quantities?.[product.id]?.[variantId];
      if (!product.locked && Number.isInteger(n) && n >= 0 && n <= MAX_QUANTITY) {
        state.quantities[product.id][variantId] = n;
      }
    }
    const active = saved.activeVariant?.[product.id];
    if (Object.hasOwn(state.quantities[product.id], active)) {
      state.activeVariant[product.id] = active;
    }
  }
  if (saved.openStep === null || catalog.steps.some((s) => s.id === saved.openStep)) {
    state.openStep = saved.openStep;
  }
  return state;
}

export function loadState(catalog) {
  try {
    return restoreState(catalog, window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createInitialState(catalog);
  }
}
