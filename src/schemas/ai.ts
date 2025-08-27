import { z } from 'zod';

export const DevotionOut = z.object({
  title: z.string(),
  verse_ref: z.string().optional(),
  content_md: z.string(),
  tags: z.array(z.string()).default([]),
});

export const GenerateDevotionIn = z.object({
  theme: z.string().optional(),
  verse: z.string().optional(),
  audience: z.enum(['kids', 'adults']).default('adults'),
});

export const PlanTasksOut = z.object({
  tasks: z.array(
    z.object({
      title: z.string(),
      notes: z.string().optional(),
      due_at: z.string().datetime().optional(),
      priority: z.enum(['low', 'med', 'high']).default('med'),
      assignees: z.array(z.string()).default([]),
      recurrence: z.any().optional(),
    }),
  ),
});

export const PlanTasksIn = z.object({
  goal: z.string(),
  time_window: z.string().optional(),
  members: z.array(z.object({ id: z.string(), name: z.string() })).default([]),
  constraints: z.record(z.any()).default({}),
});

export const BudgetCoachOut = z.object({
  recommendations: z.array(z.string()),
  reallocated_limits: z.array(
    z.object({
      category: z.string(),
      limit_cents: z.number(),
    }),
  ),
});

export const BudgetCoachIn = z.object({
  txns: z.array(
    z.object({
      amount_cents: z.number(),
      merchant: z.string().optional(),
      notes: z.string().optional(),
      occurred_at: z.string(),
    }),
  ),
  categories: z.array(z.string()).default([]),
  goal: z.string().optional(),
});

export const MealPlannerOut = z.object({
  week: z.array(
    z.object({
      day: z.number().int().min(0).max(6),
      meals: z.array(
        z.object({
          meal_type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
          name: z.string(),
          serves: z.number().optional(),
        }),
      ),
    }),
  ),
  shoppingList: z.array(
    z.object({
      content: z.string(),
      qty: z.number().optional(),
    }),
  ),
});

export const MealPlannerIn = z.object({
  dietary: z.array(z.string()).default([]),
  budget_per_day: z.number().optional(),
  time_to_cook: z.string().optional(),
  pantry: z.array(z.string()).default([]),
});

export const NaturalRouterOut = z.object({
  intent: z.enum(['tasks', 'budget', 'meals', 'devotions', 'events', 'unknown']),
  entities: z.record(z.any()).default({}),
  suggestedAction: z.string().optional(),
});