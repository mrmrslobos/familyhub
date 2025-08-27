import React from 'react';
import { View, Text, Button, FlatList } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import supabase from '../../lib/supabase';
import { mealPlanner } from '../../lib/ai';

export default function MealsScreen() {
  const queryClient = useQueryClient();
  const { data: plans, isLoading } = useQuery(['meal_plan', 'list'], async () => {
    const { data } = await supabase
      .from('meal_plan')
      .select('*')
      .order('week_start', { ascending: false });
    return data ?? [];
  });

  const plannerMutation = useMutation(async () => {
    const ai = await mealPlanner({ dietary: [], pantry: [] });
    // Here you would insert ai.week and ai.shoppingList into database
    console.log('Meal planner result', ai);
  });

  return (
    <View className="flex-1 p-4">
      <Text className="text-xl font-bold mb-4">Meals</Text>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={plans}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="p-2 border-b border-gray-200">
              <Text className="font-medium">
                Week starting {new Date(item.week_start).toLocaleDateString()}
              </Text>
            </View>
          )}
        />
      )}
      <View className="mt-4">
        <Button title="Generate Meal Plan" onPress={() => plannerMutation.mutate()} disabled={plannerMutation.isLoading} />
      </View>
    </View>
  );
}