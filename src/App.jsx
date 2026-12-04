import { useReducer } from 'react';
import catalog from './data/catalog.json';
import { createReducer } from './state/bundle.js';
import { loadState } from './state/storage.js';
import BuilderStep from './components/BuilderStep.jsx';
import ReviewPanel from './components/ReviewPanel.jsx';

const reducer = createReducer(catalog);

export default function App() {
  const [state, dispatch] = useReducer(reducer, catalog, loadState);
  const { steps } = catalog;

  const goNext = (index) => {
    const next = steps[index + 1];
    if (!next) {
      document.getElementById('review')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    dispatch({ type: 'openStep', stepId: next.id });
    requestAnimationFrame(() => {
      const header = document.getElementById(`header-${next.id}`);
      header?.focus({ preventScroll: true });
      header?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <main className="layout">
      <h1 className="page-title">Let’s get started!</h1>
      <div className="builder">
        {steps.map((step, index) => (
          <BuilderStep
            key={step.id}
            catalog={catalog}
            step={step}
            index={index}
            nextStep={steps[index + 1]}
            state={state}
            dispatch={dispatch}
            onNext={() => goNext(index)}
          />
        ))}
      </div>
      <ReviewPanel catalog={catalog} state={state} dispatch={dispatch} />
    </main>
  );
}
