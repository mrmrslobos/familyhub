import React from 'react';
import { View, Text, FlatList } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import supabase from '../../lib/supabase';

export default function CalendarScreen() {
  const { data: events, isLoading } = useQuery(['events', 'list'], async () => {
    const { data } = await supabase
      .from('events')
      .select('*')
      .order('starts_at', { ascending: true });
    return data ?? [];
  });
  return (
    <View className="flex-1 p-4">
      <Text className="text-xl font-bold mb-4">Calendar</Text>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="p-2 border-b border-gray-200">
              <Text className="font-medium">{item.title}</Text>
              <Text className="text-sm text-gray-500">{new Date(item.starts_at).toLocaleString()}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}