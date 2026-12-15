import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Bubble } from "../data/bubbles";

type Props = {
  bubbles: Bubble[];
  selectedId: string;
  onSelect: (id: string) => void;
};

export default function BubbleBar({ bubbles, selectedId, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bar}>
      {bubbles.map(bubble => {
        const selected = bubble.bubble_id === selectedId;
        const color = bubble.color;
        return (
          <Pressable key={bubble.bubble_id} style={styles.item}
            onPress={() => onSelect(bubble.bubble_id)} accessibilityRole="button"
            accessibilityState={{ selected }} accessibilityLabel={bubble.name}>
            <View style={[styles.ring, selected && styles.selected]}>
              <View style={[styles.bubble, { borderColor: color, backgroundColor: color + "38" }]}>
                <Text style={styles.initial}>{Array.from(bubble.name)[0]}</Text>
              </View>
            </View>
            <Text style={[styles.label, selected && styles.active]} numberOfLines={2}>{bubble.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 8, paddingVertical: 8 },
  item: { width: 86, alignItems: "center", gap: 6 },
  ring: { padding: 3, borderRadius: 40, borderWidth: 2, borderColor: "transparent" },
  selected: { borderColor: "#237b65" },
  bubble: { width: 54, height: 54, borderRadius: 27, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  initial: { fontSize: 21, fontWeight: "700", color: "#173b33" },
  label: { textAlign: "center", color: "#526861", fontSize: 13 },
  active: { fontWeight: "700", color: "#173b33" },
});
