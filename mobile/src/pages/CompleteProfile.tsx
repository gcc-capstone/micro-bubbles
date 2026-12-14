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
import { useRouter } from "expo-router";
import {
  completeUserProfile,
  getCurrentUser,
  getCurrentUserProfile,
  getPendingProfile,
  type UserProfileInput,
} from "../services/auth";

export default function CompleteProfile() {
  const router = useRouter();
  const pending = getPendingProfile();
  const [email, setEmail] = useState(pending?.email ?? "");
  const [firstName, setFirstName] = useState(pending?.firstName ?? "");
  const [lastName, setLastName] = useState(pending?.lastName ?? "");
  const [username, setUsername] = useState(pending?.username ?? "");
  const [phone, setPhone] = useState(pending?.phone ?? "");
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then(async (user) => {
        if (!active) return;
        if (!user) {
          router.replace("/login");
          return;
        }
        setEmail(user.email);
        try {
          const profile = await getCurrentUserProfile();
          if (profile) router.replace("/");
        } catch {
          // Allow the user to submit the profile and show any insert policy error there.
        }
      })
      .catch((error) => {
        if (active) {
          setMessage(error instanceof Error ? error.message : "Could not load your profile.");
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit() {
    setMessage("");
    setLoading(true);

    const profile: UserProfileInput = {
      username: username.trim(),
      phone: phone.trim(),
      email,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    };

    try {
      await completeUserProfile(profile);
      router.replace("/");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#237b65" /></View>;
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.brand}>bubbles.</Text>
          <Text style={styles.title}>Finish your profile</Text>
          <Text style={styles.subtitle}>Add the details needed to set up your Bubbles account.</Text>

          <Text style={styles.label}>First name</Text>
          <TextInput autoComplete="given-name" onChangeText={setFirstName} placeholder="First name" style={styles.input} value={firstName} />

          <Text style={styles.label}>Last name</Text>
          <TextInput autoComplete="family-name" onChangeText={setLastName} placeholder="Last name" style={styles.input} value={lastName} />

          <Text style={styles.label}>Username</Text>
          <TextInput autoCapitalize="none" autoComplete="username" maxLength={30} onChangeText={setUsername} placeholder="Choose a username" style={styles.input} value={username} />

          <Text style={styles.label}>Phone</Text>
          <TextInput autoComplete="tel" keyboardType="phone-pad" maxLength={16} onChangeText={setPhone} placeholder="Phone number" style={styles.input} value={phone} />

          {!!message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}

          <Pressable
            accessibilityRole="button"
            disabled={loading || !firstName.trim() || !lastName.trim() || !username.trim() || !phone.trim()}
            onPress={handleSubmit}
            style={({ pressed }) => [styles.button, (pressed || loading || !firstName.trim() || !lastName.trim() || !username.trim() || !phone.trim()) && styles.disabled]}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save profile</Text>}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f3f7f4", padding: 24 },
  content: { flexGrow: 1, justifyContent: "center", paddingVertical: 24 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f7f4" },
  card: { width: "100%", maxWidth: 440, alignSelf: "center", padding: 28, borderRadius: 24, backgroundColor: "#fff" },
  brand: { marginBottom: 24, color: "#237b65", fontSize: 24, fontWeight: "800" },
  title: { color: "#173b33", fontSize: 27, fontWeight: "700" },
  subtitle: { marginTop: 8, marginBottom: 22, color: "#687772", fontSize: 15, lineHeight: 22 },
  label: { marginBottom: 8, color: "#27453e", fontSize: 14, fontWeight: "600" },
  input: { minHeight: 50, marginBottom: 16, paddingHorizontal: 14, borderWidth: 1, borderColor: "#d8e2dd", borderRadius: 12, color: "#19352e", fontSize: 16 },
  error: { marginBottom: 14, color: "#b42318", fontSize: 14, lineHeight: 20 },
  button: { minHeight: 52, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: "#237b65" },
  disabled: { opacity: 0.58 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
