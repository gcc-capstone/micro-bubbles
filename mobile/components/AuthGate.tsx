import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import App from '../App';
import Login from '../src/pages/Login';
import Register from '../src/pages/Register';
import { getCurrentUser, logout } from '../src/services/auth';

export default function AuthGate() {
  const [screen, setScreen] = useState<'checking' | 'retry' | 'login' | 'register' | 'home'>('checking');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (screen !== 'checking') return;
    let active = true;
    getCurrentUser().then(user => {
      if (active) setScreen(user ? 'home' : 'login');
    }).catch(() => {
      if (active) setScreen('retry');
    });
    return () => { active = false; };
  }, [screen]);

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await logout();
      setScreen('login');
    } catch {
      setError('Could not sign out. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const Form = screen === 'login' ? Login : Register;

  return (
    <SafeAreaProvider>
      {screen === 'checking' || screen === 'retry' ? (
        <View style={styles.center}>
          {screen === 'retry' ? (
            <>
              <Text>Could not check your session.</Text>
              <Button title="Retry" onPress={() => { setScreen('checking'); }} />
            </>
          ) : <ActivityIndicator />}
        </View>
      ) : screen === 'home' ? (
        <>
          <SafeAreaView edges={['top']} style={styles.header}>
            <Text>{error}</Text>
            <Button title="Sign out" disabled={busy} onPress={signOut} />
          </SafeAreaView>
          <App />
        </>
      ) : (
        <Form onSwitch={() => setScreen(screen === 'login' ? 'register' : 'login')}
          onAuthenticated={() => setScreen('home')} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12 },
});
