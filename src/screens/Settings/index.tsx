import React from 'react';
import { View, Text, Button, Switch } from 'react-native';
import { useUIStore } from '../../state/uiStore';
import { useAuthStore } from '../../state/authStore';

export default function SettingsScreen() {
  const { theme, toggleTheme } = useUIStore();
  const { signOut } = useAuthStore();
  return (
    <View className="flex-1 p-4">
      <Text className="text-xl font-bold mb-4">Settings</Text>
      <View className="flex-row items-center justify-between mb-4">
        <Text>Dark mode</Text>
        <Switch value={theme === 'dark'} onValueChange={toggleTheme} />
      </View>
      <Button title="Sign out" onPress={signOut} />
    </View>
  );
}