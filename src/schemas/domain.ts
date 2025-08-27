import { z } from 'zod';

export const MemberSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  family_id: z.string().uuid(),
  role: z.enum(['owner', 'parent', 'child']),
  display_name: z.string(),
  avatar_url: z.string().nullable(),
});

export const TaskSchema = z.object({
  id: z.string().uuid(),
  family_id: z.string().uuid(),
  title: z.string(),
  notes: z.string().nullable(),
  due_at: z.string().datetime().nullable(),
  priority: z.enum(['low', 'med', 'high']).default('med'),
  status: z.enum(['todo', 'doing', 'done', 'blocked']).default('todo'),
  assignees: z.array(z.string()).default([]),
  list_id: z.string().uuid().nullable(),
  recurrence: z.any().nullable(),
  created_by: z.string().uuid().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const EventSchema = z.object({
  id: z.string().uuid(),
  family_id: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  starts_at: z.string().datetime(),
  ends_at: z.string().datetime().nullable(),
  location: z.string().nullable(),
  all_day: z.boolean().default(false),
  created_by: z.string().uuid().nullable(),
  attendees: z.array(z.string()).default([]),
  reminders: z.any().nullable(),
  created_at: z.string().datetime(),
});

export type Member = z.infer<typeof MemberSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type Event = z.infer<typeof EventSchema>;