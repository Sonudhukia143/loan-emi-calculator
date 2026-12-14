import React, { useMemo, useState } from 'react';

const initialValues = {
  amount: '250000',
  rate: '8.5',
  years: '20',
};

function getFieldError(value, label, { min, max, integer = false } = {}) {
  if (value.trim() === '') return `${label} is required.`;

  const number = Number(value);
  if (!Number.isFinite(number)) return `Enter a valid ${label.toLowerCase()}.`;
  if (number < min) return `${label} must be at least ${min}.`;
  if (max !== undefined && number > max) return `${label} must be no more than ${max}.`;
  if (integer && !Number.isInteger(number)) return `${label} must be a whole number.`;
  return '';
}

function formatAmount(value) {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function App() {
  const [values, setValues] = useState(initialValues);

  const errors = useMemo(() => ({
    amount: getFieldError(values.amount, 'Loan amount', { min: 1 }),
    rate: getFieldError(values.rate, 'Annual interest rate', { min: 0, max: 100 }),
    years: getFieldError(values.years, 'Loan tenure', { min: 1, max: 50, integer: true }),
  }), [values]);

  const result = useMemo(() => {
    if (Object.values(errors).some(Boolean)) return null;

    const principal = Number(values.amount);
    const monthlyRate = Number(values.rate) / 1200;
    const months = Number(values.years) * 12;
    const emi = monthlyRate === 0
      ? principal / months
      : principal * monthlyRate * ((1 + monthlyRate) ** months)
        / (((1 + monthlyRate) ** months) - 1);

    return {
      emi,
      totalInterest: Math.max(0, emi * months - principal),
    };
  }, [errors, values]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  const fields = [
    {
      name: 'amount',
      label: 'Loan amount',
      hint: 'Enter the amount you plan to borrow.',
      suffix: 'AMOUNT',
      min: '1',
      step: 'any',
    },
    {
      name: 'rate',
      label: 'Annual interest rate',
      hint: 'Use the yearly rate offered by your lender.',
      suffix: '% p.a.',
      min: '0',
      max: '100',
      step: 'any',
    },
    {
      name: 'years',
      label: 'Loan tenure',
      hint: 'Choose a whole number of years (1–50).',
      suffix: 'YEARS',
      min: '1',
      max: '50',
      step: '1',
    },
  ];

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Clearpath home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>clearpath</span>
        </a>
        <span className="topbar-note">PLAN WITH CONFIDENCE</span>
      </header>

      <section className="calculator" id="home" aria-labelledby="page-title">
        <div className="intro">
          <span className="eyebrow"><span className="eyebrow-line" /> LOAN PLANNER</span>
          <h1 id="page-title">Make your next<br />move <span>make sense.</span></h1>
          <p>Get a clear picture of your monthly payments before you commit.</p>
        </div>

        <div className="calculator-card">
          <div className="form-panel">
            <div className="panel-heading">
              <div>
                <span className="step-label">YOUR DETAILS</span>
                <h2>Loan information</h2>
              </div>
              <span className="lock-mark" aria-label="Your details stay in your browser">◎</span>
            </div>

            <form onSubmit={(event) => event.preventDefault()} noValidate>
              {fields.map((field, index) => {
                const errorId = `${field.name}-error`;
                const hintId = `${field.name}-hint`;
                const describedBy = errors[field.name]
                  ? `${hintId} ${errorId}`
                  : hintId;

                return (
                  <div className="field" key={field.name}>
                    <label htmlFor={field.name}>
                      <span className="field-number">0{index + 1}</span>
                      {field.label}
                    </label>
                    <div className={`input-wrap${errors[field.name] ? ' input-error' : ''}`}>
                      <input
                        id={field.name}
                        name={field.name}
                        type="number"
                        inputMode="decimal"
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        value={values[field.name]}
                        onChange={updateField}
                        aria-invalid={Boolean(errors[field.name])}
                        aria-describedby={describedBy}
                      />
                      <span className="input-suffix">{field.suffix}</span>
                    </div>
                    <p className="field-hint" id={hintId}>{field.hint}</p>
                    {errors[field.name] && (
                      <p className="field-error" id={errorId} role="alert">
                        {errors[field.name]}
                      </p>
                    )}
                  </div>
                );
              })}
            </form>
            <p className="privacy-note"><span aria-hidden="true">✦</span> Your numbers stay right here on this device.</p>
          </div>

          <aside className="result-panel" aria-live="polite" aria-label="Estimated repayment">
            <div className="result-heading">
              <span className="step-label">YOUR ESTIMATE</span>
              <span className="estimate-icon" aria-hidden="true">↗</span>
            </div>
            <p className="result-label">Monthly payment</p>
            <p className="emi-value">
              {result ? formatAmount(result.emi) : '—'}
              {result && <span> / month</span>}
            </p>
            <div className="result-divider" />
            <div className="interest-row">
              <div>
                <span className="interest-label">Total interest</span>
                <span className="interest-caption">Over the life of your loan</span>
              </div>
              <strong>{result ? formatAmount(result.totalInterest) : '—'}</strong>
            </div>
            <div className="note-card">
              <span className="note-icon" aria-hidden="true">i</span>
              <p>This is an estimate. Your lender may include fees or use different terms.</p>
            </div>
          </aside>
        </div>

        <footer className="page-footer">
          <span>ESTIMATES, MADE SIMPLE.</span>
          <span>Not financial advice · Results are estimates only</span>
        </footer>
      </section>
    </main>
  );
}
