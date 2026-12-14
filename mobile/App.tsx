import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import HomeMap from './components/HomeMap';
import HomeSheet from './components/HomeSheet';
import { logout } from './src/services/auth';

export default function HomeScreen() {
  const router = useRouter();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.replace('/login');
    }
  }

  return (
    <View style={styles.container}>
      <HomeMap />
      <HomeSheet />

      <Pressable onPress={handleLogout} style={styles.signOutButton}>
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  signOutButton: { position: 'absolute', top: 52, right: 18, zIndex: 20, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, backgroundColor: '#ffffffee' },
  signOutText: { color: '#237b65', fontSize: 13, fontWeight: '700' },
});
