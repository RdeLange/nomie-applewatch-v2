import { describe, it, expect, vi, afterEach } from 'vitest';
import { sync, repeatTick, startRepeatSync, REPEAT_MS } from '../sync.svelte';

// The repeat reads the switch from storage each tick and does nothing while it is off. The timer starts once.
const plugin = (values: Record<string, unknown>) => ({
  storage: {
    init: async () => {},
    getItem: (key: string) => values[key],
    setItem: async () => {},
  },
  searchNotes: async () => [],
  getTrackable: async () => null,
});

afterEach(() => {
  vi.useRealTimers();
});

describe('repeat sync', () => {
  it('does nothing when the switch is off in storage', async () => {
    sync.plugin = plugin({ synconstart: false });
    sync.ready = true;
    const fetchFn = vi.fn();
    await repeatTick(fetchFn as any);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('starts one timer, however often it is asked', () => {
    vi.useFakeTimers();
    startRepeatSync();
    startRepeatSync();
    expect(vi.getTimerCount()).toBe(1);
    expect(REPEAT_MS).toBe(60_000);
  });
});
