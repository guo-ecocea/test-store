// Tests for the Shopify utility functions defined in global.js
// These are the Shopify.* utility methods that exist on the global Shopify object.

beforeAll(() => {
  // Ensure globals are set up (global.js was already loaded in other tests,
  // but jest may isolate - re-require to be safe)
  global.subscribe = jest.fn(() => jest.fn());
  global.PUB_SUB_EVENTS = { quantityUpdate: 'quantity-update' };
  window.Shopify = window.Shopify || {};
  global.Shopify = window.Shopify;
  require('../assets/global');
});

describe('Shopify.bind', () => {
  it('binds a function to a given scope', () => {
    const scope = { value: 42 };
    const fn = function () {
      return this.value;
    };
    const bound = Shopify.bind(fn, scope);
    expect(bound()).toBe(42);
  });

  it('passes arguments through to the bound function', () => {
    const scope = {};
    const fn = function (a, b) {
      return a + b;
    };
    const bound = Shopify.bind(fn, scope);
    expect(bound(3, 4)).toBe(7);
  });
});

describe('Shopify.setSelectorByValue', () => {
  it('selects the option matching the given value', () => {
    document.body.innerHTML = `
      <select id="test-select">
        <option value="us">United States</option>
        <option value="ca">Canada</option>
        <option value="uk">United Kingdom</option>
      </select>
    `;
    const selector = document.getElementById('test-select');
    const result = Shopify.setSelectorByValue(selector, 'ca');
    expect(result).toBe(1);
    expect(selector.selectedIndex).toBe(1);
  });

  it('selects the option matching innerHTML', () => {
    document.body.innerHTML = `
      <select id="test-select">
        <option value="1">Apple</option>
        <option value="2">Banana</option>
      </select>
    `;
    const selector = document.getElementById('test-select');
    const result = Shopify.setSelectorByValue(selector, 'Banana');
    expect(result).toBe(1);
    expect(selector.selectedIndex).toBe(1);
  });

  it('returns undefined when no match found', () => {
    document.body.innerHTML = `
      <select id="test-select">
        <option value="a">A</option>
      </select>
    `;
    const selector = document.getElementById('test-select');
    const result = Shopify.setSelectorByValue(selector, 'nonexistent');
    expect(result).toBeUndefined();
  });
});

describe('Shopify.postLink', () => {
  let originalSubmit;

  beforeEach(() => {
    originalSubmit = HTMLFormElement.prototype.submit;
    HTMLFormElement.prototype.submit = jest.fn();
  });

  afterEach(() => {
    HTMLFormElement.prototype.submit = originalSubmit;
  });

  it('creates and submits a form with the given path', () => {
    Shopify.postLink('/cart/update');
    expect(HTMLFormElement.prototype.submit).toHaveBeenCalled();
  });

  it('uses post method by default', () => {
    let capturedForm;
    HTMLFormElement.prototype.submit = jest.fn(function () {
      capturedForm = this;
    });

    Shopify.postLink('/cart/update');
    expect(capturedForm.getAttribute('method')).toBe('post');
    expect(capturedForm.getAttribute('action')).toBe('/cart/update');
  });

  it('accepts custom method and parameters', () => {
    let capturedForm;
    HTMLFormElement.prototype.submit = jest.fn(function () {
      capturedForm = this;
    });

    Shopify.postLink('/address/1', {
      method: 'delete',
      parameters: { _method: 'delete' },
    });
    expect(capturedForm.getAttribute('method')).toBe('delete');
    const hiddenInput = capturedForm.querySelector('input[name="_method"]');
    expect(hiddenInput).not.toBeNull();
    expect(hiddenInput.value).toBe('delete');
  });
});

describe('Shopify.CountryProvinceSelector', () => {
  it('initializes with country and province selectors', () => {
    document.body.innerHTML = `
      <select id="country" data-default="Canada">
        <option value="US" data-provinces='[["CA","California"],["NY","New York"]]'>United States</option>
        <option value="CA" data-provinces='[["ON","Ontario"],["QC","Quebec"]]'>Canada</option>
      </select>
      <select id="province" data-default="Ontario"></select>
    `;

    const selector = new Shopify.CountryProvinceSelector('country', 'province', {
      hideElement: 'province',
    });

    expect(selector.countryEl).toBe(document.getElementById('country'));
    expect(selector.provinceEl).toBe(document.getElementById('province'));
  });

  it('populates provinces when country is selected', () => {
    document.body.innerHTML = `
      <select id="country2" data-default="US">
        <option value="US" data-provinces='[["CA","California"],["NY","New York"]]'>United States</option>
        <option value="CA" data-provinces='[]'>Canada</option>
      </select>
      <select id="province2" data-default=""></select>
    `;

    new Shopify.CountryProvinceSelector('country2', 'province2', {
      hideElement: 'province2',
    });

    const provinceEl = document.getElementById('province2');
    expect(provinceEl.options.length).toBe(2);
    expect(provinceEl.options[0].value).toBe('CA');
    expect(provinceEl.options[0].textContent).toBe('California');
  });

  it('hides province container when country has no provinces', () => {
    document.body.innerHTML = `
      <select id="country3" data-default="CA">
        <option value="US" data-provinces='[["CA","California"]]'>United States</option>
        <option value="CA" data-provinces='[]'>Canada</option>
      </select>
      <select id="province3" data-default=""></select>
    `;

    new Shopify.CountryProvinceSelector('country3', 'province3', {
      hideElement: 'province3',
    });

    const provinceEl = document.getElementById('province3');
    expect(provinceEl.style.display).toBe('none');
  });
});
