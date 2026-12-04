// Pure state logic: no React here, so it is easy to test.
export const DEFAULT_VARIANT = 'default';
export const MAX_QUANTITY = 99;

export const variantsOf = (product) => product.variants ?? [{ id: DEFAULT_VARIANT }];

/** State seeded from the JSON catalog. quantities[productId][variantId] = count */
export function createInitialState(catalog) {
  const quantities = {};
  const activeVariant = {};
  for (const product of catalog.products) {
    const variants = variantsOf(product);
    quantities[product.id] = Object.fromEntries(
      variants.map((v) => [v.id, product.initial?.[v.id] ?? 0]),
    );
    activeVariant[product.id] = variants[0].id;
  }
  return { quantities, activeVariant, openStep: catalog.steps[0].id };
}

const clamp = (n) => Math.min(MAX_QUANTITY, Math.max(0, n));

export function createReducer(catalog) {
  const byId = new Map(catalog.products.map((p) => [p.id, p]));
  const stepById = new Map(catalog.steps.map((s) => [s.id, s]));

  return function reducer(state, action) {
    switch (action.type) {
      case 'selectVariant':
        return {
          ...state,
          activeVariant: { ...state.activeVariant, [action.productId]: action.variantId },
        };
      case 'changeQuantity': {
        const product = byId.get(action.productId);
        if (!product || product.locked) return state;
        const current = state.quantities[product.id][action.variantId];
        const next = clamp(current + action.delta);
        const quantities = {
          ...state.quantities,
          [product.id]: { ...state.quantities[product.id], [action.variantId]: next },
        };
        // In a single-choice step (plans) picking one clears the others.
        if (stepById.get(product.step).singleChoice && next > 0) {
          quantities[product.id] = { ...quantities[product.id], [action.variantId]: 1 };
          for (const other of catalog.products) {
            if (other.step === product.step && other.id !== product.id) {
              quantities[other.id] = Object.fromEntries(
                variantsOf(other).map((v) => [v.id, 0]),
              );
            }
          }
        }
        return { ...state, quantities };
      }
      case 'toggleStep':
        return { ...state, openStep: state.openStep === action.stepId ? null : action.stepId };
      case 'openStep':
        return { ...state, openStep: action.stepId };
      default:
        return state;
    }
  };
}

export const productQuantity = (state, productId) =>
  Object.values(state.quantities[productId]).reduce((sum, n) => sum + n, 0);

/** Number of distinct products (not units) chosen in a step. */
export const selectedCount = (catalog, state, stepId) =>
  catalog.products.filter((p) => p.step === stepId && productQuantity(state, p.id) > 0).length;

/** One review line for every variant with a count above zero. */
export function reviewLines(catalog, state) {
  return catalog.products.flatMap((product) => {
    const chosen = variantsOf(product).filter((v) => state.quantities[product.id][v.id] > 0);
    return chosen.map((variant) => {
      const quantity = state.quantities[product.id][variant.id];
      // Name the colour only when it is needed to tell lines apart.
      const showVariant =
        product.variants && (chosen.length > 1 || variant.id !== product.variants[0].id);
      return {
        key: `${product.id}:${variant.id}`,
        product,
        variantId: variant.id,
        variantLabel: showVariant ? variant.label : null,
        quantity,
        total: product.price * quantity,
        compareTotal: (product.compareAt ?? product.price) * quantity,
      };
    });
  });
}

/** All money is in integer cents to avoid floating point errors. */
export function totals(catalog, lines) {
  const total = lines.reduce((sum, l) => sum + l.total, 0);
  const compareTotal = lines.reduce((sum, l) => sum + l.compareTotal, 0);
  return {
    total,
    compareTotal,
    savings: compareTotal - total,
    monthly: Math.round(total * catalog.pricing.financingRate),
  };
}

export const formatMoney = (cents) => `$${(cents / 100).toFixed(2)}`;
