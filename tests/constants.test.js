const { ON_CHANGE_DEBOUNCE_TIMER, PUB_SUB_EVENTS } = require('../assets/constants');

describe('ON_CHANGE_DEBOUNCE_TIMER', () => {
  it('is set to 300ms', () => {
    expect(ON_CHANGE_DEBOUNCE_TIMER).toBe(300);
  });

  it('is a number', () => {
    expect(typeof ON_CHANGE_DEBOUNCE_TIMER).toBe('number');
  });
});

describe('PUB_SUB_EVENTS', () => {
  it('defines cartUpdate event', () => {
    expect(PUB_SUB_EVENTS.cartUpdate).toBe('cart-update');
  });

  it('defines quantityUpdate event', () => {
    expect(PUB_SUB_EVENTS.quantityUpdate).toBe('quantity-update');
  });

  it('defines optionValueSelectionChange event', () => {
    expect(PUB_SUB_EVENTS.optionValueSelectionChange).toBe('option-value-selection-change');
  });

  it('defines variantChange event', () => {
    expect(PUB_SUB_EVENTS.variantChange).toBe('variant-change');
  });

  it('defines cartError event', () => {
    expect(PUB_SUB_EVENTS.cartError).toBe('cart-error');
  });

  it('contains exactly 5 event types', () => {
    expect(Object.keys(PUB_SUB_EVENTS)).toHaveLength(5);
  });

  it('has unique event values', () => {
    const values = Object.values(PUB_SUB_EVENTS);
    expect(new Set(values).size).toBe(values.length);
  });
});
