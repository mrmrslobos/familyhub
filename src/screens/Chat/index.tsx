import React from 'react';
import { View, Text, FlatList, TextInput, Button } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import supabase from '../../lib/supabase';

export default function ChatScreen() {
  const queryClient = useQueryClient();
  const [message, setMessage] = React.useState('');

  const { data: messages, isLoading } = useQuery(['chat', 'messages'], async () => {
    const { data } = await supabase
      .from('chat_messages')
      .select('*, members!chat_messages_sender_id_fkey(display_name)')
      .order('created_at', { ascending: true });
    return data ?? [];
  });

  const sendMutation = useMutation(async (content: string) => {
    const user = supabase.auth.user();
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({ family_id: null, sender_id: user.id, content })
      .select();
    if (error) throw error;
    return data;
  }, {
    onSuccess: () => {
      queryClient.invalidateQueries(['chat', 'messages']);
    },
  });

  const handleSend = () => {
    if (message.trim().length === 0) return;
    sendMutation.mutate(message);
    setMessage('');
  };

  return (
    <View className="flex-1 p-4">
      <Text className="text-xl font-bold mb-4">Family Chat</Text>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="p-2">
              <Text className="font-semibold">{item.members?.display_name ?? 'Unknown'}</Text>
              <Text>{item.content}</Text>
            </View>
          )}
        />
      )}
      <View className="flex-row mt-auto space-x-2">
        <TextInput
          className="flex-1 border border-gray-300 rounded p-2"
          placeholder="Type a message"
          value={message}
          onChangeText={setMessage}
        />
        <Button title="Send" onPress={handleSend} disabled={sendMutation.isLoading} />
      </View>
    </View>
  );
}