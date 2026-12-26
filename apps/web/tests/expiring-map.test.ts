import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ExpiringMap } from '@/lib/expiring-map';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('forgets entries after their lifetime', () => {
  const map = new ExpiringMap<number>(1000, 10);
  map.set('a', 1);
  vi.advanceTimersByTime(999);
  expect(map.get('a')).toBe(1);
  vi.advanceTimersByTime(1);
  expect(map.get('a')).toBeUndefined();
});

it('drops the oldest entry when full', () => {
  const map = new ExpiringMap<number>(1000, 2);
  map.set('a', 1);
  map.set('b', 2);
  map.set('a', 3);
  map.set('c', 4);
  expect([map.get('a'), map.get('b'), map.get('c')]).toEqual([3, undefined, 4]);
});
