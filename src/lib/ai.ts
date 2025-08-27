import supabase from './supabase';
import {
  DevotionOut,
  GenerateDevotionIn,
  PlanTasksIn,
  PlanTasksOut,
  BudgetCoachIn,
  BudgetCoachOut,
  MealPlannerIn,
  MealPlannerOut,
  NaturalRouterOut,
} from '../schemas/ai';

// Helper to invoke the AI edge function. You normally shouldn't call
// the AI provider directly from the client; instead call this
// wrapper which uses Supabase functions. When AI_API_KEY is absent
// the server will return sample data.
async function invokeAI(action: string, input: any) {
  const { data, error } = await supabase.functions.invoke('ai', {
    body: { action, input },
  });
  if (error) throw error;
  return data as unknown;
}

export async function generateDevotion(input: GenerateDevotionIn): Promise<DevotionOut> {
  const data = await invokeAI('generateDevotion', input);
  return DevotionOut.parse(data);
}

export async function planTasks(input: PlanTasksIn): Promise<PlanTasksOut> {
  const data = await invokeAI('planTasks', input);
  return PlanTasksOut.parse(data);
}

export async function budgetCoach(input: BudgetCoachIn): Promise<BudgetCoachOut> {
  const data = await invokeAI('budgetCoach', input);
  return BudgetCoachOut.parse(data);
}

export async function mealPlanner(input: MealPlannerIn): Promise<MealPlannerOut> {
  const data = await invokeAI('mealPlanner', input);
  return MealPlannerOut.parse(data);
}

export async function naturalRouter(prompt: string): Promise<NaturalRouterOut> {
  const data = await invokeAI('naturalRouter', { prompt });
  return NaturalRouterOut.parse(data);
}