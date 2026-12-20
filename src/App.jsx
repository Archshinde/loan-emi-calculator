import { useMemo, useState } from 'react';
import { Calculator, IndianRupee, RotateCcw, WalletCards } from 'lucide-react';

// Keep the form empty so every calculation is based on values entered by the user.
const initialValues = {
  amount: '',
  rate: '',
  tenure: '',
};

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

/**
 * Calculates EMI using the reducing-balance formula.
 * P = principal, r = monthly interest rate, n = number of monthly instalments.
 */
function calculateLoan(principal, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100;

  // At 0% interest, the principal is divided equally across all months.
  const emi = monthlyRate === 0
    ? principal / months
    : (principal * monthlyRate) /
      -Math.expm1(-months * Math.log1p(monthlyRate));

  const totalPayment = emi * months;
  const totalInterest = Math.max(0, totalPayment - principal);

  // Protect the UI from displaying Infinity or NaN for extreme inputs.
  if (![emi, totalPayment, totalInterest].every(Number.isFinite)) {
    return null;
  }

  return { emi, totalPayment, totalInterest };
}

function validate(values) {
  const errors = {};
  const amount = Number(values.amount);
  const rate = Number(values.rate);
  const tenure = Number(values.tenure);

  if (values.amount.trim() === '' || !Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Enter a loan amount greater than 0.';
  } else if (amount > Number.MAX_SAFE_INTEGER) {
    errors.amount = 'Enter an amount within the supported numeric range.';
  }

  if (values.rate.trim() === '' || !Number.isFinite(rate) || rate < 0) {
    errors.rate = 'Enter a valid annual interest rate of 0% or more.';
  }

  if (values.tenure.trim() === '' || !Number.isSafeInteger(tenure) || tenure < 1) {
    errors.tenure = 'Enter a whole number of months greater than 0.';
  }

  return errors;
}

