import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function HomeSheet() {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <View style={[styles.sheet, { height: sheetOpen ? '60%' : 100 }]}>
      {/* Pressable is a pressable wrapper that takes an onPress function.
        * onPress takes a function that it can call later, hence the () =>
        */}
      <Pressable style={styles.sheetHeader} onPress={() => setSheetOpen(!sheetOpen)}>
        <Text style={styles.sheetTitle}>Family</Text>
      </Pressable>

      {/* React draws the right side of && only when the left side is true */}
      {sheetOpen && <Text style={styles.sheetBody}>People and pins go here</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetHeader: { padding: 20 },
  sheetTitle: { fontSize: 18, fontWeight: 'bold' },
  sheetBody: { paddingHorizontal: 20 },
});