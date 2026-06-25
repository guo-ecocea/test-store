const ON_CHANGE_DEBOUNCE_TIMER = 300;

const PUB_SUB_EVENTS = {
  cartUpdate: 'cart-update',
  quantityUpdate: 'quantity-update',
  optionValueSelectionChange: 'option-value-selection-change',
  variantChange: 'variant-change',
  cartError: 'cart-error',
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ON_CHANGE_DEBOUNCE_TIMER, PUB_SUB_EVENTS };
}
