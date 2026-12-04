import { MAX_QUANTITY } from '../state/bundle.js';

export default function QuantityStepper({ label, quantity, locked, onChange }) {
  return (
    <div className={`stepper ${locked ? 'stepper--locked' : ''}`}>
      <button
        type="button"
        aria-label={`Decrease ${label} quantity`}
        disabled={locked || quantity === 0}
        onClick={() => onChange(-1)}
      >
        −
      </button>
      <output aria-label={`${label} quantity`}>{quantity}</output>
      <button
        type="button"
        aria-label={`Increase ${label} quantity`}
        disabled={locked || quantity >= MAX_QUANTITY}
        onClick={() => onChange(1)}
      >
        +
      </button>
    </div>
  );
}
