const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round', strokeLinecap: 'round' };

const stepIcons = {
  camera: <><rect x="5" y="2" width="16" height="18" rx="3" /><circle cx="13" cy="10" r="4" /><path d="M9 20l-2 4h12l-2-4" /></>,
  shield: <path d="M13 2l9 3v8c0 5-4 9-9 11-5-2-9-6-9-11V5z" />,
  sensor: <><rect x="8" y="2" width="10" height="9" rx="2" /><path d="M7 15c3 3 9 3 12 0M3 18c5 7 15 7 20 0" /></>,
  protection: <path d="M3 10l10-7 10 7M5 23V11h16v12M3 23h20M9 23v-8M13 23v-8M17 23v-8M9 12h8" />,
};

export const StepIcon = ({ name }) => (
  <svg className="step__icon" viewBox="0 0 26 26" width="26" height="26" aria-hidden="true" {...line}>
    {stepIcons[name]}
  </svg>
);

export const Chevron = ({ up }) => (
  <svg className="chevron" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true">
    <path d={up ? 'M0 6l5-6 5 6z' : 'M0 0l5 6 5-6z'} fill="currentColor" />
  </svg>
);

export const Truck = () => (
  <svg viewBox="0 0 28 24" width="28" height="24" aria-hidden="true" {...line} stroke="#1fa595" strokeWidth="2">
    <path d="M8 5h10v13M18 9h5l3 4v5h-3M14 18h4M3 9h8M1 13h8M8 17v1h1" />
    <circle cx="11.5" cy="18.5" r="2.5" /><circle cx="21" cy="18.5" r="2.5" />
  </svg>
);

export const PlanName = ({ lead, accent }) => (
  <span className="plan-name">
    <svg viewBox="0 0 20 22" width="18" height="20" aria-hidden="true" {...line} stroke="#4a86e8">
      <path d="M10 1l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V4z" /><path d="M6 11h8" />
    </svg>
    <span>{lead} <em>{accent}</em></span>
  </span>
);
