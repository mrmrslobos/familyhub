import React from 'react';
import { View, Text, FlatList, Button, TextInput } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import supabase from '../../lib/supabase';
import { generateDevotion } from '../../lib/ai';

export default function DevotionsScreen() {
  const queryClient = useQueryClient();
  const [theme, setTheme] = React.useState('');

  const { data: devotions, isLoading } = useQuery(['devotions', 'list'], async () => {
    const { data } = await supabase
      .from('devotions')
      .select('*')
      .order('created_at', { ascending: false });
    return data ?? [];
  });

  const createMutation = useMutation(async () => {
    // call AI to generate a devotion
    const ai = await generateDevotion({ theme: theme || undefined });
    // insert into database
    const { error } = await supabase.from('devotions').insert({
      family_id: null, // will be set by RLS if family context exists
      title: ai.title,
      verse_ref: ai.verse_ref ?? null,
      content_md: ai.content_md,
      tags: ai.tags,
    });
    if (error) throw error;
  }, {
    onSuccess: () => {
      setTheme('');
      queryClient.invalidateQueries(['devotions', 'list']);
    },
  });

  return (
    <View className="flex-1 p-4">
      <Text className="text-xl font-bold mb-4">Devotions</Text>
      <View className="flex-row mb-4 space-x-2">
        <TextInput
          className="flex-1 border border-gray-300 rounded p-2"
          placeholder="Theme (optional)"
          value={theme}
          onChangeText={setTheme}
        />
        <Button title="Generate" onPress={() => createMutation.mutate()} disabled={createMutation.isLoading} />
      </View>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={devotions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="p-2 border-b border-gray-200">
              <Text className="font-medium">{item.title}</Text>
              <Text className="text-sm text-gray-500">{item.verse_ref}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}