import { useState } from 'react';
import { Dimensions, LayoutAnimation, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { BAR_HEIGHT } from './BubbleBar';
import JoinQR from './JoinQR';
import { Bubble } from '../data/bubbles';

// Heights
const CLOSED = 100;
const OPEN = Dimensions.get('window').height * 0.6;

// { bubble }: take the bubble property out of the object that comes in, and make it a variable called "bubble"
// { bubble?: Bubble }: props object has a property bubble of type Bubble
export default function HomeSheet({ bubble }: { bubble?: Bubble }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drag, setDrag] = useState(0); // how far finger has moved
  const [showQR, setShowQR] = useState(false);

  // Start from open or closed height, then follow finger
  const startHeight = sheetOpen ? OPEN : CLOSED;
  const height = Math.min(OPEN, Math.max(CLOSED, startHeight - drag));

  /**
   * Open/close sheet with animation
   * @param open if sheet is currently open
   */
  function moveSheet(open: boolean) {
    // 150 ms snaptime, opacity for text to fade in/out
    LayoutAnimation.configureNext(LayoutAnimation.create(300, 'easeInEaseOut', 'opacity'));  
    setSheetOpen(open);
    setDrag(0);
  }

  // PanResponder is React Native's drag detector
  // We never need setPan
  // Remember this between redraws
  const [pan, _] = useState(() =>
    PanResponder.create({
      // Respond when finger (g for gesture) moves 8 dp up or down
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dy) > 8,

      // While dragging, follow the finger
      onPanResponderMove: (_, g) => setDrag(g.dy),

      // On release, open if moved up (close if moved down)
      onPanResponderRelease: (_, g) => moveSheet(g.dy < 0),
    })
  );

  return (
    <View style={[styles.sheet, { height }]} {...pan.panHandlers}>
      {/* Pressable is a pressable wrapper that takes an onPress function.
        * onPress takes a function that it can call later, hence the () =>
        */}
      <Pressable style={styles.sheetHeader} onPress={() => moveSheet(!sheetOpen)}>
        <Text style={styles.sheetTitle}>{bubble?.name ?? ''}</Text>
      </Pressable>

      {/* Only draw the list when the sheet is pulled up */}
      {height > CLOSED && bubble && (
        <View style={styles.sheetBody}>
          <Pressable onPress={() => setShowQR(true)} accessibilityRole="button">
            <Text>Invite with QR code</Text>
          </Pressable>

          {bubble.members.length === 0 && <Text style={styles.muted}>No members yet</Text>}

          {bubble.members.map((m) => (
            <View key={m.userId} style={styles.member}>
              <Text style={styles.memberName}>{m.firstName} {m.lastName}</Text>
              <Text style={styles.muted}>{m.location ?? 'Location off'}</Text>
            </View>
          ))}
        </View>
      )}

      {showQR && bubble && <JoinQR bubble={bubble} onClose={() => setShowQR(false)} />}

    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: BAR_HEIGHT,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetHeader: { padding: 20 },
  sheetTitle: { 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
  sheetBody: { paddingHorizontal: 20 },
  member: { 
    paddingVertical: 10, 
    borderBottomWidth: StyleSheet.hairlineWidth, 
    borderBottomColor: '#ddd' 
  },
  memberName: { fontSize: 16 },
  muted: { 
    color: '#888', 
    marginTop: 2 
  },
});