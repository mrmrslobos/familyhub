// deno-lint-ignore-file no-explicit-any
// This edge function proxies AI requests and returns structured JSON.
// It can be used in production with a real AI provider by setting
// AI_API_BASE and AI_API_KEY environment variables. When those are
// missing the function returns deterministic sample data so the app
// works offline and without an AI key.

import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { z } from "https://esm.sh/zod@3.21.4";

// Define Zod schemas to validate request payloads. Only a subset of
// fields are defined here for brevity. See src/schemas/ai.ts for full
// client side definitions.
const GenerateDevotionIn = z.object({
  theme: z.string().optional(),
  verse: z.string().optional(),
  audience: z.enum(["kids", "adults"]).default("adults"),
});
const DevotionOut = z.object({
  title: z.string(),
  verse_ref: z.string().optional(),
  content_md: z.string(),
  tags: z.array(z.string()).default([]),
});

const PlanTasksIn = z.object({
  goal: z.string(),
  time_window: z.string().optional(),
  members: z
    .array(z.object({ id: z.string(), name: z.string() }))
    .default([]),
  constraints: z.record(z.any()).default({}),
});
const PlanTasksOut = z.object({
  tasks: z.array(
    z.object({
      title: z.string(),
      notes: z.string().optional(),
      due_at: z.string().optional(),
      priority: z.enum(["low", "med", "high"]).default("med"),
      assignees: z.array(z.string()).default([]),
      recurrence: z.any().optional(),
    }),
  ),
});

const BudgetCoachIn = z.object({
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
const BudgetCoachOut = z.object({
  recommendations: z.array(z.string()),
  reallocated_limits: z.array(
    z.object({ category: z.string(), limit_cents: z.number() }),
  ),
});

const MealPlannerIn = z.object({
  dietary: z.array(z.string()).default([]),
  budget_per_day: z.number().optional(),
  time_to_cook: z.string().optional(),
  pantry: z.array(z.string()).default([]),
});
const MealPlannerOut = z.object({
  week: z.array(
    z.object({
      day: z.number().int().min(0).max(6),
      meals: z.array(
        z.object({
          meal_type: z.enum(["breakfast", "lunch", "dinner", "snack"]),
          name: z.string(),
          serves: z.number().optional(),
        }),
      ),
    }),
  ),
  shoppingList: z.array(
    z.object({ content: z.string(), qty: z.number().optional() }),
  ),
});

const NaturalRouterOut = z.object({
  intent: z.enum([
    "tasks",
    "budget",
    "meals",
    "devotions",
    "events",
    "unknown",
  ]),
  entities: z.record(z.any()).default({}),
  suggestedAction: z.string().optional(),
});

// Helper to return deterministic sample responses when no AI key is set.
function getMockResponse(action: string): any {
  switch (action) {
    case "generateDevotion":
      return {
        title: "Hope & Love",
        verse_ref: "John 3:16",
        content_md:
          "For God so loved the world that he gave his one and only Son...",
        tags: ["faith", "love"],
      } satisfies z.infer<typeof DevotionOut>;
    case "planTasks":
      return {
        tasks: [
          {
            title: "Buy balloons",
            notes: "Get colourful balloons",
            due_at: new Date(Date.now() + 86400000).toISOString(),
            priority: "med",
            assignees: [],
            recurrence: null,
          },
          {
            title: "Order cake",
            notes: "Chocolate with sprinkles",
            due_at: new Date(Date.now() + 86400000 * 2).toISOString(),
            priority: "med",
            assignees: [],
            recurrence: null,
          },
        ],
      } satisfies z.infer<typeof PlanTasksOut>;
    case "budgetCoach":
      return {
        recommendations: [
          "Consider reducing dining out expenses",
          "Allocate more to savings",
        ],
        reallocated_limits: [
          { category: "Food", limit_cents: 40000 },
          { category: "Entertainment", limit_cents: 20000 },
        ],
      } satisfies z.infer<typeof BudgetCoachOut>;
    case "mealPlanner":
      return {
        week: Array.from({ length: 7 }, (_, day) => ({
          day,
          meals: [
            { meal_type: "breakfast", name: "Oatmeal", serves: 4 },
            { meal_type: "lunch", name: "Grilled cheese", serves: 4 },
            { meal_type: "dinner", name: "Spaghetti", serves: 4 },
          ],
        })),
        shoppingList: [
          { content: "Oats", qty: 1 },
          { content: "Cheese", qty: 2 },
          { content: "Pasta", qty: 1 },
        ],
      } satisfies z.infer<typeof MealPlannerOut>;
    case "naturalRouter":
      return {
        intent: "tasks",
        entities: {},
        suggestedAction: "create_task",
      } satisfies z.infer<typeof NaturalRouterOut>;
    default:
      return {};
  }
}

// Main handler
const handler = async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  const action = body?.action as string;
  const input = body?.input ?? {};
  if (!action) {
    return new Response(JSON.stringify({ error: "Missing action" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // If no AI key is configured return mock response.
  const apiKey = Deno.env.get("AI_API_KEY");
  if (!apiKey) {
    const result = getMockResponse(action);
    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  }

  // Otherwise call external AI provider. The contract is that the
  // provider accepts the same action and input and returns the output
  // matching our schemas. Errors are passed through.
  const apiBase = Deno.env.get("AI_API_BASE");
  try {
    const res = await fetch(apiBase ?? '', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ action, input }),
    });
    const json = await res.json();
    return new Response(JSON.stringify(json), {
      headers: { 'Content-Type': 'application/json' },
      status: res.status,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Failed to call AI provider', details: String(err) }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
};

serve(handler);