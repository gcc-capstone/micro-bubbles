import { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput,
} from 'react-native';
import { validate } from '../src/lib/validation';
import { getCurrentUser } from '../src/services/auth';

export type ScreenProps = {
  onSwitch: () => void;
  onAuthenticated: () => void;
};

type Props = ScreenProps & {
  registering: boolean;
  submit: (email: string, password: string, name: string) => Promise<void>;
};

export default function AuthForm({ registering, submit, onSwitch, onAuthenticated }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const problem = validate(email, password, registering ? name : undefined);
    if (problem) {
      setMessage(problem);
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await submit(email.trim(), password, name.trim());
      if (await getCurrentUser()) onAuthenticated();
      else setMessage(registering
        ? 'Account created. Check your email, then sign in.'
        : 'Could not restore your session. Please sign in again.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{registering ? 'Create an account' : 'Sign in to Bubbles'}</Text>
        {registering && (
          <TextInput style={styles.input} placeholder="Full name" accessibilityLabel="Full name"
            autoComplete="name" value={name} onChangeText={setName} editable={!loading} />
        )}
        <TextInput style={styles.input} placeholder="Email" accessibilityLabel="Email"
          autoCapitalize="none" autoCorrect={false} keyboardType="email-address"
          autoComplete="email" value={email} onChangeText={setEmail} editable={!loading} />
        <TextInput style={styles.input} placeholder="Password" accessibilityLabel="Password"
          secureTextEntry autoCapitalize="none" autoComplete={registering ? 'new-password' : 'current-password'}
          value={password} onChangeText={setPassword} editable={!loading} />
        {message ? <Text accessibilityRole="alert">{message}</Text> : null}
        <Pressable accessibilityRole="button" disabled={loading} onPress={handleSubmit} style={styles.button}>
          <Text style={styles.label}>{loading ? 'Please wait…' : registering ? 'Register' : 'Sign in'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={loading} onPress={onSwitch}>
          <Text style={styles.link}>{registering ? 'Back to sign in' : 'Create an account'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  form: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 },
  title: { fontWeight: '700', fontSize: 26 },
  input: { borderWidth: 1, borderColor: '#87948f', borderRadius: 12, padding: 14, fontSize: 16 },
  button: { backgroundColor: '#166347', padding: 16, borderRadius: 12 },
  label: { color: 'white', textAlign: 'center', fontWeight: '600' },
  link: { color: '#166347', textAlign: 'center', padding: 14 },
});
