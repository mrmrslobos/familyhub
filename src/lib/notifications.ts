import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import supabase from './supabase';

export async function registerForPushNotificationsAsync() {
  let token;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    console.warn('Failed to get push token');
    return;
  }
  token = (await Notifications.getExpoPushTokenAsync()).data;
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
    });
  }
  return token;
}

export async function savePushToken(token: string) {
  const user = supabase.auth.user();
  if (!user) return;
  const { data, error } = await supabase
    .from('push_tokens')
    .upsert({ user_id: user.id, token, platform: Platform.OS }, { onConflict: ['user_id', 'token'] });
  if (error) console.error('Error saving push token', error);
  return data;
}