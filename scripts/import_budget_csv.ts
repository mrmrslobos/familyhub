import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

/**
 * Import a CSV file of transactions and call the AI budget coach.
 * The CSV should have a header row and at least the following columns:
 * occurred_at (ISO date), amount_cents (integer), merchant (string)
 * Example:
 *   occurred_at,amount_cents,merchant
 *   2025-01-01T00:00:00Z,1234,Supermarket
 */
async function run() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Usage: tsx scripts/import_budget_csv.ts <file.csv>');
    process.exit(1);
  }
  const raw = fs.readFileSync(filePath, 'utf-8').trim();
  const lines = raw.split(/\r?\n/);
  const header = lines.shift()?.split(',') ?? [];
  const txns = lines.map((line) => {
    const cols = line.split(',');
    const record: any = {};
    header.forEach((h, idx) => {
      record[h] = cols[idx];
    });
    return {
      amount_cents: Number(record.amount_cents),
      merchant: record.merchant,
      notes: record.notes || null,
      occurred_at: record.occurred_at,
    };
  });
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    throw new Error('Missing Supabase URL or anon key');
  }
  const supabase = createClient(url, anon);
  const { data, error } = await supabase.functions.invoke('ai', {
    body: { action: 'budgetCoach', input: { txns, categories: [], goal: 'balance' } },
  });
  if (error) throw error;
  console.log(JSON.stringify(data, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});