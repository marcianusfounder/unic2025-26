import test from 'node:test';
import assert from 'node:assert/strict';

// Synthetic model recovered from the public Minha Bolsa frontend bundle.
// This models only the visible client-side gate; it never contacts INAGBE.
function blocksRenewal({ status, frequencyYear, courseDuration }) {
  if (status === 'CONCLUIDO') return true;
  return Number(frequencyYear) >= Number(courseDuration) && status === 'APROVADO';
}

test('CONCLUIDO blocks independently of course duration', () => {
  assert.equal(blocksRenewal({ status: 'CONCLUIDO', frequencyYear: 1, courseDuration: 5 }), true);
});

test('APROVADO at or beyond registered duration blocks', () => {
  assert.equal(blocksRenewal({ status: 'APROVADO', frequencyYear: 4, courseDuration: 4 }), true);
  assert.equal(blocksRenewal({ status: 'APROVADO', frequencyYear: 5, courseDuration: 4 }), true);
});

test('APROVADO below registered duration does not trigger this gate', () => {
  assert.equal(blocksRenewal({ status: 'APROVADO', frequencyYear: 4, courseDuration: 5 }), false);
});

test('missing duration becomes NaN and does not trigger the numeric comparison', () => {
  assert.equal(blocksRenewal({ status: 'APROVADO', frequencyYear: 4, courseDuration: undefined }), false);
});

test('other statuses do not trigger this gate', () => {
  assert.equal(blocksRenewal({ status: 'EM_AVALIACAO', frequencyYear: 5, courseDuration: 4 }), false);
});
