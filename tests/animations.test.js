let animationsModule;

beforeAll(() => {
  // animations.js references Shopify.designMode and throttle on load
  window.Shopify = { designMode: false };
  window.throttle = (fn) => fn;

  animationsModule = require('../assets/animations');
});

describe('percentageSeen', () => {
  const createMockElement = (top, height) => ({
    getBoundingClientRect: () => ({ top }),
    offsetHeight: height,
  });

  it('returns 0 when element is below the viewport', () => {
    Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true });

    const element = createMockElement(1000, 200);
    expect(animationsModule.percentageSeen(element)).toBe(0);
  });

  it('returns 100 when element is completely scrolled past', () => {
    Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
    Object.defineProperty(window, 'scrollY', { value: 1500, writable: true });

    const element = createMockElement(-200, 100);
    // elementPositionY = -200 + 1500 = 1300, elementPositionY + height = 1400, scrollY = 1500
    // 1400 < 1500, so returns 100
    expect(animationsModule.percentageSeen(element)).toBe(100);
  });

  it('returns a value between 0 and 100 when element is partially visible', () => {
    Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
    Object.defineProperty(window, 'scrollY', { value: 100, writable: true });

    const element = createMockElement(400, 200);
    const result = animationsModule.percentageSeen(element);
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThanOrEqual(100);
  });

  it('calculates correct percentage for an element at the top of viewport', () => {
    Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true });

    // element at top=500, height=200
    // elementPositionY = 500 + 0 = 500
    // distance = 0 + 1000 - 500 = 500
    // percentage = 500 / ((1000 + 200) / 100) = 500 / 12 = 41.67 -> 42
    const element = createMockElement(500, 200);
    expect(animationsModule.percentageSeen(element)).toBe(42);
  });
});

describe('onIntersection', () => {
  it('removes offscreen class when element is intersecting', () => {
    const target = document.createElement('div');
    target.classList.add('scroll-trigger--offscreen');

    const observer = { unobserve: jest.fn() };
    const entries = [{ isIntersecting: true, target }];

    animationsModule.onIntersection(entries, observer);

    expect(target.classList.contains('scroll-trigger--offscreen')).toBe(false);
    expect(observer.unobserve).toHaveBeenCalledWith(target);
  });

  it('sets animation order when element has data-cascade attribute', () => {
    const target = document.createElement('div');
    target.classList.add('scroll-trigger--offscreen');
    target.setAttribute('data-cascade', '');

    const observer = { unobserve: jest.fn() };
    const entries = [{ isIntersecting: true, target }];

    animationsModule.onIntersection(entries, observer);

    expect(target.getAttribute('style')).toContain('--animation-order');
  });

  it('adds offscreen class when element is not intersecting', () => {
    const target = document.createElement('div');
    target.classList.add('scroll-trigger--cancel');

    const observer = { unobserve: jest.fn() };
    const entries = [{ isIntersecting: false, target }];

    animationsModule.onIntersection(entries, observer);

    expect(target.classList.contains('scroll-trigger--offscreen')).toBe(true);
    expect(target.classList.contains('scroll-trigger--cancel')).toBe(false);
  });
});

describe('animation constants', () => {
  it('exports the correct trigger classname', () => {
    expect(animationsModule.SCROLL_ANIMATION_TRIGGER_CLASSNAME).toBe('scroll-trigger');
  });

  it('exports the correct offscreen classname', () => {
    expect(animationsModule.SCROLL_ANIMATION_OFFSCREEN_CLASSNAME).toBe('scroll-trigger--offscreen');
  });

  it('exports the correct zoom-in trigger classname', () => {
    expect(animationsModule.SCROLL_ZOOM_IN_TRIGGER_CLASSNAME).toBe('animate--zoom-in');
  });

  it('exports the correct cancel classname', () => {
    expect(animationsModule.SCROLL_ANIMATION_CANCEL_CLASSNAME).toBe('scroll-trigger--cancel');
  });
});

describe('initializeScrollAnimationTrigger', () => {
  it('adds design-mode class in design mode', () => {
    const container = document.createElement('div');
    const trigger = document.createElement('div');
    trigger.classList.add('scroll-trigger');
    container.appendChild(trigger);

    animationsModule.initializeScrollAnimationTrigger(container, true);

    expect(trigger.classList.contains('scroll-trigger--design-mode')).toBe(true);
  });

  it('does nothing when no trigger elements exist', () => {
    const container = document.createElement('div');
    expect(() => animationsModule.initializeScrollAnimationTrigger(container)).not.toThrow();
  });
});
