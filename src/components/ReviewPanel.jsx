import { useEffect, useRef, useState } from 'react';
import { formatMoney, reviewLines, totals } from '../state/bundle.js';
import { saveSystem } from '../state/storage.js';
import QuantityStepper from './QuantityStepper.jsx';
import { PlanName, Truck } from './Icons.jsx';

function Price({ was, now, period = '' }) {
  return (
    <p className="line__price">
      {was != null && was > now && <s>{formatMoney(was)}{period}</s>}
      <strong>{now === 0 ? 'FREE' : `${formatMoney(now)}${period}`}</strong>
    </p>
  );
}

function Line({ line, dispatch }) {
  const { product, variantId, variantLabel, quantity } = line;
  const name = variantLabel ? `${product.name} (${variantLabel})` : product.name;
  const isPlan = product.category === 'plan';

  return (
    <li className={`line ${isPlan ? 'line--plan' : ''}`}>
      {isPlan ? (
        <span className="line__name"><PlanName {...product.brandName} /></span>
      ) : (
        <>
          <span className="line__thumb"><img src={product.image} alt="" /></span>
          <span className="line__name">{name}</span>
          <QuantityStepper
            label={name}
            quantity={quantity}
            locked={product.locked}
            onChange={(delta) =>
              dispatch({ type: 'changeQuantity', productId: product.id, variantId, delta })
            }
          />
        </>
      )}
      <Price was={line.compareTotal} now={line.total} period={product.period} />
    </li>
  );
}

export default function ReviewPanel({ catalog, state, dispatch }) {
  const lines = reviewLines(catalog, state);
  const sum = totals(catalog, lines);
  const { shipping } = catalog.pricing;
  const [saveStatus, setSaveStatus] = useState('');
  const dialog = useRef(null);

  // The confirmation only applies to the configuration that was saved.
  useEffect(() => setSaveStatus(''), [state]);

  const save = () =>
    setSaveStatus(
      saveSystem(state)
        ? 'Saved. Your system will be here when you come back.'
        : 'Could not save. Your browser is blocking storage.',
    );

  return (
    <aside className="review" id="review" aria-labelledby="review-title">
      <p className="review__eyebrow">Review</p>
      <div className="review__grid">
        <div className="review__items">
          <h2 id="review-title">Your security system</h2>
          <p className="review__intro">
            Review your personalized protection system designed to keep what matters most safe.
          </p>
          {catalog.categories.map((category) => {
            const group = lines.filter((l) => l.product.category === category.id);
            if (group.length === 0) return null;
            return (
              <section className="group" key={category.id}>
                <h3>
                  <span className={category.mobileLabel ? 'wide-only' : ''}>{category.label}</span>
                  {category.mobileLabel && <span className="phone-only">{category.mobileLabel}</span>}
                </h3>
                <ul>
                  {group.map((line) => <Line key={line.key} line={line} dispatch={dispatch} />)}
                </ul>
              </section>
            );
          })}
          {lines.length === 0 && <p className="review__empty">Nothing selected yet.</p>}
          {lines.length > 0 && (
            <div className="line line--shipping">
              <span className="line__thumb"><Truck /></span>
              <span className="line__name">{shipping.label}</span>
              <Price was={shipping.compareAt} now={shipping.price} />
            </div>
          )}
        </div>

        <div className="summary">
          <img className="summary__seal" src="/images/seal.png" alt="100% Wyze satisfaction guarantee" />
          <div className="summary__returns">
            <h3>30-day hassle-free returns</h3>
            <p>If you’re not totally in love with the product, we will refund you 100%.</p>
          </div>
          <p className="summary__finance">as low as {formatMoney(sum.monthly)}/mo</p>
          <p className="summary__total" aria-live="polite">
            {sum.savings > 0 && <s>{formatMoney(sum.compareTotal)}</s>}
            <strong>{formatMoney(sum.total)}</strong>
          </p>
          <div className="summary__actions">
            {sum.savings > 0 && (
              <p className="summary__savings">
                Congrats! You’re saving {formatMoney(sum.savings)} on your security bundle!
              </p>
            )}
            <button
              type="button"
              className="checkout"
              disabled={lines.length === 0}
              onClick={() => dialog.current.showModal()}
            >
              Checkout
            </button>
            <button type="button" className="save" onClick={save}>
              Save my system for later
            </button>
            <p className="save__status" role="status">{saveStatus}</p>
          </div>
        </div>
      </div>

      <dialog ref={dialog} className="dialog" aria-labelledby="dialog-title">
        <h2 id="dialog-title">Your system is ready</h2>
        <p> Total: {formatMoney(sum.total)}</p>
        <form method="dialog">
          <button className="checkout">Close</button>
        </form>
      </dialog>
    </aside>
  );
}
