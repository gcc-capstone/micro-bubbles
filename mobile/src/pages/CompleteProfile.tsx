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
import { useLocalSearchParams, useRouter } from "expo-router";
import { getPendingProfile } from "../services/pendingProfile";
import {
  completeUserProfile,
  getCurrentUser,
  getCurrentUserProfile,
  profileErrors,
  type ProfileIssue,
  type UserProfileInput,
} from "../services/auth";

export default function CompleteProfile() {
  const router = useRouter();
  const { issue } = useLocalSearchParams<{ issue?: ProfileIssue }>();
  const [account, setAccount] = useState<{ id: string; email: string } | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(
    issue && Object.hasOwn(profileErrors, issue) ? profileErrors[issue] : ""
  );

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then(async (user) => {
        if (!active) return;
        if (!user || user.emailVerified === false) {
          router.replace("/");
          return;
        }
        const profile = await getCurrentUserProfile();
        if (!active) return;
        if (profile) {
          router.replace("/");
          return;
        }
        const draft = await getPendingProfile(user);
        if (!active) return;
        setAccount(user);
        if (draft) {
          setFirstName(draft.firstName);
          setLastName(draft.lastName);
          setUsername(draft.username);
          setPhone(draft.phone);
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
    if (!account || loading) return;
    setMessage("");
    setLoading(true);

    const profile: UserProfileInput = {
      username: username.trim(),
      phone: phone.trim(),
      email: account.email,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    };

    try {
      const problem = await completeUserProfile(account.id, profile);
      if (problem) setMessage(profileErrors[problem]);
      else router.replace("/");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#237b65" /></View>;
  }

  if (!account) {
    return (
      <View style={styles.center}>
        <Text accessibilityRole="alert" style={styles.error}>{message}</Text>
        <Pressable accessibilityRole="button" onPress={() => router.replace("/")}>
          <Text>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.brand}>bubbles.</Text>
          <Text style={styles.title}>Finish your profile</Text>
          <Text style={styles.subtitle}>Add the details needed to set up your Bubbles account.</Text>

          <Text style={styles.label}>First name</Text>
          <TextInput autoComplete="given-name" maxLength={50} onChangeText={setFirstName} placeholder="First name" style={styles.input} value={firstName} />

          <Text style={styles.label}>Last name</Text>
          <TextInput autoComplete="family-name" maxLength={50} onChangeText={setLastName} placeholder="Last name" style={styles.input} value={lastName} />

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
