import supabase from '../lib/supabase';
import { TaskSchema, Task } from '../schemas/domain';

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((t) => TaskSchema.parse(t));
}

export async function createTask(task: Partial<Task>): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
    .single();
  if (error) throw error;
  return TaskSchema.parse(data);
}