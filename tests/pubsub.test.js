const { subscribe, publish, _resetSubscribers } = require('../assets/pubsub');

beforeEach(() => {
  _resetSubscribers();
});

describe('subscribe', () => {
  it('registers a callback for a given event', () => {
    const callback = jest.fn();
    subscribe('test-event', callback);
    publish('test-event', { value: 1 });
    expect(callback).toHaveBeenCalledWith({ value: 1 });
  });

  it('allows multiple subscribers for the same event', () => {
    const cb1 = jest.fn();
    const cb2 = jest.fn();
    subscribe('evt', cb1);
    subscribe('evt', cb2);
    publish('evt', 'data');
    expect(cb1).toHaveBeenCalledWith('data');
    expect(cb2).toHaveBeenCalledWith('data');
  });

  it('returns an unsubscribe function', () => {
    const callback = jest.fn();
    const unsubscribe = subscribe('evt', callback);
    expect(typeof unsubscribe).toBe('function');
  });

  it('does not call unsubscribed callbacks', () => {
    const callback = jest.fn();
    const unsubscribe = subscribe('evt', callback);
    unsubscribe();
    publish('evt', 'data');
    expect(callback).not.toHaveBeenCalled();
  });

  it('only removes the specific unsubscribed callback', () => {
    const cb1 = jest.fn();
    const cb2 = jest.fn();
    const unsub1 = subscribe('evt', cb1);
    subscribe('evt', cb2);
    unsub1();
    publish('evt', 'data');
    expect(cb1).not.toHaveBeenCalled();
    expect(cb2).toHaveBeenCalledWith('data');
  });
});

describe('publish', () => {
  it('does nothing when there are no subscribers for the event', () => {
    expect(() => publish('nonexistent', {})).not.toThrow();
  });

  it('passes data to all subscribers', () => {
    const cb = jest.fn();
    subscribe('evt', cb);
    const payload = { items: [1, 2, 3] };
    publish('evt', payload);
    expect(cb).toHaveBeenCalledWith(payload);
  });

  it('calls subscribers in registration order', () => {
    const order = [];
    subscribe('evt', () => order.push('first'));
    subscribe('evt', () => order.push('second'));
    subscribe('evt', () => order.push('third'));
    publish('evt');
    expect(order).toEqual(['first', 'second', 'third']);
  });

  it('does not publish to subscribers of different events', () => {
    const cb = jest.fn();
    subscribe('event-a', cb);
    publish('event-b', 'data');
    expect(cb).not.toHaveBeenCalled();
  });

  it('handles undefined data', () => {
    const cb = jest.fn();
    subscribe('evt', cb);
    publish('evt');
    expect(cb).toHaveBeenCalledWith(undefined);
  });
});
