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
import { register, type UserProfileInput } from "../services/auth";

type RegisterProps = {
  onLogin: () => void;
};

export default function Register({ onLogin }: RegisterProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      const profile: UserProfileInput = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        phone: phone.trim(),
        email: email.trim(),
      };
      await register(profile, password);
      setSuccess(true);
      setMessage("Account created. Verify your email if required, then sign in to finish your profile.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Registration failed.");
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
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>A little closer to the people in your Bubble.</Text>

        <Text style={styles.label}>First name</Text>
        <TextInput
          autoComplete="given-name"
          onChangeText={setFirstName}
          placeholder="First name"
          placeholderTextColor="#8b9693"
          style={styles.input}
          value={firstName}
        />

        <Text style={styles.label}>Last name</Text>
        <TextInput
          autoComplete="family-name"
          onChangeText={setLastName}
          placeholder="Last name"
          placeholderTextColor="#8b9693"
          style={styles.input}
          value={lastName}
        />

        <Text style={styles.label}>Username</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="username"
          maxLength={30}
          onChangeText={setUsername}
          placeholder="Choose a username"
          placeholderTextColor="#8b9693"
          style={styles.input}
          value={username}
        />

        <Text style={styles.label}>Phone</Text>
        <TextInput
          autoComplete="tel"
          keyboardType="phone-pad"
          maxLength={16}
          onChangeText={setPhone}
          placeholder="Phone number"
          placeholderTextColor="#8b9693"
          style={styles.input}
          value={phone}
        />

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
          autoComplete="new-password"
          onChangeText={setPassword}
          onSubmitEditing={handleSubmit}
          placeholder="At least 8 characters"
          placeholderTextColor="#8b9693"
          secureTextEntry
          style={styles.input}
          value={password}
        />

        {!!message && <Text accessibilityRole="alert" style={success ? styles.success : styles.error}>{message}</Text>}

        <Pressable
          accessibilityRole="button"
          disabled={loading || success || !firstName.trim() || !lastName.trim() || !username.trim() || !phone.trim() || !email.trim() || password.length < 8}
          onPress={handleSubmit}
          style={({ pressed }) => [
            styles.primaryButton,
            (pressed || loading || success || !firstName.trim() || !lastName.trim() || !username.trim() || !phone.trim() || !email.trim() || password.length < 8) && styles.disabledButton,
          ]}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Create account</Text>}
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable accessibilityRole="button" onPress={onLogin}>
            <Text style={styles.link}> Sign in</Text>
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
  brand: { marginBottom: 24, color: "#237b65", fontSize: 24, fontWeight: "800" },
  title: { color: "#173b33", fontSize: 27, fontWeight: "700" },
  subtitle: { marginTop: 8, marginBottom: 22, color: "#687772", fontSize: 15, lineHeight: 22 },
  label: { marginBottom: 8, color: "#27453e", fontSize: 14, fontWeight: "600" },
  input: { minHeight: 50, marginBottom: 16, paddingHorizontal: 14, borderWidth: 1, borderColor: "#d8e2dd", borderRadius: 12, color: "#19352e", fontSize: 16 },
  error: { marginBottom: 14, color: "#b42318", fontSize: 14, lineHeight: 20 },
  success: { marginBottom: 14, color: "#237b65", fontSize: 14, lineHeight: 20 },
  primaryButton: { minHeight: 52, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: "#237b65" },
  disabledButton: { opacity: 0.58 },
  primaryText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 22 },
  footerText: { color: "#687772", fontSize: 14 },
  link: { color: "#237b65", fontSize: 14, fontWeight: "700" },
});
