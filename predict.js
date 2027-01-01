// The logic: check the input, run the model, explain the result.
const LIMITS = {
  income: [1000, 10000000, "Monthly income"],
  amount: [1000, 1000000000, "Loan amount"],
  months: [6, 360, "Loan period (months)"],
  score: [300, 900, "Credit score"],
  oldEmi: [0, 10000000, "Current EMIs"],
};
const MAX_DEBT_RATIO = 0.7; // safety rule on top of the model

function checkInput(input) {
  for (const [key, [min, max, label]] of Object.entries(LIMITS)) {
    const v = input[key];
    if (!Number.isFinite(v) || v < min || v > max) {
      return `${label} must be between ${min} and ${max}.`;
    }
  }
  return null;
}

function monthlyEmi(amount, months, yearlyRate) {
  const r = yearlyRate / 12 / 100;
  const g = Math.pow(1 + r, months);
  return (amount * r * g) / (g - 1);
}

function predict(input, model) {
  const emi = monthlyEmi(input.amount, input.months, model.rate);
  const debtRatio = (input.oldEmi + emi) / input.income;
  const values = [input.score, debtRatio, input.amount / (input.income * 12)];
  const names = ["Credit score", "Share of income going to EMIs", "Loan size compared with yearly income"];

  // How much each value helps (+) or hurts (-), compared with an average applicant
  const effects = values.map((v, i) => ({
    name: names[i],
    effect: (model.weights[i] * (v - model.mean[i])) / model.std[i],
  }));
  const z = effects.reduce((sum, e) => sum + e.effect, model.bias);
  const probability = 1 / (1 + Math.exp(-z));
  const tooMuchDebt = debtRatio > MAX_DEBT_RATIO;

  return {
    emi,
    debtRatio,
    probability,
    tooMuchDebt,
    approved: probability >= 0.5 && !tooMuchDebt,
    reasons: effects.sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect)),
  };
}

if (typeof module !== "undefined") module.exports = { checkInput, predict, monthlyEmi };
