# Loan EMI Calculator

A responsive loan EMI calculator built with React and Vite. Users enter a loan amount, annual interest rate and tenure in months to calculate the monthly EMI, total interest and total repayment.

## Features

- Accepts user-entered loan amounts, annual interest rates and tenures; no sample values are prefilled.
- Calculates EMI using the reducing-balance formula.
- Displays monthly EMI, principal, total interest and total repayment.
- Validates empty, non-positive or non-numeric loan amounts, negative or invalid interest rates, and invalid tenure values.
- Supports a 0% annual interest rate.
- Clears stale results when an input changes and provides a Reset action.
- Responsive layout for desktop and mobile.

## Run locally

**Requirements:** Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

To create and preview a production build:

```bash
npm run build
npm run preview
```

## EMI formula

Let:
- `P` = principal loan amount
- `r` = monthly interest rate (`annual rate / 12 / 100`)
- `n` = tenure in months

For a non-zero interest rate:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
```

For a 0% interest rate:

```text
EMI = P / n
```

Then:

```text
Total repayment = EMI × n
Total interest  = Total repayment - P
```

The implementation uses numerically stable JavaScript functions for the non-zero interest formula and checks that the resulting values are finite.

## Validation

- Loan amount must be a finite positive number within JavaScript's safe numeric range.
- Annual interest rate must be a finite number greater than or equal to 0%.
- Tenure must be a positive whole number within JavaScript's safe integer range.
- The calculator does not impose an arbitrary business maximum for loan amount, interest rate or tenure. Extremely large values that JavaScript cannot calculate safely are rejected with an explanatory message.

## Tech stack

- React
- Vite
- JavaScript
- CSS
- Lucide React icons

## Note

This calculator provides an estimate for learning and planning purposes. Actual lender calculations, fees and repayment terms may differ.
