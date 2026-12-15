import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, type MapType } from 'react-native-maps';
import * as Location from 'expo-location';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CollectionPoint } from '../../../src/types/reciquito';
import type { AppThemeColors } from '../../../services/theme';
import {
  fetchRecyclingStations,
  OFFICIAL_QUITO_STATIONS,
  type RecyclingStation,
  type StationZone,
} from '../../../services/recycling/stationsService';

interface QuitoMapViewProps {
  isDark: boolean;
  colors: AppThemeColors;
  points: CollectionPoint[];
  selectedPoint: CollectionPoint;
  onSelectPoint: (point: CollectionPoint) => void;
  onRegisterAtPoint: (point: CollectionPoint) => void;
}

const ZONE_FILTERS: Array<'Todos' | StationZone> = [
  'Todos',
  'NORTE',
  'CENTRO',
  'SUR',
  'VALLES',
];

const QUITO_INITIAL_REGION = {
  latitude: -0.215,
  longitude: -78.485,
  latitudeDelta: 0.24,
  longitudeDelta: 0.24,
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(km?: number): string {
  if (km === undefined) return 'Calculando...';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

function isStationOpenNow(): boolean {
  const now = new Date();
  const hour = now.getHours();
  return hour >= 9 && hour < 22;
}

export function QuitoMapView({
  colors,
  points,
  selectedPoint,
  onSelectPoint,
  onRegisterAtPoint,
}: QuitoMapViewProps) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView | null>(null);
  const [stations, setStations] = useState<RecyclingStation[]>(OFFICIAL_QUITO_STATIONS);
  const [activeZone, setActiveZone] = useState<'Todos' | StationZone>('Todos');
  const [selectedStation, setSelectedStation] = useState<RecyclingStation>(
    OFFICIAL_QUITO_STATIONS[0],
  );
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(
    null,
  );
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [mapType, setMapType] = useState<MapType>('standard');

  const attachDistances = (
    list: RecyclingStation[],
    coords: { latitude: number; longitude: number } | null,
  ): RecyclingStation[] => {
    if (!coords) return list;
    return list.map((s) => ({
      ...s,
      distanceKm:
        s.distanceKm ?? haversineKm(coords.latitude, coords.longitude, s.lat, s.lng),
    }));
  };

  const findNearest = (list: RecyclingStation[]): RecyclingStation => {
    return list.reduce((best, curr) => {
      const bestDist = best.distanceKm ?? Number.POSITIVE_INFINITY;
      const currDist = curr.distanceKm ?? Number.POSITIVE_INFINITY;
      return currDist < bestDist ? curr : best;
    }, list[0]);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      let coords: { latitude: number; longitude: number } | null = null;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          if (mounted) setHasLocationPermission(true);
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
          if (mounted) setUserCoords(coords);
        }
      } catch {
        // Sin GPS: se carga sin coordenadas
      }

      const loaded = await fetchRecyclingStations(coords?.latitude, coords?.longitude);
      const withDistances = attachDistances(loaded, coords);
      if (mounted && withDistances.length > 0) {
        setStations(withDistances);
        setSelectedStation(coords ? findNearest(withDistances) : withDistances[0]);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const filteredStations = useMemo(
    () =>
      activeZone === 'Todos'
        ? stations
        : stations.filter((s) => s.zone === activeZone),
    [activeZone, stations],
  );

  const nearestStation = useMemo(() => findNearest(stations), [stations]);
  const openNow = isStationOpenNow();

  const handleSelectStation = (station: RecyclingStation, focusCamera = false) => {
    setSelectedStation(station);
    const matchingPoint =
      points.find((p) => p.name.toLowerCase().includes(station.name.toLowerCase())) ??
      selectedPoint;
    onSelectPoint(matchingPoint);

    if (focusCamera) {
      mapRef.current?.animateToRegion(
        {
          latitude: station.lat,
          longitude: station.lng,
          latitudeDelta: 0.04,
          longitudeDelta: 0.04,
        },
        450,
      );
    }
  };

  const handleCenterUserLocation = async () => {
    let coords = userCoords;
    if (!coords) {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          setHasLocationPermission(true);
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
          setUserCoords(coords);
        }
      } catch {
        return;
      }
    }
    if (!coords) return;

    const updated = attachDistances(stations, coords);
    setStations(updated);
    const closest = findNearest(updated);
    handleSelectStation(closest);

    mapRef.current?.animateToRegion(
      {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      },
      450,
    );
  };

  const handleResetNorth = () => {
    mapRef.current?.animateCamera({ heading: 0, pitch: 0 }, { duration: 350 });
  };

  const handleToggleMapType = () => {
    setMapType((prev) => (prev === 'standard' ? 'hybrid' : 'standard'));
  };

  const statusColor =
    selectedStation.status === 'ACTIVE'
      ? '#16A34A'
      : selectedStation.status === 'FULL'
        ? '#EF4444'
        : '#F59E0B';

  const renderMapContent = (fullscreen: boolean) => (
    <View
      style={[
        fullscreen ? styles.mapWrapFullscreen : styles.mapWrap,
        { borderColor: colors.border },
      ]}
    >
      <MapView
        ref={mapRef}
        style={styles.map}
        mapType={mapType}
        initialRegion={QUITO_INITIAL_REGION}
        showsUserLocation={hasLocationPermission}
        showsMyLocationButton={false}
      >
        {filteredStations.map((station) => {
          const isSelected = station.id === selectedStation.id;
          return (
            <Marker
              key={station.id}
              coordinate={{ latitude: station.lat, longitude: station.lng }}
              title={station.name}
              description={station.reference}
              pinColor={isSelected ? '#F97316' : '#10B981'}
              onPress={() => handleSelectStation(station)}
            />
          );
        })}
      </MapView>

      {/* Top-right Maximize / Minimize */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setIsMaximized((v) => !v)}
        style={[
          styles.maximizeBtn,
          fullscreen && {
            top: Math.max(insets.top, 44) + 14,
            right: 16,
            width: 'auto',
            paddingHorizontal: 14,
            flexDirection: 'row',
            gap: 6,
          },
        ]}
      >
        <Feather
          name={fullscreen ? 'minimize-2' : 'maximize-2'}
          size={17}
          color="#FFFFFF"
        />
        {fullscreen && (
          <Text style={styles.maximizeBtnText}>Minimizar</Text>
        )}
      </TouchableOpacity>

      {/* Bottom-right floating controls */}
      <View style={styles.floatingControls}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleResetNorth}
          style={styles.controlBtn}
        >
          <MaterialCommunityIcons name="compass-outline" size={19} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleToggleMapType}
          style={styles.controlBtn}
        >
          <Feather name="layers" size={18} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleCenterUserLocation}
          style={styles.controlBtn}
        >
          <MaterialCommunityIcons name="crosshairs-gps" size={19} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {ZONE_FILTERS.map((zone) => {
          const active = activeZone === zone;
          return (
            <TouchableOpacity
              key={zone}
              activeOpacity={0.8}
              onPress={() => {
                setActiveZone(zone);
                const first =
                  zone === 'Todos'
                    ? stations[0]
                    : stations.find((s) => s.zone === zone);
                if (first) handleSelectStation(first, true);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.emerald : colors.surface,
                  borderColor: active ? colors.emerald : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {zone === 'Todos' ? 'Todos (18)' : zone}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {!isMaximized && renderMapContent(false)}

      {/* Nearest Station Banner */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => handleSelectStation(nearestStation, true)}
        style={[
          styles.nearestBanner,
          { backgroundColor: colors.emeraldSoftBg, borderColor: colors.emerald },
        ]}
      >
        <Feather name="navigation" size={14} color={colors.emerald} />
        <Text
          style={[styles.nearestText, { color: colors.emeraldSoftText }]}
          numberOfLines={1}
        >
          Más cercano: {nearestStation.name} • a {formatDistance(nearestStation.distanceKm)} de ti
        </Text>
      </TouchableOpacity>

      {/* Selected Station Detail Card */}
      <View
        style={[
          styles.detailCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.detailHeader}>
          <View style={styles.detailTitleWrap}>
            <Text style={[styles.detailTitle, { color: colors.text }]} numberOfLines={1}>
              {selectedStation.name}
            </Text>
            <Text style={[styles.detailRef, { color: colors.textMuted }]} numberOfLines={1}>
              {selectedStation.zone} · {selectedStation.reference}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: openNow ? '#16A34A18' : '#EF444418' },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: openNow ? '#16A34A' : '#EF4444' },
                ]}
              >
                {openNow ? 'ABIERTO AHORA' : 'CERRADO'}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {selectedStation.status}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            🕒 {selectedStation.schedule}
          </Text>
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            📊 Llenado: {selectedStation.fillLevel}%
          </Text>
          {selectedStation.distanceKm !== undefined && (
            <Text style={[styles.metaText, { color: colors.emerald, fontWeight: '700' }]}>
              📍 a {formatDistance(selectedStation.distanceKm)} de ti
            </Text>
          )}
        </View>

        <Text style={[styles.materialsText, { color: colors.textMuted }]}>
          Materiales: {selectedStation.materials.join(' · ')}
        </Text>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            onRegisterAtPoint({
              ...selectedPoint,
              id: selectedStation.id,
              name: selectedStation.name,
            })
          }
          style={[styles.registerBtn, { backgroundColor: colors.orange }]}
        >
          <Feather name="plus-circle" size={16} color="#FFFFFF" />
          <Text style={styles.registerBtnText}>Registrar entrega aquí</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={isMaximized}
        animationType="slide"
        onRequestClose={() => setIsMaximized(false)}
      >
        <View style={styles.fullscreenModal}>{renderMapContent(true)}</View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  filterRow: { gap: 8, paddingVertical: 2 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: { fontSize: 12, fontWeight: '700' },
  mapWrap: {
    height: 310,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  mapWrapFullscreen: {
    flex: 1,
    position: 'relative',
  },
  fullscreenModal: {
    flex: 1,
    backgroundColor: '#000000',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  maximizeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    minWidth: 44,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    elevation: 10,
  },
  maximizeBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  floatingControls: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    gap: 8,
  },
  controlBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearestBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  nearestText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
  },
  detailCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  detailTitleWrap: { flex: 1 },
  detailTitle: { fontSize: 15, fontWeight: '800' },
  detailRef: { fontSize: 12, marginTop: 2 },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: { fontSize: 10, fontWeight: '800' },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metaText: { fontSize: 12 },
  materialsText: { fontSize: 12 },
  registerBtn: {
    marginTop: 4,
    minHeight: 42,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  registerBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});
