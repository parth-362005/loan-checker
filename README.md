# Loan Approval Checker

A small web page that estimates whether a loan is likely to be approved, and shows why.

**Live page:**https://preeminent-licorice-660890.netlify.app

**This is a demo.** The model is trained on made-up data, so it is not a real loan decision.

## How it works
1. `index.html` shows the form.
2. `app.js` reads what you type.
3. `predict.js` checks the input, calculates the new EMI and runs the model.
4. `model.js` holds the trained numbers. It is created by `train_model.py`.
5. The result and the reasons appear on the page. Everything runs in your browser.

## Model
Logistic regression using credit score, share of income going to EMIs, and loan size compared with yearly income.
A separate safety rule rejects a loan if EMIs would be over 70% of income.

The test accuracy printed by `train_model.py` only shows that the model learned the pattern we made up.
It says nothing about real loans.

## Limits
- Made-up training data
- One fixed interest rate (11%)
- No check of age, job type or documents

## Run it
- Open `index.html` in a browser.
- Train again: `python train_model.py`
- Test (needs Node.js): `node test.js`
