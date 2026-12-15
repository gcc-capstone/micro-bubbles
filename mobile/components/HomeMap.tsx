import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import MapView, { type LatLng } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GROVE_CITY_COLLEGE = {
  latitude: 41.1556,
  longitude: -80.0789,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export default function HomeMap() {
  const map = useRef<MapView>(null);
  const latest = useRef<LatLng | null>(null);
  const [granted, setGranted] = useState(false);
  const [hasFix, setHasFix] = useState(false);
  const { top } = useSafeAreaInsets();

  useEffect(() => {
    Location.requestForegroundPermissionsAsync()
      .then(permission => setGranted(permission.granted))
      .catch(error => console.warn('Could not request location permission', error));
  }, []);

  function recenter() {
    if (!latest.current) return;
    map.current?.animateToRegion({ ...GROVE_CITY_COLLEGE, ...latest.current }, 350);
  }

  return (
    <>
      <MapView
        ref={map}
        style={styles.map}
        initialRegion={GROVE_CITY_COLLEGE}
        showsUserLocation={granted}
        showsMyLocationButton={false}
        onUserLocationChange={({ nativeEvent: { coordinate } }) => {
          if (!coordinate) return;
          const firstFix = !latest.current;
          latest.current = { latitude: coordinate.latitude, longitude: coordinate.longitude };
          if (firstFix) {
            setHasFix(true);
            recenter();
          }
        }}
      />
      {hasFix && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Center map on my location"
          onPress={recenter}
          style={[styles.recenter, { top: top + 12 }]}
        >
          <Ionicons name="locate" size={24} color="#237b65" />
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  recenter: {
    position: 'absolute',
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
});
