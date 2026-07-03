const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { computeAvgRating, sortByAvgRating } = require('../src/utils/storeHelpers');

describe('storeHelpers', () => {
  it('computes average rating', () => {
    assert.equal(computeAvgRating([]), null);
    assert.equal(computeAvgRating([{ value: 4 }, { value: 2 }]), 3);
  });

  it('sorts stores by average rating', () => {
    const stores = [
      { name: 'A', avgRating: 2 },
      { name: 'B', avgRating: 5 },
      { name: 'C', avgRating: null },
    ];
    const sorted = sortByAvgRating(stores, 'desc');
    assert.equal(sorted[0].name, 'B');
    assert.equal(sorted[2].name, 'C');
  });
});
