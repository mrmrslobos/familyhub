import React from 'react';
import { View, Text, ScrollView, TextInput, Button } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import supabase from '../../lib/supabase';
import { naturalRouter, planTasks } from '../../lib/ai';

export default function HomeScreen() {
  const [prompt, setPrompt] = React.useState('');

  // Example query to fetch due tasks (not displayed for brevity)
  const { data: tasks } = useQuery(['tasks', 'due'], async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .lt('due_at', new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString());
    return data ?? [];
  });

  const handleAskAI = async () => {
    if (!prompt) return;
    try {
      const result = await naturalRouter(prompt);
      console.log('Natural router result', result);
      // You could navigate based on intent here
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ScrollView className="flex-1 p-4 space-y-4">
      <Text className="text-xl font-bold">Today Overview</Text>
      <View>
        <Text>Due tasks: {tasks?.length ?? 0}</Text>
        {/* Additional summary components can go here */}
      </View>
      <View className="mt-4">
        <Text className="font-semibold mb-1">Ask Family AI</Text>
        <TextInput
          className="border border-gray-300 rounded p-2"
          placeholder="e.g. Plan birthday party this Saturday"
          value={prompt}
          onChangeText={setPrompt}
        />
        <View className="mt-2">
          <Button title="Ask" onPress={handleAskAI} />
        </View>
      </View>
    </ScrollView>
  );
}