import { useEffect, useState } from "react";
import { ActivityIndicator, Button, StyleSheet, Text, View } from "react-native";
import { Redirect } from "expo-router";
import HomeScreen from "../../App";
import { getCurrentUser, resolveProfile } from "../services/auth";
import { pendingVerificationEmail } from "../services/pendingProfile";

type Status = "loading" | "ready" | "signed-out" | "verify" | "failed" | { issue: string };

export default function IndexRoute() {
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    if (status !== "loading") return;
    let active = true;

    getCurrentUser()
      .then(async (user) => {
        if (!active) return;
        if (!user || user.emailVerified === false) {
          const pendingEmail = await pendingVerificationEmail();
          if (active) setStatus(pendingEmail ? "verify" : "signed-out");
          return;
        }
        const profile = await resolveProfile(user);
        if (active) setStatus(profile.ready ? "ready" : { issue: profile.issue });
      })
      .catch(() => {
        if (active) setStatus("failed");
      });

    return () => {
      active = false;
    };
  }, [status]);

  if (status === "loading") {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#237b65" />
      </View>
    );
  }

  if (status === "signed-out") return <Redirect href="/login" />;
  if (status === "verify") return <Redirect href="/register" />;
  if (status === "failed") {
    return (
      <View style={styles.loading}>
        <Text accessibilityRole="alert">Could not load your account.</Text>
        <Button title="Try again" onPress={() => setStatus("loading")} />
      </View>
    );
  }
  if (typeof status === "object") {
    return <Redirect href={{ pathname: "/complete-profile", params: status }} />;
  }
  return <HomeScreen />;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f7f4" },
});