function App() {
  const [values, setValues] = useState(initialValues);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [calculationError, setCalculationError] = useState('');

  const errors = useMemo(() => validate(values), [values]);

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setResult(null);
    setCalculationError('');
  };

  const handleCalculate = (event) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (Object.keys(errors).length > 0) {
      setResult(null);
      setCalculationError('');
      return;
    }

    const calculation = calculateLoan(
      Number(values.amount),
      Number(values.rate),
      Number(values.tenure),
    );

    if (!calculation) {
      setResult(null);
      setCalculationError('These values are too large to calculate safely. Please review your inputs.');
      return;
    }

    setCalculationError('');
    setResult(calculation);
  };

  const handleReset = () => {
    setValues(initialValues);
    setHasSubmitted(false);
    setResult(null);
    setCalculationError('');
  };

  const showError = (field) => hasSubmitted && errors[field];

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="EMI calculator home">
          <span className="brand-mark"><Calculator size={21} strokeWidth={2.2} /></span>
          <span>EMI<span className="brand-light">wise</span></span>
        </a>
        <span className="topbar-note">A simple way to plan your loan</span>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <span className="eyebrow">LOAN PLANNER</span>
          <h1>Know your EMI.<br /><span>Plan with confidence.</span></h1>
          <p>Estimate your monthly instalment, interest cost and total repayment before you take a loan.</p>
        </div>
        <div className="hero-icon" aria-hidden="true"><WalletCards size={76} strokeWidth={1.2} /></div>
      </section>

      <section className="calculator-layout" aria-label="Loan EMI calculator">
        <form className="input-card" onSubmit={handleCalculate} noValidate>
          <div className="card-heading">
            <div>
              <span className="section-kicker">YOUR LOAN DETAILS</span>
              <h2>Calculate your EMI</h2>
            </div>
            <span className="heading-icon"><Calculator size={20} /></span>
          </div>

          <div className="field-group">
            <label htmlFor="amount">Loan amount (₹)</label>
            <div className={`input-wrap ${showError('amount') ? 'has-error' : ''}`}>
              <span className="input-prefix"><IndianRupee size={17} /></span>
              <input
                id="amount"
                type="number"
                min="0.01"
                step="any"
                inputMode="decimal"
                placeholder="Enter loan amount"
                value={values.amount}
                onChange={update('amount')}
                aria-invalid={Boolean(showError('amount'))}
                aria-describedby={showError('amount') ? 'amount-error' : 'amount-help'}
              />
            </div>
            {showError('amount')
              ? <p className="error" id="amount-error">{errors.amount}</p>
              : <p className="field-help" id="amount-help">Enter the principal you want to borrow.</p>}
          </div>

          <div className="field-group">
            <label htmlFor="rate">Annual interest rate (%)</label>
            <div className={`input-wrap ${showError('rate') ? 'has-error' : ''}`}>
              <input
                id="rate"
                className="no-prefix"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                placeholder="Enter annual interest rate"
                value={values.rate}
                onChange={update('rate')}
                aria-invalid={Boolean(showError('rate'))}
                aria-describedby={showError('rate') ? 'rate-error' : 'rate-help'}
              />
              <span className="input-suffix">% p.a.</span>
            </div>
            {showError('rate')
              ? <p className="error" id="rate-error">{errors.rate}</p>
              : <p className="field-help" id="rate-help">Enter the yearly interest charged by the lender. Zero is allowed.</p>}
          </div>

          <div className="field-group">
            <label htmlFor="tenure">Loan tenure (months)</label>
            <div className={`input-wrap ${showError('tenure') ? 'has-error' : ''}`}>
              <input
                id="tenure"
                className="no-prefix"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                placeholder="Enter tenure in months"
                value={values.tenure}
                onChange={update('tenure')}
                aria-invalid={Boolean(showError('tenure'))}
                aria-describedby={showError('tenure') ? 'tenure-error' : 'tenure-help'}
              />
              <span className="input-suffix">Months</span>
            </div>
            {showError('tenure')
              ? <p className="error" id="tenure-error">{errors.tenure}</p>
              : <p className="field-help" id="tenure-help">Enter a whole number of months greater than zero.</p>}
          </div>

          <div className="form-actions">
            <button className="primary-button" type="submit">Calculate EMI <span aria-hidden="true">→</span></button>
            <button className="reset-button" type="button" onClick={handleReset}><RotateCcw size={15} /> Reset</button>
          </div>
          {calculationError && <p className="error" role="alert">{calculationError}</p>}
        </form>

        <section className="result-card" aria-live="polite" aria-label="EMI calculation result">
          <div className="result-topline">
            <span className="section-kicker">YOUR ESTIMATE</span>
            <span className="result-status"><span /> {result ? 'Ready' : hasSubmitted && Object.keys(errors).length ? 'Check inputs' : 'Awaiting details'}</span>
          </div>
          {result ? (
            <>
              <p className="result-label">Your monthly EMI</p>
              <p className="emi-value">{currency.format(result.emi)}</p>
              <p className="result-subtitle">Pay this estimated amount every month</p>
              <div className="result-divider" />
              <div className="breakdown-row"><span>Principal amount</span><strong>{currency.format(Number(values.amount))}</strong></div>
              <div className="breakdown-row"><span>Total interest</span><strong>{currency.format(result.totalInterest)}</strong></div>
              <div className="breakdown-row total-row"><span>Total repayment</span><strong>{currency.format(result.totalPayment)}</strong></div>
              <div className="share-note"><span className="mini-dot" /> Interest is {((result.totalInterest / result.totalPayment) * 100).toFixed(1)}% of your total repayment.</div>
            </>
          ) : (
            <div className="empty-result">
              <span className="empty-icon"><Calculator size={30} /></span>
              <h3>{hasSubmitted && Object.keys(errors).length ? 'Please check your inputs' : 'Results will appear here'}</h3>
              <p>Enter your loan amount, annual interest rate and tenure, then select Calculate EMI to see your repayment breakdown.</p>
            </div>
          )}
        </section>
      </section>

      <footer className="footer">
        <p>Calculation uses the standard reducing-balance EMI formula.</p>
        <p className="disclaimer">This is an estimate for planning purposes. Actual loan terms may vary by lender.</p>
      </footer>
    </main>
  );
}

export default App;
