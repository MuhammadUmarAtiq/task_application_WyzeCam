import { selectedCount } from '../state/bundle.js';
import ProductCard from './ProductCard.jsx';
import { Chevron, StepIcon } from './Icons.jsx';

export default function BuilderStep({ catalog, step, index, nextStep, state, dispatch, onNext }) {
  const open = state.openStep === step.id;
  const count = selectedCount(catalog, state, step.id);
  const products = catalog.products.filter((p) => p.step === step.id);

  return (
    <section className={`step ${open ? 'step--open' : ''}`}>
      <p className="step__eyebrow">Step {index + 1} of {catalog.steps.length}</p>
      <h2>
        <button
          type="button"
          id={`header-${step.id}`}
          className="step__header"
          aria-expanded={open}
          aria-controls={`panel-${step.id}`}
          onClick={() => dispatch({ type: 'toggleStep', stepId: step.id })}
        >
          <StepIcon name={step.icon} />
          <span className="step__title">{step.title}</span>
          {open && <span className="step__count">{count} selected</span>}
          <Chevron up={open} />
        </button>
      </h2>
      <div id={`panel-${step.id}`} className="step__panel" hidden={!open}>
        <div className="cards">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              singleChoice={step.singleChoice}
              state={state}
              dispatch={dispatch}
            />
          ))}
        </div>
        <button type="button" className="next" onClick={onNext}>
          Next: {nextStep ? nextStep.title : 'Review your system'}
        </button>
      </div>
    </section>
  );
}
