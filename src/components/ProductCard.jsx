import { formatMoney, productQuantity } from '../state/bundle.js';
import QuantityStepper from './QuantityStepper.jsx';
import { PlanName } from './Icons.jsx';

export default function ProductCard({ product, singleChoice, state, dispatch }) {
  const variantId = state.activeVariant[product.id];
  const quantity = state.quantities[product.id][variantId];
  const selected = productQuantity(state, product.id) > 0;
  const { price, compareAt } = product.cardPrice ?? product;
  const change = (delta) =>
    dispatch({ type: 'changeQuantity', productId: product.id, variantId, delta });

  return (
    <article className={`card ${selected ? 'card--selected' : ''}`}>
      {product.badge && <span className="card__badge">{product.badge}</span>}
      {product.image && (
        <div className="card__media">
          <img src={product.image} alt="" />
        </div>
      )}
      <div className="card__body">
        <h3 className="card__title">
          {product.brandName ? <PlanName {...product.brandName} /> : product.name}
        </h3>
        {product.description && (
          <p className="card__text">
            {product.description} <a href={product.learnMore}>Learn More</a>
          </p>
        )}
        {product.variants && (
          <div className="chips" role="group" aria-label={`${product.name} colour`}>
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`chip ${v.id === variantId ? 'chip--active' : ''}`}
                aria-pressed={v.id === variantId}
                onClick={() =>
                  dispatch({ type: 'selectVariant', productId: product.id, variantId: v.id })
                }
              >
                <img src={v.swatch} alt="" />
                {v.label}
              </button>
            ))}
          </div>
        )}
        <div className="card__footer">
          {singleChoice ? (
            <button
              type="button"
              className="select"
              aria-pressed={selected}
              onClick={() => change(selected ? -1 : 1)}
            >
              {selected ? 'Selected' : 'Select'}
            </button>
          ) : (
            <QuantityStepper
              label={product.name}
              quantity={quantity}
              locked={product.locked}
              onChange={change}
            />
          )}
          <p className="price">
            {compareAt != null && (
              <s className="price__was">{formatMoney(compareAt)}{product.period}</s>
            )}
            <span>{price === 0 ? 'FREE' : `${formatMoney(price)}${product.period ?? ''}`}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
