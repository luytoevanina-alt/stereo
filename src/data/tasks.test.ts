import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CALCULATION_QUESTIONS,
  COUNTING_QUESTIONS,
  ELEMENT_QUESTIONS,
  EQUATION_QUESTIONS,
  FILL_BLANK_QUESTIONS,
} from './tasks';

test('all tasks have valid non-empty options and valid correct IDs', () => {
  ELEMENT_QUESTIONS.forEach((q) => {
    assert.ok(q.options.some((o) => o.id === q.correctOptionId), `Invalid correctOptionId in ${q.id}`);
  });

  COUNTING_QUESTIONS.forEach((q) => {
    assert.ok(q.options.some((o) => o.id === q.correctOptionId), `Invalid correctOptionId in ${q.id}`);
  });

  CALCULATION_QUESTIONS.forEach((q) => {
    assert.ok(q.options.some((o) => o.id === q.correctOptionId), `Invalid correctOptionId in ${q.id}`);
  });

  EQUATION_QUESTIONS.forEach((q) => {
    assert.ok(q.equationOptions.some((o) => o.id === q.correctEquationId), `Invalid eq in ${q.id}`);
    assert.ok(q.valueOptions.some((o) => o.id === q.correctValueId), `Invalid val in ${q.id}`);
  });

  FILL_BLANK_QUESTIONS.forEach((q) => {
    q.blanks.forEach((b) => {
      assert.ok(q.wordBank.includes(b.correctWord), `Missing word "${b.correctWord}" in ${q.id}`);
    });
  });
});

test('calculation questions match exact stereometry formulas', () => {
  CALCULATION_QUESTIONS.forEach((q) => {
    const { a, b, c } = q.given;
    if (q.targetType === 'diagonal') {
      const d2 = a * a + b * b + c * c;
      if (q.id === 'calc-1') assert.equal(Math.sqrt(d2), 7);
      if (q.id === 'calc-2') assert.equal(d2, 50); // 5*sqrt(2)
      if (q.id === 'calc-6') assert.equal(d2, 29); // sqrt(29)
    } else if (q.targetType === 'lateralArea') {
      assert.equal(2 * (a + b) * c, 64);
    } else if (q.targetType === 'totalArea') {
      assert.equal(2 * (a * b + b * c + a * c), 52);
    } else if (q.targetType === 'volume') {
      assert.equal(a * b * c, 120);
    }
  });
});
