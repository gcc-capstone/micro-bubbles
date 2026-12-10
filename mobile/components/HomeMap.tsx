import { StyleSheet, Text, View } from 'react-native';

export default function HomeMap() {
  return (
    <View style={styles.map}>
      <Text>Map goes here</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, backgroundColor: '#d5e8d4', alignItems: 'center', justifyContent: 'center' },
});