import { describe, expect, it } from 'vitest';
import { calculateNextAverageAccuracy } from '@/lib/game/stats';

describe('profile stat aggregation', () => {
  it('updates rolling average accuracy', () => {
    const next = calculateNextAverageAccuracy({
      currentAverage: 0.5,
      currentAttempts: 2,
      nextAccuracy: 1,
    });

    expect(next).toBeCloseTo(0.666666, 4);
  });
});
