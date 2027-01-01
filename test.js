// Run:  node test.js
const assert = require("assert");
const fs = require("fs");
const { checkInput, predict, monthlyEmi } = require("./predict.js");
const MODEL = new Function(fs.readFileSync("model.js", "utf8") + "return MODEL;")();

const good = { income: 100000, amount: 500000, months: 60, score: 820, oldEmi: 0 };
assert.strictEqual(checkInput(good), null);
assert.ok(checkInput({ ...good, score: 1000 }));
assert.ok(checkInput({ ...good, income: 0 }));
assert.ok(checkInput({ ...good, amount: NaN }));
assert.strictEqual(Math.round(monthlyEmi(100000, 12, 12)), 8885);
assert.strictEqual(predict(good, MODEL).approved, true);
assert.strictEqual(predict({ ...good, score: 350, oldEmi: 40000 }, MODEL).approved, false);
assert.strictEqual(predict({ ...good, amount: 10000000 }, MODEL).approved, false);
assert.ok(predict(good, MODEL).probability > predict({ ...good, score: 500 }, MODEL).probability);
console.log("All tests passed");
