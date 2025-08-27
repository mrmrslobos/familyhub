import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

// Share a text as a temporary file. On iOS/Android this will open the
// system share sheet. If the platform does not support sharing
// nothing happens.
export async function shareText(filename: string, content: string) {
  const uri = `${FileSystem.cacheDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(uri, content);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri);
  }
}