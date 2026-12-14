import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import HomeMap from '../../components/HomeMap';
import HomeSheet from '../../components/HomeSheet';
import BubbleBar from '../../components/BubbleBar';
import { Bubble, getBubbles } from '../../data/bubbles';

export default function Home() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Load Bubbles once, when the app opens
  // useEffect: run (side) effect after screen is drawn
  useEffect(() => {
    getBubbles()
      .then((list) => {
        setBubbles(list);
        setSelectedId(list[0]?.bubbleId ?? null); // start on the first Bubble
      })
      .catch((e) => console.warn('Could not load Bubbles', e));
  }, []);  // ..., [] = run once after 1st draw, then do nothing []

  const selected = bubbles.find((b) => b.bubbleId === selectedId);

  return (
    <View style={styles.container}>
      <HomeMap />
      <HomeSheet bubble={selected} />
      <BubbleBar bubbles={bubbles} selectedId={selectedId} onSelect={setSelectedId} />

      {/* Auto-set light/dark mode of your phone's status bar */}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});