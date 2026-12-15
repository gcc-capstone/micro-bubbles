import { useRef, useState } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { ActivityIndicator, Linking, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { joinBubble } from "../data/bubbles";
import { parseJoinCode } from "../data/joinCode";

type Props = { onClose: () => void; onJoined: (id: string) => void };

export default function JoinScanner({ onClose, onJoined }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);
  const scanned = useRef(false);

  function scan({ data }: { data: string }) {
    if (scanned.current) return;
    scanned.current = true;
    const code = parseJoinCode(data);
    if (code) setToken(code);
    else setError("That isn’t a Bubble invitation. Scan a QR code from the admin page.");
  }

  async function join() {
    if (joining || !token) return;
    setJoining(true);
    try {
      onJoined(await joinBubble(token));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join this Bubble.");
      setJoining(false);
    }
  }

  function reset() {
    scanned.current = false;
    setToken("");
    setError("");
  }

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!joining) onClose(); }}>
      <SafeAreaView style={styles.screen}>
        <Text style={styles.title}>Join a Bubble</Text>
        <View style={styles.content}>
          {error ? (
            <>
              <Text accessibilityRole="alert" style={styles.body}>{error}</Text>
              <Pressable accessibilityRole="button" onPress={reset} style={styles.button}>
                <Text style={styles.primary}>Scan again</Text>
              </Pressable>
            </>
          ) : token ? (
            <>
              <Text style={styles.body}>Join this Bubble? Members will see your name. The owner will also see your account email.</Text>
              <Pressable accessibilityRole="button" disabled={joining} onPress={join} style={styles.button}>
                {joining ? <ActivityIndicator color="white" /> : <Text style={styles.primary}>Join Bubble</Text>}
              </Pressable>
            </>
          ) : !permission ? <ActivityIndicator color="#237b65" /> : !permission.granted ? (
            <>
              <Text style={styles.body}>Allow camera access to scan a Bubble invitation.</Text>
              <Pressable accessibilityRole="button" style={styles.button} onPress={async () => {
                try {
                  if (permission.canAskAgain) await requestPermission();
                  else await Linking.openSettings();
                } catch {
                  setError("Camera access unavailable. Check your device settings.");
                }
              }}>
                <Text style={styles.primary}>{permission.canAskAgain ? "Allow camera" : "Open settings"}</Text>
              </Pressable>
            </>
          ) : (
            <>
              <CameraView style={styles.camera} facing="back" barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={scan} onMountError={() => setError("Could not open the camera.")} />
              <Text style={styles.body}>Center the Bubble QR code in the frame.</Text>
            </>
          )}
        </View>
        <Pressable accessibilityRole="button" disabled={joining} onPress={onClose} style={styles.cancel}>
          <Text style={styles.link}>Cancel</Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, backgroundColor: "#f3f7f4" },
  content: { flex: 1, justifyContent: "center", gap: 20 },
  camera: { width: "100%", aspectRatio: 1, maxHeight: "75%" },
  title: { fontSize: 26, color: "#173b33", fontWeight: "700" },
  body: { textAlign: "center", color: "#27453e", fontSize: 17, lineHeight: 25 },
  button: { padding: 16, borderRadius: 14, backgroundColor: "#237b65", alignItems: "center" },
  primary: { color: "white", fontWeight: "700", fontSize: 16 },
  cancel: { padding: 16, alignItems: "center" },
  link: { fontSize: 16, fontWeight: "700", color: "#237b65" },
});
