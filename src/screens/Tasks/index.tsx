import React from 'react';
import { View, Text, FlatList, Button, TextInput } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import supabase from '../../lib/supabase';

export default function TasksScreen() {
  const queryClient = useQueryClient();
  const [title, setTitle] = React.useState('');

  const { data: tasks, isLoading } = useQuery(['tasks', 'all'], async () => {
    const { data } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
    return data ?? [];
  });

  const mutation = useMutation(
    async (title: string) => {
      const { data, error } = await supabase.from('tasks').insert({ title }).select();
      if (error) throw error;
      return data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['tasks', 'all']);
      },
    },
  );

  const handleAdd = () => {
    if (title.trim().length === 0) return;
    mutation.mutate(title);
    setTitle('');
  };

  return (
    <View className="flex-1 p-4">
      <Text className="text-xl font-bold mb-4">Tasks</Text>
      <View className="flex-row mb-4 space-x-2">
        <TextInput
          className="flex-1 border border-gray-300 rounded p-2"
          placeholder="New task"
          value={title}
          onChangeText={setTitle}
        />
        <Button title="Add" onPress={handleAdd} disabled={mutation.isLoading} />
      </View>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="p-2 border-b border-gray-200">
              <Text className="font-medium">{item.title}</Text>
              {item.notes && <Text className="text-sm text-gray-500">{item.notes}</Text>}
            </View>
          )}
        />
      )}
    </View>
  );
}