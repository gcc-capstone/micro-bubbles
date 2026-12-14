import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Redirect } from "expo-router";
import HomeScreen from "../../App";
import { getCurrentUser, getCurrentUserProfile } from "../services/auth";

export default function IndexRoute() {
  const [status, setStatus] = useState<"loading" | "ready" | "signed-out" | "profile-incomplete">("loading");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then(async (user) => {
        if (!active) return;
        if (!user) {
          setStatus("signed-out");
          return;
        }
        try {
          const profile = await getCurrentUserProfile();
          if (active) setStatus(profile ? "ready" : "profile-incomplete");
        } catch {
          if (active) setStatus("profile-incomplete");
        }
      })
      .catch(() => {
        if (active) setStatus("signed-out");
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#237b65" />
      </View>
    );
  }

  if (status === "signed-out") return <Redirect href="/login" />;
  if (status === "profile-incomplete") return <Redirect href="/complete-profile" />;
  return <HomeScreen />;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f7f4" },
});
