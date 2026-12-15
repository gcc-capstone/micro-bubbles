import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import {
  ActivityIndicator, Alert, AppState, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import HomeSheet from "./components/HomeSheet";
import BubbleBar from "./components/BubbleBar";
import JoinScanner from "./components/JoinScanner";
import { getBubbles, leaveBubble, respondToInvite, type Bubble } from "./data/bubbles";
import { logout } from "./src/services/auth";

export default function HomeScreen({ userId }: { userId: string }) {
  const router = useRouter();
  const [rows, setRows] = useState<Bubble[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");

  function refresh() {
    setLoading(true);
    setError("");
    setRevision(n => n + 1);
  }

  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") refresh();
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let active = true;
    getBubbles()
      .then(list => { if (active) setRows(list); })
      .catch(() => {
        if (!active) return;
        setRows([]);
        setError("Could not load your Bubbles. Pull down or tap Refresh to try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision]);

  const joined = rows.filter(row => !row.pending);
  const invites = rows.filter(row => row.pending);
  const selected = joined.find(row => row.bubble_id === selectedId) ?? joined[0];

  async function change(action: () => Promise<void>, selectId?: string) {
    setBusy(true);
    setError("");
    try {
      await action();
      if (selectId) setSelectedId(selectId);
      refresh();
    } catch (err) {
      Alert.alert("Could not update membership", err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function confirmLeave(bubble: Bubble) {
    Alert.alert("Leave " + bubble.name + "?",
      bubble.is_owner ? "You’ll still own this Bubble in admin. Scan its code to rejoin."
        : "You’ll need a new invitation or a valid QR code to rejoin.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Leave", style: "destructive", onPress: () => change(() => leaveBubble(bubble.bubble_id, userId)) },
      ]);
  }

  async function handleLogout() {
    setBusy(true);
    try {
      await logout();
      router.replace("/login");
    } catch {
      setBusy(false);
      Alert.alert("Could not sign out", "Please try again.");
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.brand}>bubbles.</Text>
        <Pressable accessibilityRole="button" disabled={busy} onPress={handleLogout} hitSlop={10}>
          <Text style={styles.link}>Sign out</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content} refreshControl={
        <RefreshControl refreshing={loading && rows.length > 0} onRefresh={refresh} />
      }>
        <View style={styles.row}>
          <Text style={styles.title}>My Bubbles</Text>
          <Pressable accessibilityRole="button" disabled={busy || loading} onPress={refresh} hitSlop={10}>
            <Text style={styles.link}>Refresh</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" style={styles.button} disabled={busy} onPress={() => setScanning(true)}>
          <Text style={styles.primary}>Scan QR</Text>
        </Pressable>
        {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        {loading && !rows.length && <ActivityIndicator size="large" color="#237b65" />}
        {invites.map(invite => (
          <View key={invite.bubble_id} style={styles.card}>
            <Text style={styles.link}>Invitation</Text>
            <Text style={styles.name}>{invite.name}</Text>
            {!!invite.details && <Text style={styles.body}>{invite.details}</Text>}
            <Text style={styles.body}>Members will see your name when you join.</Text>
            <View style={styles.row}>
              <Pressable accessibilityRole="button" disabled={busy || loading} style={styles.button}
                onPress={() => change(() => respondToInvite(invite.bubble_id, true), invite.bubble_id)}>
                <Text style={styles.primary}>Accept</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={busy || loading} hitSlop={10}
                onPress={() => change(() => respondToInvite(invite.bubble_id, false))}>
                <Text style={styles.link}>Decline</Text>
              </Pressable>
            </View>
          </View>
        ))}
        {selected ? (
          <>
            <BubbleBar bubbles={joined} selectedId={selected.bubble_id} onSelect={setSelectedId} />
            <HomeSheet bubble={selected} userId={userId} busy={busy || loading} onLeave={() => confirmLeave(selected)} />
          </>
        ) : !error && !loading && (
          <View style={styles.card}>
            <Text style={styles.name}>No joined Bubbles yet</Text>
            <Text style={styles.body}>Scan a Bubble QR code or accept an invitation to get started.</Text>
          </View>
        )}
      </ScrollView>
      {scanning && <JoinScanner onClose={() => setScanning(false)} onJoined={id => {
        setScanning(false);
        setSelectedId(id);
        refresh();
      }} />}
      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f7f4", paddingHorizontal: 20, paddingTop: 12 },
  content: { paddingVertical: 22, gap: 16 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  brand: { fontSize: 23, color: "#237b65", fontWeight: "800" },
  title: { fontSize: 28, color: "#173b33", fontWeight: "700" },
  name: { fontSize: 19, color: "#173b33", fontWeight: "700" },
  body: { fontSize: 16, color: "#526861", lineHeight: 23 },
  link: { color: "#237b65", fontSize: 15, fontWeight: "700" },
  error: { color: "#a32929", fontSize: 15 },
  card: { backgroundColor: "white", padding: 22, borderRadius: 22, gap: 12 },
  button: { paddingVertical: 13, paddingHorizontal: 20, borderRadius: 14, backgroundColor: "#237b65", alignItems: "center" },
  primary: { fontSize: 16, color: "white", fontWeight: "700" },
});
