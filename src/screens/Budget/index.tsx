import React from 'react';
import { View, Text, FlatList, Button, TextInput } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import supabase from '../../lib/supabase';
import { budgetCoach } from '../../lib/ai';

export default function BudgetScreen() {
  const queryClient = useQueryClient();
  const [csvData, setCsvData] = React.useState('');
  const { data: budgets, isLoading } = useQuery(['budgets', 'list'], async () => {
    const { data } = await supabase
      .from('budgets')
      .select('*')
      .order('created_at', { ascending: false });
    return data ?? [];
  });

  const coachMutation = useMutation(async () => {
    // parse csv-like string into transactions
    const lines = csvData.trim().split(/\r?\n/);
    const txns = lines.map((l) => {
      const [occurred_at, amount_cents, merchant] = l.split(',');
      return {
        occurred_at,
        amount_cents: Number(amount_cents),
        merchant,
      };
    });
    const result = await budgetCoach({ txns, categories: [], goal: 'balance' });
    console.log('Budget coach result', result);
  });

  return (
    <View className="flex-1 p-4">
      <Text className="text-xl font-bold mb-4">Budgets</Text>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={budgets}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="p-2 border-b border-gray-200">
              <Text className="font-medium">{item.name}</Text>
              <Text className="text-sm text-gray-500">Period: {item.period}</Text>
            </View>
          )}
        />
      )}
      <View className="mt-4">
        <Text className="font-semibold mb-1">Import Transactions (CSV)</Text>
        <TextInput
          className="border border-gray-300 rounded p-2 h-24"
          multiline
          placeholder="occurred_at,amount_cents,merchant"
          value={csvData}
          onChangeText={setCsvData}
        />
        <View className="mt-2">
          <Button title="Coach" onPress={() => coachMutation.mutate()} disabled={coachMutation.isLoading} />
        </View>
      </View>
    </View>
  );
}