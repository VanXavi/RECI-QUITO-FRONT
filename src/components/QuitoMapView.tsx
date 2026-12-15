import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import type { CollectionPoint, QuitoSector } from '../types/reciquito';
import type { AppThemeColors } from '../theme/colors';

interface QuitoMapViewProps {
  isDark: boolean;
  colors: AppThemeColors;
  points: CollectionPoint[];
  selectedPoint: CollectionPoint;
  onSelectPoint: (point: CollectionPoint) => void;
  onRegisterAtPoint: (point: CollectionPoint) => void;
}

const SECTORS: ('Todos' | QuitoSector)[] = ['Todos', 'Yavirac', 'San Roque', 'La Carolina', 'Solanda'];

export function QuitoMapView({
  isDark,
  colors,
  points,
  selectedPoint,
  onSelectPoint,
  onRegisterAtPoint,
}: QuitoMapViewProps) {
  const [activeSector, setActiveSector] = useState<'Todos' | QuitoSector>('Todos');

  const filteredPoints =
    activeSector === 'Todos' ? points : points.filter((p) => p.sector === activeSector);

  return (
    <View style={styles.container}>
      {/* Sector Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {SECTORS.map((sector) => {
          const active = activeSector === sector;
          return (
            <TouchableOpacity
              key={sector}
              activeOpacity={0.8}
              onPress={() => {
                setActiveSector(sector);
                const first = sector === 'Todos' ? points[0] : points.find((p) => p.sector === sector);
                if (first) onSelectPoint(first);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.emerald : colors.surfaceMuted,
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
                {sector}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Native Quito Map Card */}
      <View
        style={[
          styles.mapCard,
          {
            backgroundColor: isDark ? '#0F1512' : '#EEF5F0',
            borderColor: colors.border,
          },
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 320 260" style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={320} height={260} fill={isDark ? '#0F1512' : '#EEF5F0'} />
          {/* Pichincha Western Foothills */}
          <Path
            d="M0 0 L72 0 Q88 70 62 140 T70 260 L0 260 Z"
            fill={isDark ? '#14231B' : '#D9EDE0'}
          />
          {/* Parks: La Carolina & El Ejido */}
          <Rect x={190} y={42} width={36} height={26} rx={8} fill={isDark ? '#1A3A27' : '#BDE7C9'} />
          <Rect x={144} y={96} width={28} height={18} rx={6} fill={isDark ? '#1A3A27' : '#BDE7C9'} />
          {/* Main North-South Quito Avenues */}
          <Line
            x1={165}
            y1={8}
            x2={142}
            y2={252}
            stroke={isDark ? '#25332C' : '#CBD5E1'}
            strokeWidth={3}
            strokeDasharray="6 4"
          />
          <Line
            x1={108}
            y1={12}
            x2={96}
            y2={248}
            stroke={isDark ? '#1F2C26' : '#DCE4EC'}
            strokeWidth={2}
          />
          {/* Metro Line 1 */}
          <Path
            d="M198 32 Q166 112 138 228"
            fill="none"
            stroke="#16A34A"
            strokeWidth={2.5}
            strokeOpacity={0.55}
          />
        </Svg>

        <View
          style={[
            styles.mapBadge,
            {
              backgroundColor: isDark
                ? 'rgba(20, 24, 22, 0.88)'
                : 'rgba(255, 255, 255, 0.88)',
            },
          ]}
        >
          <Text style={[styles.mapBadgeText, { color: colors.textMuted }]}>
            Quito · Pichincha
          </Text>
        </View>

        {/* Interactive Pins */}
        {filteredPoints.map((pt) => {
          const isSelected = pt.id === selectedPoint.id;
          return (
            <Pressable
              key={pt.id}
              onPress={() => onSelectPoint(pt)}
              style={[
                styles.pinWrapper,
                {
                  left: `${pt.coords.x}%`,
                  top: `${pt.coords.y}%`,
                },
              ]}
            >
              <View
                style={[
                  styles.pinCircle,
                  {
                    backgroundColor: isSelected ? colors.orange : colors.emerald,
                    transform: [{ scale: isSelected ? 1.15 : 1 }],
                  },
                ]}
              >
                <Feather name="map-pin" size={13} color="#FFFFFF" />
              </View>
            </Pressable>
          );
        })}
      </View>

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
              {selectedPoint.name}
            </Text>
            <Text style={[styles.detailAddress, { color: colors.textMuted }]} numberOfLines={1}>
              {selectedPoint.address} · {selectedPoint.distanceKm}
            </Text>
          </View>
          <View style={[styles.sectorBadge, { backgroundColor: colors.emeraldSoftBg }]}>
            <Text style={[styles.sectorBadgeText, { color: colors.emeraldSoftText }]}>
              {selectedPoint.sector}
            </Text>
          </View>
        </View>

        <View style={styles.capacityRow}>
          <Text style={[styles.capacityLabel, { color: colors.textMuted }]}>
            Capacidad disponible ({100 - selectedPoint.capacityPercent}% libre)
          </Text>
          <Text style={[styles.capacityValue, { color: colors.emerald }]}>
            {selectedPoint.hours}
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${selectedPoint.capacityPercent}%`,
                backgroundColor: colors.emerald,
              },
            ]}
          />
        </View>

        <View style={styles.materialsRow}>
          {selectedPoint.materials.map((mat) => (
            <View
              key={mat}
              style={[
                styles.matTag,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.matTagText, { color: colors.textSecondary }]}>{mat}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onRegisterAtPoint(selectedPoint)}
          style={[styles.registerBtn, { backgroundColor: colors.orange }]}
        >
          <Feather name="plus-circle" size={16} color="#FFFFFF" />
          <Text style={styles.registerBtnText}>Registrar entrega aquí</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  mapCard: {
    height: 230,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  mapBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  mapBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  pinWrapper: {
    position: 'absolute',
    marginLeft: -15,
    marginTop: -15,
  },
  pinCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  detailCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
    gap: 10,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  detailTitleWrap: {
    flex: 1,
  },
  detailTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  detailAddress: {
    fontSize: 12,
    marginTop: 2,
  },
  sectorBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  sectorBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  capacityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  capacityLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  capacityValue: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  materialsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  matTag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  matTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  registerBtn: {
    minHeight: 46,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  registerBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
