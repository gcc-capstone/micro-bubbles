import { StyleSheet } from 'react-native';
import MapView from 'react-native-maps';

const GROVE_CITY_COLLEGE = {
  latitude: 41.1556,
  longitude: -80.0789,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export default function HomeMap() {
  return <MapView style={styles.map} initialRegion={GROVE_CITY_COLLEGE} />;
}

const styles = StyleSheet.create({
  map: { flex: 1 },
});
