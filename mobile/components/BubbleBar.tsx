import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bubble } from '../data/bubbles';

export const BAR_HEIGHT = 84; // HomeSheet sits on top of this
const SIZE = 44; // bubble diameter, same as prototype's RS
// Same palette as ui-prototype/theme.ts bubbleColors
const COLORS = ['#3E8ED0', '#2F9AA6', '#3E9E70', '#8C6BC8', '#D9822F', '#D9638A'];

type Props = {
  bubbles: Bubble[];
  selectedId: string | null;
  onSelect: (id: string) => void; // App decides what selecting means
};

export default function BubbleBar({ bubbles, selectedId, onSelect }: Props) {
  return (
    <View style={styles.bar}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {bubbles.map((b, i) => {
          const color = COLORS[i % COLORS.length];
          const selected = b.bubbleId === selectedId;
          return (
            <Pressable
              key={b.bubbleId}
              style={styles.item}
              onPress={() => onSelect(b.bubbleId)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              {/* '22' for opacity */}
              <View style={[styles.bubble, { borderColor: color, backgroundColor: color + '22' }, selected && styles.bubbleSelected]} />
              <Text numberOfLines={1} style={[styles.label, selected && { color, fontWeight: 'bold' }]}>
                {b.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: BAR_HEIGHT,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  item: { width: 72, alignItems: 'center' },
  bubble: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 1.5 },
  bubbleSelected: { borderWidth: 3 },
  label: { marginTop: 4, fontSize: 12 },
});