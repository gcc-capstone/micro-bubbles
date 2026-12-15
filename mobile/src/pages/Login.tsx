import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { login } from "../services/auth";

type LoginProps = {
  onSignedIn: (user: { id: string; name: string; email: string }) => void;
  onRegister: () => void;
  onVerify: (email: string) => void;
};

export default function Login({ onSignedIn, onRegister, onVerify }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setMessage("");
    setLoading(true);

    try {
      const user = await login(email.trim(), password);
      if (user) onSignedIn(user);
      else onVerify(email.trim());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.brand}>bubbles.</Text>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to continue to your Bubbles.</Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor="#8b9693"
          style={styles.input}
          value={email}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="current-password"
          onChangeText={setPassword}
          onSubmitEditing={handleSubmit}
          placeholder="Your password"
          placeholderTextColor="#8b9693"
          secureTextEntry
          style={styles.input}
          value={password}
        />

        {!!message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}

        <Pressable
          accessibilityRole="button"
          disabled={loading || !email.trim() || !password}
          onPress={handleSubmit}
          style={({ pressed }) => [
            styles.primaryButton,
            (pressed || loading || !email.trim() || !password) && styles.disabledButton,
          ]}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Sign in</Text>}
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to Bubbles?</Text>
          <Pressable accessibilityRole="button" onPress={onRegister}>
            <Text style={styles.link}> Create an account</Text>
          </Pressable>
        </View>
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", backgroundColor: "#f3f7f4", padding: 24 },
  content: { flexGrow: 1, justifyContent: "center", paddingVertical: 24 },
  card: { width: "100%", maxWidth: 440, alignSelf: "center", padding: 28, borderRadius: 24, backgroundColor: "#fff" },
  brand: { marginBottom: 28, color: "#237b65", fontSize: 24, fontWeight: "800" },
  title: { color: "#173b33", fontSize: 27, fontWeight: "700" },
  subtitle: { marginTop: 8, marginBottom: 26, color: "#687772", fontSize: 15, lineHeight: 22 },
  label: { marginBottom: 8, color: "#27453e", fontSize: 14, fontWeight: "600" },
  input: { minHeight: 50, marginBottom: 18, paddingHorizontal: 14, borderWidth: 1, borderColor: "#d8e2dd", borderRadius: 12, color: "#19352e", fontSize: 16 },
  error: { marginBottom: 14, color: "#b42318", fontSize: 14, lineHeight: 20 },
  primaryButton: { minHeight: 52, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: "#237b65" },
  disabledButton: { opacity: 0.58 },
  primaryText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  footerText: { color: "#687772", fontSize: 14 },
  link: { color: "#237b65", fontSize: 14, fontWeight: "700" },
});
