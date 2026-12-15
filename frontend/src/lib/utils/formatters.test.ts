import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDuration } from './formatters';

describe('Frontend formatters', () => {
  it('formats currency with Free for 0 cents', () => {
    expect(formatCurrency(0)).toBe('Free');
    expect(formatCurrency(4900)).toBe('$49');
    expect(formatCurrency(1950)).toBe('$19.50');
  });

  it('formats lesson and course durations', () => {
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(120)).toBe('2h');
    expect(formatDuration(95)).toBe('1h 35m');
  });
});
