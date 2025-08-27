import { describe, it, expect } from 'vitest';
import {
  DevotionOut,
  PlanTasksOut,
  BudgetCoachOut,
  MealPlannerOut,
  NaturalRouterOut,
} from '../../src/schemas/ai';

describe('AI Zod schemas', () => {
  it('validates DevotionOut', () => {
    const sample = {
      title: 'Hope',
      verse_ref: 'John 3:16',
      content_md: 'For God so loved...',
      tags: ['faith'],
    };
    expect(() => DevotionOut.parse(sample)).not.toThrow();
  });
  it('validates PlanTasksOut', () => {
    const sample = {
      tasks: [
        {
          title: 'Test',
          notes: 'note',
          due_at: new Date().toISOString(),
          priority: 'med',
          assignees: [],
        },
      ],
    };
    expect(() => PlanTasksOut.parse(sample)).not.toThrow();
  });
  it('validates BudgetCoachOut', () => {
    const sample = {
      recommendations: ['save more'],
      reallocated_limits: [
        { category: 'Food', limit_cents: 1000 },
      ],
    };
    expect(() => BudgetCoachOut.parse(sample)).not.toThrow();
  });
  it('validates MealPlannerOut', () => {
    const sample = {
      week: [
        {
          day: 0,
          meals: [
            { meal_type: 'breakfast', name: 'Oats', serves: 2 },
          ],
        },
      ],
      shoppingList: [ { content: 'Oats', qty: 1 } ],
    };
    expect(() => MealPlannerOut.parse(sample)).not.toThrow();
  });
  it('validates NaturalRouterOut', () => {
    const sample = {
      intent: 'tasks',
      entities: {},
      suggestedAction: 'create_task',
    };
    expect(() => NaturalRouterOut.parse(sample)).not.toThrow();
  });
});