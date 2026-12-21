import { describe, expect, it } from 'vitest';
import { scoreMatch } from '../src/services/matchingService.js';

const lost = {
  category: 'Electronics',
  location: 'North Library, second floor',
  color: 'Black',
  description: 'Small wireless earbuds in a charcoal charging case',
  date: '2026-10-10T12:00:00.000Z',
};

describe('deterministic lost/found matching', () => {
  it('gives a perfect score when all five attributes match', () => {
    const result = scoreMatch(lost, { ...lost });
    expect(result.score).toBe(100);
    expect(result.matchingAttributes).toEqual(['Category', 'Location', 'Color', 'Description', 'Date']);
  });

  it('rewards partial similarities and falls as the report dates diverge', () => {
    const near = scoreMatch(lost, {
      ...lost,
      location: 'North Library',
      color: 'White',
      description: 'Wireless earbuds in a charcoal case',
      date: '2026-10-25T12:00:00.000Z',
    });
    const datedNear = scoreMatch(lost, { ...lost, date: '2026-10-25T12:00:00.000Z' });
    const datedFar = scoreMatch(lost, { ...lost, date: '2026-12-15T12:00:00.000Z' });
    expect(datedNear.score).toBeGreaterThan(datedFar.score);
    expect(near.score).toBeGreaterThan(30);
    expect(near.matchingAttributes).toContain('Location');
  });

  it('returns zero for entirely unrelated reports', () => {
    expect(scoreMatch(lost, {
      category: 'Clothing',
      location: 'South Gym',
      color: 'Red',
      description: 'Wool scarf',
      date: '2027-01-20T12:00:00.000Z',
    }).score).toBe(0);
  });
});
