import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import HomeMap from './components/HomeMap';
import HomeSheet from './components/HomeSheet';

export default function App() {
  return (
    <View style={styles.container}>
      <HomeMap />
      <HomeSheet />

      {/* Auto-set light/dark mode of your phone's status bar */}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});