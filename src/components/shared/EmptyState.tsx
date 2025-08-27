import React from 'react';
import { View, Text } from 'react-native';

interface Props {
  message: string;
}

export default function EmptyState({ message }: Props) {
  return (
    <View className="p-4 items-center justify-center">
      <Text className="text-gray-500">{message}</Text>
    </View>
  );
}