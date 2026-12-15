import { useEffect, useState } from "react";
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
import { register, resendVerificationCode, verifyEmail, type UserProfileInput } from "../services/auth";
import { pendingVerificationEmail } from "../services/pendingProfile";

type RegisterProps = {
  verifyAddress?: string;
  onLogin: () => void;
  onVerified: () => void;
};

export default function Register({ onLogin, onVerified, verifyAddress }: RegisterProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    let active = true;
    pendingVerificationEmail().then((savedEmail) => {
      const pendingEmail = verifyAddress || savedEmail;
      if (!active) return;
      if (pendingEmail) {
        setEmail(pendingEmail);
        setAwaitingVerification(true);
      }
      setRestoring(false);
    });
    return () => { active = false; };
  }, [verifyAddress]);

  const formDisabled = loading || (awaitingVerification
    ? !verificationCode.trim()
    : !firstName.trim() || !lastName.trim() || !username.trim() || !phone.trim() || !email.trim() || password.length < 8);

  async function handleSubmit() {
    if (formDisabled) return;
    setMessage("");
    setMessageType("error");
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
      setPassword("");
      setEmail(profile.email);
      setAwaitingVerification(true);
      setMessageType("success");
      setMessage("We sent a verification code to your email.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setLoading(true);
    try {
      await resendVerificationCode(email.trim());
      setVerificationCode("");
      setMessageType("success");
      setMessage("A new code was sent. Use the most recent email.");
    } catch (error) {
      setMessageType("error");
      setMessage(error instanceof Error ? error.message : "Could not resend your code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEmail() {
    if (formDisabled) return;
    setMessage("");
    setMessageType("error");
    setLoading(true);

    try {
      await verifyEmail(email.trim(), verificationCode.trim());
      onVerified();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Email verification failed.");
    } finally {
      setLoading(false);
    }
  }

  if (restoring) {
    return <View style={styles.screen}><ActivityIndicator color="#237b65" /></View>;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.brand}>bubbles.</Text>
          <Text style={styles.title}>{awaitingVerification ? "Verify your email" : "Create your account"}</Text>
          <Text style={styles.subtitle}>
            {awaitingVerification
              ? `Enter the verification code sent to ${email}.`
              : "A little closer to the people in your Bubble."}
          </Text>

          {!awaitingVerification ? (
            <>
              <Text style={styles.label}>First name</Text>
              <TextInput
                autoComplete="given-name"
                maxLength={50}
                onChangeText={setFirstName}
                placeholder="First name"
                placeholderTextColor="#8b9693"
                style={styles.input}
                value={firstName}
              />

              <Text style={styles.label}>Last name</Text>
              <TextInput
                autoComplete="family-name"
                maxLength={50}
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
            </>
          ) : (
            <>
              <Text style={styles.label}>Verification code</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="one-time-code"
                keyboardType="number-pad"
                onChangeText={setVerificationCode}
                onSubmitEditing={handleVerifyEmail}
                placeholder="Enter your code"
                placeholderTextColor="#8b9693"
                style={styles.input}
                value={verificationCode}
              />
            </>
          )}

          {!!message && (
            <Text accessibilityRole="alert" style={messageType === "success" ? styles.success : styles.error}>
              {message}
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={formDisabled}
            onPress={awaitingVerification ? handleVerifyEmail : handleSubmit}
            style={({ pressed }) => [
              styles.primaryButton,
              (pressed || formDisabled) && styles.disabledButton,
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryText}>
                {awaitingVerification ? "Verify email" : "Create account"}
              </Text>
            )}
          </Pressable>

          {awaitingVerification && (
            <Pressable accessibilityRole="button" disabled={loading} style={styles.footer} onPress={handleResend}>
              <Text style={styles.link}>Resend code</Text>
            </Pressable>
          )}

          {awaitingVerification && (
            <Pressable
              accessibilityRole="button"
              disabled={loading}
              style={styles.footer}
              onPress={() => {
                setAwaitingVerification(false);
                setEmail("");
                setVerificationCode("");
                setMessage("");
              }}
            >
              <Text style={styles.link}>Use another email</Text>
            </Pressable>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <Pressable accessibilityRole="button" disabled={loading} onPress={onLogin}>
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
