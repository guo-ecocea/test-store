// global.js has many side effects on load (DOM queries, customElements.define, etc.)
// We set up the required DOM structure and globals before requiring it.

let SectionId, debounce, throttle, fetchConfig, onKeyUpEscape, HTMLUpdateUtility, getFocusableElements;

beforeAll(() => {
  // Provide globals that global.js expects
  window.Shopify = window.Shopify || {};
  global.Shopify = window.Shopify;

  // Provide stubs for pubsub functions used by QuantityInput
  global.subscribe = jest.fn(() => jest.fn());
  global.PUB_SUB_EVENTS = {
    cartUpdate: 'cart-update',
    quantityUpdate: 'quantity-update',
    optionValueSelectionChange: 'option-value-selection-change',
    variantChange: 'variant-change',
    cartError: 'cart-error',
  };

  const mod = require('../assets/global');
  SectionId = mod.SectionId;
  debounce = mod.debounce;
  throttle = mod.throttle;
  fetchConfig = mod.fetchConfig;
  onKeyUpEscape = mod.onKeyUpEscape;
  HTMLUpdateUtility = mod.HTMLUpdateUtility;
  getFocusableElements = mod.getFocusableElements;
});

describe('SectionId', () => {
  it('parseId extracts the section id from a qualified id', () => {
    expect(SectionId.parseId('template--22224696705326__main')).toBe('template--22224696705326');
  });

  it('parseSectionName extracts the section name', () => {
    expect(SectionId.parseSectionName('template--22224696705326__main')).toBe('main');
  });

  it('getIdForSection builds a qualified section id', () => {
    expect(SectionId.getIdForSection('template--22224696705326', 'recommended-products'))
      .toBe('template--22224696705326__recommended-products');
  });

  it('parseId handles ids with multiple dashes', () => {
    expect(SectionId.parseId('template--123--456__section-name')).toBe('template--123--456');
  });

  it('parseSectionName returns undefined for ids without separator', () => {
    expect(SectionId.parseSectionName('no-separator-here')).toBeUndefined();
  });

  it('round-trips through getIdForSection then parseId/parseSectionName', () => {
    const sectionId = 'template--999';
    const sectionName = 'featured';
    const qualified = SectionId.getIdForSection(sectionId, sectionName);
    expect(SectionId.parseId(qualified)).toBe(sectionId);
    expect(SectionId.parseSectionName(qualified)).toBe(sectionName);
  });
});

describe('debounce', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('delays function execution', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 200);
    debounced('arg1');
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledWith('arg1');
  });

  it('resets the delay on subsequent calls', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 200);
    debounced();
    jest.advanceTimersByTime(100);
    debounced();
    jest.advanceTimersByTime(100);
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('only calls the function once after rapid calls', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 100);
    for (let i = 0; i < 10; i++) {
      debounced(i);
    }
    jest.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(9);
  });

  it('passes all arguments to the debounced function', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 50);
    debounced('a', 'b', 'c');
    jest.advanceTimersByTime(50);
    expect(fn).toHaveBeenCalledWith('a', 'b', 'c');
  });
});

describe('throttle', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('executes the function immediately on first call', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 1000);
    throttled('first');
    expect(fn).toHaveBeenCalledWith('first');
  });

  it('blocks subsequent calls within the delay period', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 1000);
    throttled('a');
    jest.advanceTimersByTime(500);
    throttled('b');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('allows calls after the delay period has passed', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 100);
    throttled('a');
    jest.advanceTimersByTime(200);
    throttled('b');
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

describe('fetchConfig', () => {
  it('returns POST method by default', () => {
    const config = fetchConfig();
    expect(config.method).toBe('POST');
  });

  it('defaults to json Accept header', () => {
    const config = fetchConfig();
    expect(config.headers['Accept']).toBe('application/json');
  });

  it('sets Content-Type to application/json', () => {
    const config = fetchConfig();
    expect(config.headers['Content-Type']).toBe('application/json');
  });

  it('accepts a custom type parameter', () => {
    const config = fetchConfig('javascript');
    expect(config.headers['Accept']).toBe('application/javascript');
  });
});

describe('onKeyUpEscape', () => {
  it('closes the nearest open details element on Escape', () => {
    document.body.innerHTML = `
      <details open>
        <summary aria-expanded="true">Toggle</summary>
        <div class="content">Content</div>
      </details>
    `;
    const summary = document.querySelector('summary');
    const details = document.querySelector('details');
    summary.focus = jest.fn();

    const event = {
      code: 'Escape',
      target: summary,
    };

    onKeyUpEscape(event);
    expect(details.hasAttribute('open')).toBe(false);
    expect(summary.getAttribute('aria-expanded')).toBe('false');
    expect(summary.focus).toHaveBeenCalled();
  });

  it('does nothing for non-Escape keys', () => {
    document.body.innerHTML = `
      <details open>
        <summary aria-expanded="true">Toggle</summary>
        <div>Content</div>
      </details>
    `;
    const event = {
      code: 'Enter',
      target: document.querySelector('summary'),
    };
    onKeyUpEscape(event);
    expect(document.querySelector('details').hasAttribute('open')).toBe(true);
  });

  it('does nothing when target is not inside an open details', () => {
    document.body.innerHTML = '<div id="outside">Text</div>';
    const event = {
      code: 'Escape',
      target: document.querySelector('#outside'),
    };
    expect(() => onKeyUpEscape(event)).not.toThrow();
  });
});

describe('HTMLUpdateUtility.setInnerHTML', () => {
  it('sets innerHTML on an element', () => {
    const el = document.createElement('div');
    HTMLUpdateUtility.setInnerHTML(el, '<p>Hello</p>');
    expect(el.querySelector('p').textContent).toBe('Hello');
  });

  it('reinjects script tags for execution', () => {
    const el = document.createElement('div');
    HTMLUpdateUtility.setInnerHTML(el, '<script>var testVar = 42;</script>');
    const scripts = el.querySelectorAll('script');
    expect(scripts.length).toBe(1);
  });
});

describe('getFocusableElements', () => {
  it('returns focusable elements from a container', () => {
    document.body.innerHTML = `
      <div id="container">
        <a href="#">Link</a>
        <button>Button</button>
        <input type="text" />
        <input type="hidden" />
        <textarea></textarea>
        <select><option>opt</option></select>
        <div>Not focusable</div>
      </div>
    `;
    const container = document.getElementById('container');
    const elements = getFocusableElements(container);
    // a, button, input[text], textarea, select = 5 (hidden input excluded)
    expect(elements.length).toBe(5);
  });

  it('excludes disabled buttons', () => {
    document.body.innerHTML = `
      <div id="container">
        <button disabled>Disabled</button>
        <button>Enabled</button>
      </div>
    `;
    const container = document.getElementById('container');
    const elements = getFocusableElements(container);
    expect(elements.length).toBe(1);
  });

  it('returns empty array for container with no focusable elements', () => {
    document.body.innerHTML = '<div id="container"><p>text</p></div>';
    const container = document.getElementById('container');
    const elements = getFocusableElements(container);
    expect(elements).toEqual([]);
  });
});
