import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { toQR } from 'toqr';
import { Bubble } from '../data/bubbles';


const WIDTH = 240; // QR code width on screen, in dp
const QUIET = 4;   // blank border scanners need, in squares; helpful for finding corners


/**
 * Generate QR code view
 * @param param0 value (from joinLink) and label (text)
 * @returns View of QR code of width `WIDTH` and blank border of width `QUIET`
 */
function QRCode({ value, label }: { value: string; label: string }) {
  // toQR returns a list of size n^2 of 0/1s 
  const cells = toQR(value);              // flat list: 1 = black, 0 = white
  const n = Math.sqrt(cells.length);      // QR codes are square, so side = √length
  const size = Math.floor(WIDTH / n);     // whole dp per square

  const rows = [];
  for (let y = 0; y < n; y++) {
    const row = [];
    for (let x = 0; x < n; x++) {
      row.push(
        // Draw pixel
        <View key={x} style={{ width: size, height: size, backgroundColor: cells[y * n + x] ? '#000' : '#fff' }} />
      );
    }
    // Draw row
    rows.push(<View key={y} style={{ flexDirection: 'row' }}>{row}</View>);
  }

  return (
    <View style={{ padding: size * QUIET, backgroundColor: '#fff' }}
      accessible accessibilityRole="image" accessibilityLabel={label}>
      {rows}
    </View>
  );
}


/**
 * Build a string for the bubble URL
 * @param bubbleId 
 * @returns string for bubble using scheme defined in app.json
 */
export function joinLink(bubbleId: string) {
  // Outside component since it doesn't use props or state
  // Linking builds URL with scheme ("bubbles://") defined in app.json
  // createURL just builds a string (that auto switches between expo and real build)
  return Linking.createURL(`join/${bubbleId}`);
}


/**
 * The popup
 */
export default function JoinQR({ bubble, onClose }: { bubble: Bubble; onClose: () => void }) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Join {bubble.name}</Text>
          <QRCode value={joinLink(bubble.bubbleId)} label={`QR code to join ${bubble.name}`} />
          <Text style={styles.muted}>Scan with a phone camera</Text>
          <Pressable onPress={onClose} accessibilityRole="button" style={styles.done}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}


const styles = StyleSheet.create({
  backdrop: { 
    flex: 1, 
    backgroundColor: '#0006', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 20, 
    padding: 24, 
    alignItems: 'center' 
  },
  title: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginBottom: 12 
  },
  muted: { 
    color: '#888', 
    marginTop: 8 
  },
  done: { 
    marginTop: 16, 
    paddingVertical: 10, 
    paddingHorizontal: 24 
  },
  doneText: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#3E8ED0' 
  },
});
