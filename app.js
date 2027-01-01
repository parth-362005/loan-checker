// Connects the form on the page to the logic in predict.js
const form = document.getElementById("form");
const result = document.getElementById("result");
const rupees = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

function add(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  result.appendChild(el);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = {};
  for (const [key, value] of new FormData(form)) {
    input[key] = value.trim() === "" ? NaN : Number(value);
  }

  result.replaceChildren();
  result.hidden = false;

  const error = checkInput(input);
  if (error) return add("p", error, "bad");

  const r = predict(input, MODEL);
  add("h2", r.approved ? "Likely approved" : "Likely rejected", r.approved ? "good" : "bad");
  add("p", `Model's approval chance: ${(r.probability * 100).toFixed(0)}%`);
  add("p", `New EMI: ${rupees(r.emi)} per month at ${MODEL.rate}% yearly interest`);
  add("p", `Income going to all EMIs: ${(r.debtRatio * 100).toFixed(0)}%`);
  if (r.tooMuchDebt) add("p", "Rejected by safety rule: EMIs would be over 70% of income.", "bad");
  add("h3", "What affected the model (strongest first)");
  for (const reason of r.reasons) {
    const helps = reason.effect >= 0;
    add("p", `${helps ? "▲ Helps" : "▼ Hurts"}: ${reason.name}`, helps ? "good" : "bad");
  }
});

// A result must never stay on screen after the input changes
form.addEventListener("input", () => (result.hidden = true));
