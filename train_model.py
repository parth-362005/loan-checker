"""Trains a small logistic regression model and saves it to model.js.
Run:  python train_model.py     (no extra libraries needed)
The data is MADE UP for this demo. It is not real bank data.
"""
import json, math, random

random.seed(42)
RATE = 11.0  # yearly interest rate assumed for the new loan, in percent


def emi(amount, months):
    r = RATE / 12 / 100
    return amount * r * (1 + r) ** months / ((1 + r) ** months - 1)


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def make_applicant():
    income = random.uniform(15000, 200000)          # per month
    amount = income * 12 * random.uniform(0.1, 5)
    months = random.choice([12, 24, 36, 60, 84, 120])
    score = random.uniform(300, 900)
    old_emi = income * random.uniform(0, 0.5)
    x = [score, (old_emi + emi(amount, months)) / income, amount / (income * 12)]
    # Our own assumed lending pattern, plus randomness
    z = 0.015 * (score - 650) - 8 * (x[1] - 0.5) - 0.5 * (x[2] - 2.5)
    return x, 1 if random.random() < sigmoid(z) else 0


data = [make_applicant() for _ in range(5000)]
train, test = data[:4000], data[4000:]

mean = [sum(x[i] for x, _ in train) / len(train) for i in range(3)]
std = [math.sqrt(sum((x[i] - mean[i]) ** 2 for x, _ in train) / len(train)) for i in range(3)]


def scale(x):
    return [(x[i] - mean[i]) / std[i] for i in range(3)]


rows = [(scale(x), y) for x, y in train]
w, b = [0.0, 0.0, 0.0], 0.0
for _ in range(600):
    gw, gb = [0.0, 0.0, 0.0], 0.0
    for x, y in rows:
        err = sigmoid(b + sum(w[i] * x[i] for i in range(3))) - y
        gb += err
        for i in range(3):
            gw[i] += err * x[i]
    b -= 0.5 * gb / len(rows)
    w = [w[i] - 0.5 * gw[i] / len(rows) for i in range(3)]

right = sum((sigmoid(b + sum(w[i] * v for i, v in enumerate(scale(x)))) >= 0.5) == (y == 1)
            for x, y in test)
model = {"rate": RATE, "mean": mean, "std": std, "weights": w, "bias": b,
         "accuracy": right / len(test)}

with open("model.js", "w") as f:
    f.write("// Made by train_model.py. Do not edit by hand.\nconst MODEL = "
            + json.dumps(model, indent=2) + ";\n")
print("Saved model.js. Test accuracy:", round(model["accuracy"] * 100, 1), "%")
