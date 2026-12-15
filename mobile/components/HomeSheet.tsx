import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Bubble } from "../data/bubbles";

type Props = {
  bubble: Bubble;
  userId: string;
  busy: boolean;
  onLeave: () => void;
};

export default function HomeSheet({ bubble, userId, busy, onLeave }: Props) {
  return (
    <View style={[styles.sheet, { borderTopColor: bubble.color }]}>
      <Text style={styles.meta}>
        {bubble.is_private ? "Private" : "Public"}{bubble.is_owner ? " · You own this Bubble" : ""}
      </Text>
      <Text style={styles.title}>{bubble.name}</Text>
      {!!bubble.details && <Text style={styles.body}>{bubble.details}</Text>}
      <Text style={styles.heading}>Members ({bubble.members.length})</Text>
      {bubble.members.map(member => (
        <View key={member.user_id} style={styles.member}>
          <Text style={styles.body}>
            {member.first_name} {member.last_name}{member.user_id === userId ? " (you)" : ""}
          </Text>
        </View>
      ))}
      <Pressable accessibilityRole="button" disabled={busy} onPress={onLeave} style={styles.leave}>
        <Text style={styles.danger}>Leave Bubble</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: "white", padding: 22, borderRadius: 22, borderTopWidth: 5, gap: 8 },
  title: { fontSize: 24, fontWeight: "700", color: "#173b33" },
  meta: { fontSize: 14, color: "#526861" },
  body: { fontSize: 16, color: "#27453e", lineHeight: 23 },
  heading: { marginTop: 16, fontSize: 16, fontWeight: "700", color: "#237b65" },
  member: { paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#d8e2dd" },
  leave: { paddingVertical: 14, alignItems: "center" },
  danger: { fontSize: 15, fontWeight: "700", color: "#a32929" },
});
