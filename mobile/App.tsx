import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import HomeMap from "./components/HomeMap";
import HomeSheet from "./components/HomeSheet";
import BubbleBar from "./components/BubbleBar";
import { getBubbles, type Bubble } from "./data/bubbles";
import { logout } from "./src/services/auth";

export default function HomeScreen() {
  const router = useRouter();
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    getBubbles()
      .then((list) => {
        setBubbles(list);
        setSelectedId(list[0]?.bubbleId ?? null);
      })
      .catch((error) => console.warn("Could not load Bubbles", error));
  }, []);

  const selected = bubbles.find((bubble) => bubble.bubbleId === selectedId);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.replace("/login");
    }
  }

  return (
    <View style={styles.container}>
      <HomeMap />
      <HomeSheet bubble={selected} />
      <BubbleBar bubbles={bubbles} selectedId={selectedId} onSelect={setSelectedId} />

      <Pressable onPress={handleLogout} style={styles.signOutButton}>
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  signOutButton: { position: "absolute", top: 52, right: 18, zIndex: 20, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, backgroundColor: "#ffffffee" },
  signOutText: { color: "#237b65", fontSize: 13, fontWeight: "700" },
});
