import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path } from 'react-native-svg';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  QR_TICKET_PRESETS,
  QUITO_COLLECTION_POINTS,
  QUITO_REWARDS,
  type CollectionPoint,
  type DashboardTab,
  type DeliveryRecord,
  type QrTicketBreakdownItem,
  type QuitoSector,
  type RedeemedRewardRecord,
  type RewardItem,
  type ScannedQrTicket,
  type UserProfile,
} from '../src/types/reciquito';
import type { AppThemeColors } from '../services/theme';
import {
  calculateEnvironmentalImpact,
  submitDeliveryToApi,
} from '../services/recompensas';
import {
  OFFICIAL_QUITO_STATIONS,
  type RecyclingStation,
} from '../services/recycling/stationsService';
import { useHeroThemeTransition, useUserLocationHeader } from '../components/home/hooks';
import { BrandBadge, QuitoMapView, TeleferiqoIllustration } from '../components/home/ui';
import { MetroTicketModal, RewardQrModal } from '../components/recompensas/ui';
import { BottomSheetModal, ToastBanner } from '../components/ui';

interface DashboardScreenProps {
  isDark: boolean;
  colors: AppThemeColors;
  onToggleTheme: () => void;
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  user: UserProfile;
  deliveries: DeliveryRecord[];
  redeemedHistory: RedeemedRewardRecord[];
  onLogDelivery: (delivery: {
    material: string;
    amountLabel: string;
    stationName: string;
    sector: QuitoSector;
    points: number;
    kg: number;
    items?: QrTicketBreakdownItem[];
  }) => void;
  onRedeemReward: (reward: RewardItem, stationName?: string) => RedeemedRewardRecord | null;
  onMarkClaimUsed: (claimId: string) => void;
  onUpdateProfile: (payload: { fullName: string; email: string }) => void;
  onLogout: () => void;
}

type ProfileSubView = 'menu' | 'history' | 'impact' | 'claimed' | 'edit';

export function DashboardScreen({
  isDark,
  colors,
  onToggleTheme,
  activeTab,
  onTabChange,
  user,
  deliveries,
  redeemedHistory,
  onLogDelivery,
  onRedeemReward,
  onMarkClaimUsed,
  onUpdateProfile,
  onLogout,
}: DashboardScreenProps) {
  const insets = useSafeAreaInsets();
  const [deliverySheetOpen, setDeliverySheetOpen] = useState(false);
  const userLocationLabel = useUserLocationHeader();
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);
  const profilePhotoKey = `profile_photo_${user.id || user.email}`;

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(profilePhotoKey)
      .then((uri) => {
        if (mounted) setLocalAvatarUri(uri);
      })
      .catch(() => {
        if (mounted) setLocalAvatarUri(null);
      });
    return () => {
      mounted = false;
    };
  }, [profilePhotoKey]);

  const effectiveAvatarUri = user.avatarUrl || localAvatarUri;

  const handlePickProfilePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        showToast('Se requiere permiso para acceder a la galería.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        const uri = result.assets[0].uri;
        setLocalAvatarUri(uri);
        await AsyncStorage.setItem(profilePhotoKey, uri);
        showToast('Foto de perfil actualizada.');
      }
    } catch {
      showToast('No se pudo seleccionar la imagen.');
    }
  };
  const [selectedStationId, setSelectedStationId] = useState<string>(
    OFFICIAL_QUITO_STATIONS[0].id,
  );
  const [deliveryStations, setDeliveryStations] = useState<
    Array<RecyclingStation & { distanceKm?: number }>
  >(OFFICIAL_QUITO_STATIONS);
  const [gpsDetectedStation, setGpsDetectedStation] = useState<
    (RecyclingStation & { distanceKm: number }) | null
  >(null);
  const [nearestDeliveryStation, setNearestDeliveryStation] = useState<
    (RecyclingStation & { distanceKm: number }) | null
  >(null);
  const [isScanningQr, setIsScanningQr] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [scannedQrCode, setScannedQrCode] = useState<string | null>(null);
  const [isSimulatedScan, setIsSimulatedScan] = useState(true);
  const [isSubmittingDelivery, setIsSubmittingDelivery] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [scannedTicket, setScannedTicket] = useState<ScannedQrTicket | null>(null);
  const [scanCount, setScanCount] = useState(0);

  const [selectedMapPoint, setSelectedMapPoint] = useState<CollectionPoint>(
    QUITO_COLLECTION_POINTS[0],
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [metroModalOpen, setMetroModalOpen] = useState(false);
  const [metroModalInitialStep, setMetroModalInitialStep] = useState<'select' | 'qr'>('select');
  const [modalMetroClaimId, setModalMetroClaimId] = useState<string | null>(null);
  const [activeCouponClaimId, setActiveCouponClaimId] = useState<string | null>(null);

  const [profileSubView, setProfileSubView] = useState<ProfileSubView>('menu');
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [editName, setEditName] = useState(user.fullName);
  const [editEmail, setEditEmail] = useState(user.email);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, []);

  const selectedStation =
    deliveryStations.find((p) => p.id === selectedStationId) ??
    deliveryStations[0];

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3000);
  };

  const handleOpenDeliverySheet = (stationId?: string) => {
    if (stationId) setSelectedStationId(stationId);
    setScannedTicket(null);
    setIsScanningQr(false);
    setScanned(false);
    setDeliverySheetOpen(true);
    if (!permission?.granted) {
      requestPermission();
    }

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const toRad = (deg: number) => (deg * Math.PI) / 180;
        const calcKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
          const dLat = toRad(lat2 - lat1);
          const dLon = toRad(lon2 - lon1);
          const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) *
              Math.cos(toRad(lat2)) *
              Math.sin(dLon / 2) *
              Math.sin(dLon / 2);
          return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        };

        const sorted = OFFICIAL_QUITO_STATIONS.map((st) => ({
          ...st,
          distanceKm: calcKm(pos.coords.latitude, pos.coords.longitude, st.lat, st.lng),
        })).sort((a, b) => a.distanceKm - b.distanceKm);

        setDeliveryStations(sorted);
        const closest = sorted[0];
        setNearestDeliveryStation(closest);

        if (closest.distanceKm <= 0.15) {
          setGpsDetectedStation(closest);
          if (!stationId) setSelectedStationId(closest.id);
        } else {
          setGpsDetectedStation(null);
          if (!stationId) setSelectedStationId(closest.id);
        }
      } catch {
        // Sin GPS: mantiene lista por defecto
      }
    })();
  };

  const handleBarcodeScanned = (result?: { data?: string }) => {
    if (scanned || isScanningQr) return;
    setScanned(true);
    setScannedQrCode(result?.data || `QR-${Date.now()}`);
    setIsSimulatedScan(false);
    handleSimulateQrScan(false);
  };

  const handleSimulateQrScan = (simulated = true) => {
    if (isScanningQr) return;
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    if (simulated) {
      setScannedQrCode(`SIM-${Date.now()}`);
      setIsSimulatedScan(true);
    }
    setIsScanningQr(true);
    setScannedTicket(null);
    scanTimerRef.current = setTimeout(() => {
      const preset = QR_TICKET_PRESETS[scanCount % QR_TICKET_PRESETS.length];
      setScannedTicket(preset);
      setScanCount((c) => c + 1);
      setIsScanningQr(false);
      scanTimerRef.current = null;
    }, 520);
  };

  const handleConfirmDelivery = async () => {
    if (!scannedTicket || isSubmittingDelivery) return;
    setIsSubmittingDelivery(true);
    try {
      const res = await submitDeliveryToApi({
        stationId: selectedStation.id,
        stationName: selectedStation.name,
        qrCode: scannedQrCode ?? `SIM-${Date.now()}`,
        isSimulated: isSimulatedScan,
        items: scannedTicket.items,
        totalKg: scannedTicket.totalKg,
        totalPoints: scannedTicket.totalPoints,
      });

      await onLogDelivery({
        material: scannedTicket.items.map((i) => i.material.split(' ')[0]).join(' · '),
        amountLabel: `${scannedTicket.totalKg.toFixed(1)} kg · Ticket ${scannedTicket.ticketId}`,
        stationName: res.stationName || selectedStation.name,
        sector: selectedStation.zone as QuitoSector,
        points: res.pointsEarned,
        kg: scannedTicket.totalKg,
        items: scannedTicket.items,
      });

      setDeliverySheetOpen(false);
      setScannedTicket(null);
      showToast(
        `+${res.pointsEarned} PUNTOS acreditados en ${res.stationName || selectedStation.name}`,
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'No se pudo registrar la entrega.',
      );
    } finally {
      setIsSubmittingDelivery(false);
    }
  };

  const handleMarkUsed = (claimId: string) => {
    onMarkClaimUsed(claimId);
    showToast('Cupón QR marcado como usado');
  };

  const chronologicalHistory = [...redeemedHistory].reverse();
  const metroClaimsChronological = chronologicalHistory.filter(
    (item) => item.rewardId === 'rew-metro',
  );
  const activeCouponClaim =
    redeemedHistory.find((item) => item.id === activeCouponClaimId) ?? null;
  const couponClaimsChronological = activeCouponClaim
    ? chronologicalHistory.filter((item) => item.rewardId === activeCouponClaim.rewardId)
    : [];

  const {
    petCount,
    aluCount,
    containersOut,
    co2Avoided,
    petPct,
    aluPct,
    cardboardPct,
  } = calculateEnvironmentalImpact(user);

  const handleOpenMetroSelect = () => {
    const metroReward = QUITO_REWARDS.find((r) => r.id === 'rew-metro') ?? QUITO_REWARDS[0];
    if (user.ecoPoints < metroReward.cost) {
      const missing = metroReward.cost - user.ecoPoints;
      showToast(`Te faltan ${missing.toLocaleString('es-EC')} puntos para este canje`);
      return;
    }
    setModalMetroClaimId(null);
    setMetroModalInitialStep('select');
    setMetroModalOpen(true);
  };

  const handleViewMetroQr = (claimId?: string) => {
    const fallbackActive =
      metroClaimsChronological.find((t) => t.status === 'active') ??
      metroClaimsChronological[metroClaimsChronological.length - 1];
    const targetId = claimId ?? fallbackActive?.id ?? null;
    setModalMetroClaimId(targetId);
    setMetroModalInitialStep('qr');
    setMetroModalOpen(true);
  };

  const handleGenerateMetroQr = (station: string) => {
    const metroReward = QUITO_REWARDS.find((r) => r.id === 'rew-metro') ?? QUITO_REWARDS[0];
    const claim = onRedeemReward(metroReward, station);
    if (!claim) {
      const missing = metroReward.cost - user.ecoPoints;
      showToast(`Te faltan ${missing.toLocaleString('es-EC')} puntos para este canje`);
      setMetroModalOpen(false);
      return;
    }
    setModalMetroClaimId(claim.id);
    showToast(`Boleto QR generado para Estación ${station}`);
  };

  const handleRedeem = (reward: RewardItem, isRepeat = false) => {
    if (reward.id === 'rew-metro') {
      handleOpenMetroSelect();
      return;
    }
    const claim = onRedeemReward(reward);
    if (!claim) {
      const missing = reward.cost - user.ecoPoints;
      showToast(`Te faltan ${missing.toLocaleString('es-EC')} puntos para este canje`);
      return;
    }
    setActiveCouponClaimId(claim.id);
    showToast(isRepeat ? 'Nuevo cupón QR generado' : '¡Canje exitoso! Código QR generado');
  };

  const handleSaveProfileEdit = () => {
    if (editName.trim().length < 2 || !editEmail.includes('@')) {
      showToast('Verifica tu nombre y correo electrónico');
      return;
    }
    onUpdateProfile({ fullName: editName.trim(), email: editEmail.trim() });
    setProfileSubView('menu');
    showToast('Perfil actualizado correctamente');
  };

  return (
    <SafeAreaView edges={['left', 'right']} style={[styles.root, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flexOne}
      >
        {/* Top Greeting Header only for Map & Rewards */}
        {(activeTab === 'map' || activeTab === 'rewards') && (
          <View
            style={[
              styles.topHeader,
              { paddingTop: Math.max(insets.top, 12) + 4 },
            ]}
          >
            <View style={styles.topHeaderLeft}>
              <Image
                source={require('../assets/images/ds_logo.png')}
                style={[styles.dsAvatarSm, { borderColor: colors.border }]}
                resizeMode="contain"
              />
              <View style={styles.flexOne}>
                <Text style={[styles.greetingText, { color: colors.text }]} numberOfLines={1}>
                  ¡Hola, {user.name}!
                </Text>
                <Text style={[styles.sectorText, { color: colors.textMuted }]} numberOfLines={1}>
                  {userLocationLabel}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={onLogout}
              style={[
                styles.logoutChip,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
            >
              <Feather name="log-out" size={14} color={colors.orange} />
              <Text style={[styles.logoutChipText, { color: colors.textSecondary }]}>
                Cerrar Sesión
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <ToastBanner
          message={toastMessage}
          topInset={insets.top}
          isDark={isDark}
          colors={colors}
        />

        {/* Main Scrollable Content */}
        <ScrollView
          style={styles.flexOne}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingBottom: Math.max(insets.bottom, 12) + 116,
            paddingHorizontal: activeTab === 'home' ? 0 : 20,
            paddingTop: activeTab === 'profile' ? Math.max(insets.top, 14) : 0,
          }}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'home' && (
            <View>
              {/* Full-bleed Panoramic Quito Hero (Day / Night Crossfade) */}
              <View style={styles.heroWrap}>
                <Image
                  key={isDark ? 'night' : 'day'}
                  source={
                    isDark
                      ? require('../assets/images/quito_night.png')
                      : require('../assets/images/quito_day.png')
                  }
                  style={[StyleSheet.absoluteFill, styles.heroBgImg]}
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0.18)', 'transparent']}
                  style={styles.heroScrim}
                />

                <View
                  style={[
                    styles.heroHeaderRow,
                    { paddingTop: Math.max(insets.top, 14) + 6 },
                  ]}
                >
                  <Image
                    source={require('../assets/images/ds_logo.png')}
                    style={styles.dsAvatarHero}
                    resizeMode="contain"
                  />
                  <View style={styles.flexOne}>
                    <Text style={styles.heroName}>
                      ¡Hola, {user?.name?.split(' ')[0] || 'Iván'}!
                    </Text>
                    <Text style={styles.heroSector}>{userLocationLabel}</Text>
                  </View>
                </View>
              </View>

              {/* Overlapping Body Content */}
              <View style={styles.homeBody}>
                {/* Compact Emerald Balance Card */}
                <View
                  style={[
                    styles.balanceCard,
                    { backgroundColor: isDark ? '#17703A' : '#16A34A' },
                  ]}
                >
                  <View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 150,
                      opacity: 0.16,
                    }}
                  >
                    <Svg
                      width="100%"
                      height={150}
                      viewBox="0 0 340 150"
                      preserveAspectRatio="none"
                    >
                      <Path
                        d="M-20 120 C 50 92, 115 138, 195 106 C 260 80, 305 96, 360 70"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={1.4}
                      />
                      <Path
                        d="M-20 96 C 60 66, 125 114, 210 80 C 270 56, 315 72, 360 44"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={1.2}
                      />
                      <Path
                        d="M-20 70 C 65 40, 138 88, 222 54 C 282 32, 322 46, 360 20"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={1.1}
                      />
                    </Svg>
                  </View>

                  <View style={styles.balanceTopRow}>
                    <View>
                      <Text style={styles.balanceLabel}>Balance disponible</Text>
                      <View style={styles.balanceNumRow}>
                        <Text style={styles.balanceNum}>
                          {user.ecoPoints.toLocaleString('es-EC')}
                        </Text>
                        <Text style={styles.balanceUnit}>PUNTOS</Text>
                      </View>
                    </View>
                    <View style={styles.leafBadge}>
                      <Feather name="feather" size={17} color="#FFFFFF" />
                    </View>
                  </View>

                  <View style={styles.miniStatsRow}>
                    <View style={styles.miniStatBox}>
                      <Feather name="bar-chart-2" size={13} color="#ECFDF5" />
                      <Text style={styles.miniStatText} numberOfLines={1}>
                        {user.recycledKg.toFixed(1)} kg recuperados
                      </Text>
                    </View>
                    <View style={styles.miniStatBox}>
                      <Feather name="droplet" size={13} color="#ECFDF5" />
                      <Text style={styles.miniStatText} numberOfLines={2}>
                        {containersOut.toLocaleString('es-EC')} envases fuera de desagües
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Symmetric Quick Actions: Orange Primary + Soft Mint Green Secondary */}
                <View style={styles.quickActionsRow}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleOpenDeliverySheet()}
                    style={[styles.orangeActionBtn, { backgroundColor: colors.orange }]}
                  >
                    <View style={styles.orangeActionLeft}>
                      <Feather name="plus" size={15} color="#FFFFFF" />
                      <Text style={styles.orangeActionText}>{'Registrar\nEntrega'}</Text>
                    </View>
                    <Feather name="package" size={22} color="rgba(255,255,255,0.9)" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => onTabChange('rewards')}
                    style={[
                      styles.mintActionBtn,
                      {
                        backgroundColor: colors.emeraldSoftBg,
                        borderColor: colors.emeraldSoftBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.mintActionText, { color: colors.emeraldSoftText }]}>
                      Canjear
                    </Text>
                    <Feather
                      name="gift"
                      size={22}
                      color={isDark ? '#4ADE80' : '#15803D'}
                    />
                  </TouchableOpacity>
                </View>

                {/* Rain Prevention Tip */}
                <View
                  style={[
                    styles.tipCard,
                    { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.tipIconBox, { backgroundColor: colors.emeraldSoftBg }]}>
                    <Feather name="droplet" size={16} color={colors.emerald} />
                  </View>
                  <View style={styles.flexOne}>
                    <Text style={[styles.tipTitle, { color: colors.text }]}>
                      Prevención de lluvias en Quito
                    </Text>
                    <Text style={[styles.tipDesc, { color: colors.textMuted }]}>
                      Cada botella PET entregada en máquinas RECI-QUITO evita taponamientos en
                      alcantarillas de quebradas y laderas.
                    </Text>
                  </View>
                </View>

                {/* Recent Deliveries */}
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Entregas recientes
                  </Text>
                  <TouchableOpacity
                    onPress={() => onTabChange('map')}
                    style={styles.sectionLinkBtn}
                  >
                    <Text style={[styles.sectionLinkText, { color: colors.emerald }]}>
                      Ver puntos
                    </Text>
                    <Feather name="chevron-right" size={14} color={colors.emerald} />
                  </TouchableOpacity>
                </View>

                <View
                  style={[
                    styles.deliveriesList,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  {deliveries.length === 0 ? (
                    <View
                      style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingVertical: 24,
                        paddingHorizontal: 16,
                        gap: 8,
                      }}
                    >
                      <MaterialCommunityIcons
                        name="recycle"
                        size={32}
                        color={colors.textMuted}
                      />
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: '700',
                          color: colors.text,
                          textAlign: 'center',
                        }}
                      >
                        No hay entregas recientes
                      </Text>
                      <Text
                        style={{
                          fontSize: 12.5,
                          color: colors.textMuted,
                          textAlign: 'center',
                          lineHeight: 18,
                        }}
                      >
                        Registra tu primera entrega en un Punto Verde para empezar a sumar puntos.
                      </Text>
                    </View>
                  ) : (
                    deliveries.slice(0, 4).map((item, idx) => {
                    const lower = item.material.toLowerCase();
                    const isAlu = lower.includes('lata') || lower.includes('aluminio');
                    const isCardboard = lower.includes('cartón') || lower.includes('carton');
                    return (
                      <View
                        key={item.id}
                        style={[
                          styles.deliveryRow,
                          idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                        ]}
                      >
                        <View
                          style={[
                            styles.materialCircle,
                            {
                              backgroundColor: isAlu
                                ? 'rgba(14,165,233,0.14)'
                                : isCardboard
                                  ? 'rgba(245,158,11,0.16)'
                                  : colors.emeraldSoftBg,
                            },
                          ]}
                        >
                          <Feather
                            name={isAlu ? 'disc' : isCardboard ? 'box' : 'package'}
                            size={15}
                            color={
                              isAlu ? '#0284C7' : isCardboard ? '#D97706' : colors.emerald
                            }
                          />
                        </View>
                        <View style={styles.flexOne}>
                          <Text style={[styles.deliveryMat, { color: colors.text }]} numberOfLines={1}>
                            {item.material}
                          </Text>
                          <Text
                            style={[styles.deliveryMeta, { color: colors.textMuted }]}
                            numberOfLines={1}
                          >
                            {item.stationName} · {item.dateLabel}
                          </Text>
                        </View>
                        <View style={styles.deliveryRight}>
                          <Text style={[styles.deliveryPts, { color: colors.emerald }]}>
                            +{item.points} pts
                          </Text>
                          <Text style={[styles.deliveryKg, { color: colors.textMuted }]}>
                            {item.amountLabel.split('·')[0].trim()}
                          </Text>
                        </View>
                      </View>
                    );
                  })
                  )}
                </View>
              </View>
            </View>
          )}

          {activeTab === 'map' && (
            <View style={styles.tabPadTop}>
              <QuitoMapView
                isDark={isDark}
                colors={colors}
                points={QUITO_COLLECTION_POINTS}
                selectedPoint={selectedMapPoint}
                onSelectPoint={setSelectedMapPoint}
                onRegisterAtPoint={(pt) => handleOpenDeliverySheet(pt.id)}
              />
            </View>
          )}

          {activeTab === 'rewards' && (
            <View style={[styles.tabPadTop, { gap: 16 }]}>
              <View style={styles.rewardsHeader}>
                <View>
                  <Text style={[styles.rewardsTitle, { color: colors.text }]}>Recompensas</Text>
                  <Text style={[styles.rewardsSub, { color: colors.textMuted }]}>
                    Canjea tus puntos en aliados de Quito.
                  </Text>
                </View>
                <Text style={[styles.rewardsBalance, { color: colors.emerald }]}>
                  {user.ecoPoints.toLocaleString('es-EC')} puntos
                </Text>
              </View>

              {/* Featured Carousel */}
              <View>
                <Text style={[styles.subSectionLabel, { color: colors.textSecondary }]}>
                  Combos y pases destacados
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.carouselRow}
                >
                  {QUITO_REWARDS.map((reward) => {
                    const canAfford = user.ecoPoints >= reward.cost;
                    const claimsForReward = redeemedHistory.filter(
                      (i) => i.rewardId === reward.id,
                    );
                    const activeClaims = claimsForReward.filter((i) => i.status === 'active');
                    const primaryClaim = activeClaims[0] ?? claimsForReward[0] ?? null;
                    const activeCount = activeClaims.length;
                    const isUsed = Boolean(primaryClaim) && activeCount === 0;
                    const statusLabel =
                      activeCount > 1
                        ? `${activeCount} Activos`
                        : activeCount === 1
                          ? 'Activo'
                          : 'Usado';
                    const isContain = reward.imageFit === 'contain';

                    return (
                      <View
                        key={`feat-${reward.id}`}
                        style={[
                          styles.carouselCard,
                          { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                      >
                        <View
                          style={[
                            styles.carouselImgBox,
                            {
                              backgroundColor: isContain ? '#FFFFFF' : colors.surfaceMuted,
                              paddingTop: reward.discountBadge ? 24 : isContain ? 8 : 0,
                              paddingHorizontal: isContain ? 8 : 0,
                              paddingBottom: isContain ? 4 : 0,
                            },
                          ]}
                        >
                          {reward.isVectorArt ? (
                            <TeleferiqoIllustration />
                          ) : reward.imageSource ? (
                            <Image
                              source={reward.imageSource}
                              style={styles.fullSize}
                              resizeMode={isContain ? 'contain' : 'cover'}
                            />
                          ) : null}

                          {reward.discountBadge && (
                            <View style={styles.discountBadge}>
                              <Text style={styles.discountBadgeText}>
                                {reward.discountBadge}
                              </Text>
                            </View>
                          )}

                          {reward.id !== 'rew-kobe' && (
                            <View
                              style={[
                                styles.floatingBrandCircle,
                                { borderColor: colors.border },
                              ]}
                            >
                              <BrandBadge brandId={reward.id} />
                            </View>
                          )}
                        </View>

                        <View style={styles.carouselBody}>
                          <View>
                            <Text
                              style={[styles.partnerText, { color: colors.textMuted }]}
                              numberOfLines={1}
                            >
                              {reward.partner}
                            </Text>
                            <Text
                              style={[styles.rewardTitle, { color: colors.text }]}
                              numberOfLines={2}
                            >
                              {reward.title}
                            </Text>
                            <View style={styles.priceRow}>
                              <Text style={[styles.oldPrice, { color: colors.textMuted }]}>
                                {reward.originalPrice}
                              </Text>
                              <Text style={[styles.promoPrice, { color: colors.orange }]}>
                                {reward.promoText}
                              </Text>
                            </View>
                          </View>

                          {primaryClaim ? (
                            <View style={styles.claimedActions}>
                              <View
                                style={[
                                  styles.statusBadge,
                                  {
                                    backgroundColor: isUsed
                                      ? colors.border
                                      : colors.emeraldSoftBg,
                                    alignSelf: 'flex-start',
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.statusBadgeText,
                                    { color: isUsed ? colors.textMuted : colors.emerald },
                                  ]}
                                >
                                  {statusLabel}
                                </Text>
                              </View>

                              <TouchableOpacity
                                activeOpacity={0.85}
                                onPress={() =>
                                  reward.id === 'rew-metro'
                                    ? handleViewMetroQr(primaryClaim.id)
                                    : setActiveCouponClaimId(primaryClaim.id)
                                }
                                style={[
                                  styles.verQrBtn,
                                  { backgroundColor: colors.emerald },
                                ]}
                              >
                                <Feather name="tag" size={14} color="#FFFFFF" />
                                <Text style={styles.verQrBtnText}>Ver código</Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                onPress={() => handleRedeem(reward, true)}
                                style={[
                                  styles.redeemAgainBtn,
                                  {
                                    backgroundColor: colors.surfaceMuted,
                                    borderColor: colors.border,
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.redeemAgainText,
                                    { color: canAfford ? colors.textSecondary : colors.textMuted },
                                  ]}
                                >
                                  Canjear otro ({reward.cost} pts)
                                </Text>
                              </TouchableOpacity>
                            </View>
                          ) : (
                            <TouchableOpacity
                              activeOpacity={0.85}
                              onPress={() => handleRedeem(reward)}
                              style={[
                                styles.redeemBtn,
                                {
                                  backgroundColor: canAfford
                                    ? colors.emerald
                                    : colors.surfaceMuted,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.redeemBtnText,
                                  { color: canAfford ? '#FFFFFF' : colors.textMuted },
                                ]}
                              >
                                Canjear · {reward.cost} pts
                              </Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>

              {/* 2-Column Grid of All Allied Rewards */}
              <View>
                <Text style={[styles.subSectionLabel, { color: colors.textSecondary }]}>
                  Todas las marcas aliadas
                </Text>
                <View style={styles.gridWrap}>
                  {QUITO_REWARDS.map((reward) => {
                    const canAfford = user.ecoPoints >= reward.cost;
                    const claimsForReward = redeemedHistory.filter(
                      (i) => i.rewardId === reward.id,
                    );
                    const activeClaims = claimsForReward.filter((i) => i.status === 'active');
                    const primaryClaim = activeClaims[0] ?? claimsForReward[0] ?? null;
                    const activeCount = activeClaims.length;
                    const isUsed = Boolean(primaryClaim) && activeCount === 0;
                    const statusLabel =
                      activeCount > 1
                        ? `${activeCount} Activos`
                        : activeCount === 1
                          ? 'Activo'
                          : 'Usado';
                    const isContain = reward.imageFit === 'contain';

                    return (
                      <View
                        key={`grid-${reward.id}`}
                        style={[
                          styles.gridCard,
                          { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                      >
                        <View
                          style={[
                            styles.gridImgBox,
                            {
                              backgroundColor: isContain ? '#FFFFFF' : colors.surfaceMuted,
                              paddingTop: reward.discountBadge ? 22 : isContain ? 6 : 0,
                              paddingHorizontal: isContain ? 6 : 0,
                              paddingBottom: isContain ? 4 : 0,
                            },
                          ]}
                        >
                          {reward.isVectorArt ? (
                            <TeleferiqoIllustration />
                          ) : reward.imageSource ? (
                            <Image
                              source={reward.imageSource}
                              style={styles.fullSize}
                              resizeMode={isContain ? 'contain' : 'cover'}
                            />
                          ) : null}

                          {reward.discountBadge && (
                            <View style={styles.discountBadgeSm}>
                              <Text style={styles.discountBadgeSmText}>
                                {reward.discountBadge}
                              </Text>
                            </View>
                          )}

                          {reward.id !== 'rew-kobe' && (
                            <View
                              style={[
                                styles.floatingBrandCircleSm,
                                { borderColor: colors.border },
                              ]}
                            >
                              <BrandBadge brandId={reward.id} />
                            </View>
                          )}
                        </View>

                        <View style={styles.gridBody}>
                          <View>
                            <Text
                              style={[styles.gridPartner, { color: colors.textMuted }]}
                              numberOfLines={1}
                            >
                              {reward.partner}
                            </Text>
                            <Text
                              style={[styles.gridTitle, { color: colors.text }]}
                              numberOfLines={2}
                            >
                              {reward.title}
                            </Text>
                            <View style={styles.priceRow}>
                              <Text style={[styles.gridOldPrice, { color: colors.textMuted }]}>
                                {reward.originalPrice}
                              </Text>
                              <Text style={[styles.gridPromoPrice, { color: colors.orange }]}>
                                {reward.promoPrice}
                              </Text>
                            </View>
                          </View>

                          {primaryClaim ? (
                            <View style={styles.claimedActions}>
                              <View
                                style={[
                                  styles.statusBadge,
                                  {
                                    backgroundColor: isUsed
                                      ? colors.border
                                      : colors.emeraldSoftBg,
                                    alignSelf: 'flex-start',
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.statusBadgeText,
                                    { color: isUsed ? colors.textMuted : colors.emerald },
                                  ]}
                                >
                                  {statusLabel}
                                </Text>
                              </View>

                              <TouchableOpacity
                                activeOpacity={0.85}
                                onPress={() =>
                                  reward.id === 'rew-metro'
                                    ? handleViewMetroQr(primaryClaim.id)
                                    : setActiveCouponClaimId(primaryClaim.id)
                                }
                                style={[
                                  styles.verQrBtnSm,
                                  { backgroundColor: colors.emerald },
                                ]}
                              >
                                <Feather name="tag" size={13} color="#FFFFFF" />
                                <Text style={styles.verQrBtnSmText}>Ver código</Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                onPress={() => handleRedeem(reward, true)}
                                style={[
                                  styles.redeemAgainBtnSm,
                                  {
                                    backgroundColor: colors.surfaceMuted,
                                    borderColor: colors.border,
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.redeemAgainTextSm,
                                    { color: canAfford ? colors.textSecondary : colors.textMuted },
                                  ]}
                                  numberOfLines={1}
                                >
                                  Canjear otro ({reward.cost} pts)
                                </Text>
                              </TouchableOpacity>
                            </View>
                          ) : (
                            <TouchableOpacity
                              activeOpacity={0.85}
                              onPress={() => handleRedeem(reward)}
                              style={[
                                styles.redeemBtnSm,
                                {
                                  backgroundColor: canAfford
                                    ? colors.emerald
                                    : colors.surfaceMuted,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.redeemBtnSmText,
                                  { color: canAfford ? '#FFFFFF' : colors.textMuted },
                                ]}
                                numberOfLines={1}
                              >
                                Canjear · {reward.cost} pts
                              </Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          )}

          {activeTab === 'profile' && (
            <View style={styles.profileWrap}>
              {profileSubView === 'menu' ? (
                <>
                  <Text style={[styles.profileHeading, { color: colors.text }]}>Mi Perfil</Text>

                  {/* User Identity Card */}
                  <View
                    style={[
                      styles.userCard,
                      { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                    ]}
                  >
                    <Image
                      source={
                        effectiveAvatarUri
                          ? { uri: effectiveAvatarUri }
                          : require('../assets/images/ds_logo.png')
                      }
                      style={[styles.dsAvatarLg, { borderColor: colors.border }]}
                      resizeMode="cover"
                    />
                    <View style={styles.flexOne}>
                      <Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
                        {user.fullName}
                      </Text>
                      <Text
                        style={[styles.userEmail, { color: colors.textMuted }]}
                        numberOfLines={1}
                      >
                        {user.email}
                      </Text>
                    </View>
                  </View>

                  {/* Settings List */}
                  <View style={{ gap: 8 }}>
                    {[
                      {
                        id: 'history' as const,
                        label: 'Historial de Reciclaje',
                        icon: 'clock' as const,
                        tint: colors.emerald,
                        bg: colors.emeraldSoftBg,
                      },
                      {
                        id: 'impact' as const,
                        label: 'Mi Impacto Ambiental',
                        icon: 'trending-up' as const,
                        tint: colors.emerald,
                        bg: colors.emeraldSoftBg,
                      },
                      {
                        id: 'claimed' as const,
                        label: 'Recompensas Reclamadas',
                        icon: 'award' as const,
                        tint: colors.orange,
                        bg: 'rgba(249, 115, 22, 0.14)',
                      },
                      {
                        id: 'edit' as const,
                        label: 'Editar Perfil',
                        icon: 'user' as const,
                        tint: colors.textSecondary,
                        bg: colors.surfaceMuted,
                      },
                    ].map((row) => (
                      <TouchableOpacity
                        key={row.id}
                        activeOpacity={0.8}
                        onPress={() => {
                          if (row.id === 'edit') {
                            setEditName(user.fullName);
                            setEditEmail(user.email);
                          }
                          setProfileSubView(row.id);
                        }}
                        style={[
                          styles.menuRow,
                          { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                      >
                        <View style={styles.menuRowLeft}>
                          <View style={[styles.menuIconBox, { backgroundColor: row.bg }]}>
                            <Feather name={row.icon} size={16} color={row.tint} />
                          </View>
                          <Text style={[styles.menuLabel, { color: colors.text }]}>
                            {row.label}
                          </Text>
                        </View>
                        <Feather name="chevron-right" size={17} color={colors.textMuted} />
                      </TouchableOpacity>
                    ))}

                    <View
                      style={[
                        styles.menuRow,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      <View style={styles.menuRowLeft}>
                        <View
                          style={[styles.menuIconBox, { backgroundColor: colors.surfaceMuted }]}
                        >
                          <Feather name="bell" size={16} color={colors.textSecondary} />
                        </View>
                        <Text style={[styles.menuLabel, { color: colors.text }]}>
                          Notificaciones de Alerta
                        </Text>
                      </View>
                      <Switch
                        value={alertsEnabled}
                        onValueChange={(v) => {
                          setAlertsEnabled(v);
                          showToast(
                            v ? 'Alertas de lluvias y puntos activadas' : 'Alertas silenciadas',
                          );
                        }}
                        trackColor={{ false: colors.border, true: colors.emerald }}
                        thumbColor="#FFFFFF"
                      />
                    </View>

                    <View
                      style={[
                        styles.menuRow,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      <View style={styles.menuRowLeft}>
                        <View
                          style={[styles.menuIconBox, { backgroundColor: colors.emeraldSoftBg }]}
                        >
                          <Feather
                            name={isDark ? 'moon' : 'sun'}
                            size={16}
                            color={colors.emerald}
                          />
                        </View>
                        <View>
                          <Text style={[styles.menuLabel, { color: colors.text }]}>
                            Tema Oscuro / Claro
                          </Text>
                          <Text style={[styles.menuSubLabel, { color: colors.textMuted }]}>
                            {isDark ? 'Modo Oscuro activo' : 'Modo Claro activo'}
                          </Text>
                        </View>
                      </View>
                      <Switch
                        value={isDark}
                        onValueChange={onToggleTheme}
                        trackColor={{ false: colors.border, true: colors.emerald }}
                        thumbColor="#FFFFFF"
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={onLogout}
                    style={[styles.logoutBtn, { borderColor: colors.orange }]}
                  >
                    <Feather name="log-out" size={16} color={colors.orange} />
                    <Text style={[styles.logoutBtnText, { color: colors.orange }]}>
                      Cerrar Sesión
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={{ gap: 14 }}>
                  <TouchableOpacity
                    onPress={() => setProfileSubView('menu')}
                    style={styles.backToProfileBtn}
                  >
                    <Feather name="arrow-left" size={16} color={colors.emerald} />
                    <Text style={[styles.backToProfileText, { color: colors.emerald }]}>
                      Volver a Perfil
                    </Text>
                  </TouchableOpacity>

                  {profileSubView === 'history' && (
                    <View style={{ gap: 10 }}>
                      <Text style={[styles.subViewTitle, { color: colors.text }]}>
                        Historial de Reciclaje
                      </Text>
                      <View
                        style={[
                          styles.deliveriesList,
                          { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                      >
                        {deliveries.map((d, idx) => (
                          <View
                            key={d.id}
                            style={[
                              styles.deliveryRow,
                              idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                            ]}
                          >
                            <View style={styles.flexOne}>
                              <Text style={[styles.deliveryMat, { color: colors.text }]}>
                                {d.material}
                              </Text>
                              <Text style={[styles.deliveryMeta, { color: colors.textMuted }]}>
                                {d.stationName} · {d.dateLabel}
                              </Text>
                            </View>
                            <Text style={[styles.deliveryPts, { color: colors.emerald }]}>
                              +{d.points} pts
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {profileSubView === 'impact' && (
                    <View style={{ gap: 12 }}>
                      <Text style={[styles.subViewTitle, { color: colors.text }]}>
                        Mi Impacto Ambiental
                      </Text>

                      <View style={styles.impactGrid}>
                        <View
                          style={[
                            styles.impactCard,
                            { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                          ]}
                        >
                          <Text style={[styles.impactLabel, { color: colors.textMuted }]}>
                            Residuos interceptados
                          </Text>
                          <Text style={[styles.impactValGreen, { color: colors.emerald }]}>
                            {user.recycledKg.toFixed(1)} kg
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.impactCard,
                            { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                          ]}
                        >
                          <Text style={[styles.impactLabel, { color: colors.textMuted }]}>
                            Envases fuera de desagües
                          </Text>
                          <Text style={[styles.impactValDark, { color: colors.text }]}>
                            ~{containersOut.toLocaleString('es-EC')} unid.
                          </Text>
                          <Text style={[styles.impactSub, { color: colors.textMuted }]}>
                            ~{petCount} PET + ~{aluCount} latas
                          </Text>
                        </View>
                      </View>

                      <View
                        style={[
                          styles.impactCard,
                          { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                        ]}
                      >
                        <Text style={[styles.impactLabel, { color: colors.textMuted }]}>
                          CO₂ evitado estimado
                        </Text>
                        <Text style={[styles.impactValOrange, { color: colors.orange }]}>
                          {co2Avoided.toFixed(1)} kg CO₂
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.breakdownCard,
                          { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                      >
                        <View style={styles.breakdownHeader}>
                          <Text style={[styles.breakdownTitle, { color: colors.text }]}>
                            Materiales desviados de desagües
                          </Text>
                          <Text style={[styles.breakdownTotal, { color: colors.emerald }]}>
                            {user.recycledKg.toFixed(1)} kg
                          </Text>
                        </View>

                        {[
                          {
                            label: 'Botellas PET',
                            kg: user.petKg,
                            pct: petPct,
                            color: colors.emerald,
                          },
                          {
                            label: 'Latas de Aluminio',
                            kg: user.aluminumKg,
                            pct: aluPct,
                            color: colors.orange,
                          },
                          {
                            label: 'Cartón y Papel',
                            kg: user.cardboardKg,
                            pct: cardboardPct,
                            color: colors.textMuted,
                          },
                        ].map((row) => (
                          <View key={row.label} style={{ gap: 4 }}>
                            <View style={styles.breakdownRow}>
                              <Text style={[styles.breakdownLabel, { color: colors.text }]}>
                                {row.label}
                              </Text>
                              <Text style={[styles.breakdownVal, { color: colors.textSecondary }]}>
                                {row.kg.toFixed(1)} kg ({row.pct}%)
                              </Text>
                            </View>
                            <View
                              style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}
                            >
                              <View
                                style={[
                                  styles.barFill,
                                  { width: `${row.pct}%`, backgroundColor: row.color },
                                ]}
                              />
                            </View>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {profileSubView === 'claimed' && (
                    <View style={{ gap: 10 }}>
                      <Text style={[styles.subViewTitle, { color: colors.text }]}>
                        Recompensas Reclamadas
                      </Text>

                      {redeemedHistory.length === 0 ? (
                        <View
                          style={[
                            styles.emptyBox,
                            { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                          ]}
                        >
                          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                            Aún no has canjeado recompensas en esta sesión.
                          </Text>
                          <TouchableOpacity
                            onPress={() => onTabChange('rewards')}
                            style={[styles.exploreBtn, { backgroundColor: colors.emerald }]}
                          >
                            <Text style={styles.exploreBtnText}>Explorar Recompensas</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        redeemedHistory.map((item) => {
                          const matchedReward = QUITO_REWARDS.find((r) => r.id === item.rewardId);
                          const isMetro = item.rewardId === 'rew-metro';
                          const isUsed = item.status === 'used';
                          return (
                            <View
                              key={item.id}
                              style={[
                                styles.claimedItemCard,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                              ]}
                            >
                              <View style={styles.claimedItemTop}>
                                <View style={styles.flexOne}>
                                  <Text style={[styles.claimedItemTitle, { color: colors.text }]}>
                                    {item.title}
                                  </Text>
                                  <View style={styles.claimedItemMetaRow}>
                                    <Text style={[styles.claimedItemMeta, { color: colors.textMuted }]}>
                                      {item.partner} · {item.cost} puntos
                                    </Text>
                                    <View
                                      style={[
                                        styles.statusBadge,
                                        {
                                          backgroundColor: isUsed
                                            ? colors.border
                                            : colors.emeraldSoftBg,
                                        },
                                      ]}
                                    >
                                      <Text
                                        style={[
                                          styles.statusBadgeText,
                                          { color: isUsed ? colors.textMuted : colors.emerald },
                                        ]}
                                      >
                                        {isUsed ? 'Usado' : 'Activo'}
                                      </Text>
                                    </View>
                                  </View>
                                </View>

                                <TouchableOpacity
                                  onPress={() =>
                                    isMetro
                                      ? handleViewMetroQr(item.id)
                                      : setActiveCouponClaimId(item.id)
                                  }
                                  style={[
                                    styles.claimedVerQrBtn,
                                    { backgroundColor: colors.emerald },
                                  ]}
                                >
                                  <Feather name="tag" size={14} color="#FFFFFF" />
                                  <Text style={styles.verQrBtnText}>Ver código</Text>
                                </TouchableOpacity>
                              </View>

                              {matchedReward && (
                                <TouchableOpacity
                                  onPress={() => handleRedeem(matchedReward, true)}
                                  style={[
                                    styles.redeemAgainBtn,
                                    {
                                      backgroundColor: colors.surfaceMuted,
                                      borderColor: colors.border,
                                    },
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.redeemAgainText,
                                      { color: colors.textSecondary },
                                    ]}
                                  >
                                    Canjear de nuevo ({matchedReward.cost} pts)
                                  </Text>
                                </TouchableOpacity>
                              )}
                            </View>
                          );
                        })
                      )}
                    </View>
                  )}

                  {profileSubView === 'edit' && (
                    <View
                      style={[
                        styles.editCard,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.subViewTitle, { color: colors.text }]}>Editar Perfil</Text>
                      <View style={{ alignItems: 'center', gap: 10, marginVertical: 4 }}>
                        <TouchableOpacity activeOpacity={0.8} onPress={handlePickProfilePhoto}>
                          <Image
                            source={
                              effectiveAvatarUri
                                ? { uri: effectiveAvatarUri }
                                : require('../assets/images/ds_logo.png')
                            }
                            style={[styles.dsAvatarLg, { borderColor: colors.border }]}
                            resizeMode="cover"
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={handlePickProfilePhoto}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 999,
                            backgroundColor: colors.surfaceMuted,
                            borderWidth: 1,
                            borderColor: colors.border,
                          }}
                        >
                          <Feather name="camera" size={14} color={colors.emerald} />
                          <Text style={{ color: colors.emerald, fontSize: 12, fontWeight: '700' }}>
                            Cambiar foto
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <View style={{ gap: 6 }}>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                          Nombre completo
                        </Text>
                        <TextInput
                          value={editName}
                          onChangeText={setEditName}
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.surfaceAlt,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                        />
                      </View>
                      <View style={{ gap: 6 }}>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                          Correo electrónico
                        </Text>
                        <TextInput
                          value={editEmail}
                          onChangeText={setEditEmail}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          style={[
                            styles.input,
                            {
                              backgroundColor: colors.surfaceAlt,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                        />
                      </View>
                      <TouchableOpacity
                        onPress={handleSaveProfileEdit}
                        style={[styles.saveBtn, { backgroundColor: colors.orange }]}
                      >
                        <Text style={styles.saveBtnText}>Guardar cambios</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Bottom Tab Bar */}
        <View
          style={[
            styles.bottomNav,
            {
              bottom: 0,
              paddingBottom: Math.max(insets.bottom, 16),
              backgroundColor: colors.tabBarBg,
              borderColor: colors.border,
            },
          ]}
        >
          {(
            [
              { id: 'home', label: 'Inicio', icon: 'home' },
              { id: 'map', label: 'Mapa', icon: 'map-pin' },
              { id: 'rewards', label: 'Recompensas', icon: 'gift' },
              { id: 'profile', label: 'Perfil', icon: 'user' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.8}
                onPress={() => {
                  onTabChange(tab.id);
                  if (tab.id === 'profile') setProfileSubView('menu');
                }}
                style={[
                  styles.navItem,
                  active && { backgroundColor: colors.emeraldSoftBg },
                ]}
              >
                <Feather
                  name={tab.icon}
                  size={18}
                  color={active ? colors.emerald : colors.textMuted}
                />
                <Text
                  style={[
                    styles.navLabel,
                    { color: active ? colors.emerald : colors.textMuted },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Delivery QR Scanner Bottom Sheet Modal */}
        <BottomSheetModal
          visible={deliverySheetOpen}
          onClose={() => setDeliverySheetOpen(false)}
          colors={colors}
          maxHeight="86%"
        >
          <View style={styles.modalHeader}>
            <View style={styles.flexOne}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Registrar Entrega
              </Text>
              <Text style={[styles.modalSub, { color: colors.textMuted }]}>
                Escanea el ticket QR emitido por la máquina recicladora
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setDeliverySheetOpen(false)}
              style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
            >
              <Feather name="x" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.label, { color: colors.textSecondary, marginBottom: 6 }]}>
              Punto de entrega
            </Text>

            {gpsDetectedStation ? (
              <View
                style={{
                  backgroundColor: '#16A34A18',
                  borderColor: '#16A34A',
                  borderWidth: 1,
                  borderRadius: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 7,
                  marginBottom: 8,
                }}
              >
                <Text style={{ color: '#16A34A', fontSize: 12, fontWeight: '800' }}>
                  📍 Estás aquí • Detectado por GPS ({gpsDetectedStation.name})
                </Text>
              </View>
            ) : nearestDeliveryStation ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: 12,
                  fontWeight: '600',
                  marginBottom: 8,
                }}
              >
                No estás en un Punto Verde (el más cercano es {nearestDeliveryStation.name} a{' '}
                {nearestDeliveryStation.distanceKm < 1
                  ? `${Math.round(nearestDeliveryStation.distanceKm * 1000)} m`
                  : `${nearestDeliveryStation.distanceKm.toFixed(1)} km`}
                ). Elige dónde vas a entregar:
              </Text>
            ) : null}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, marginBottom: 14 }}
            >
              {deliveryStations.map((p) => {
                const selected = p.id === selectedStationId;
                const distLabel =
                  p.distanceKm !== undefined
                    ? p.distanceKm < 1
                      ? ` · ${Math.round(p.distanceKm * 1000)} m`
                      : ` · ${p.distanceKm.toFixed(1)} km`
                    : '';
                return (
                  <TouchableOpacity
                    key={p.id}
                    onPress={() => setSelectedStationId(p.id)}
                    style={[
                      styles.stationChip,
                      {
                        backgroundColor: selected
                          ? colors.emeraldSoftBg
                          : colors.surfaceMuted,
                        borderColor: selected ? colors.emerald : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: selected ? colors.emeraldSoftText : colors.textSecondary,
                      }}
                    >
                      {p.name} ({p.zone}){distLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {!scannedTicket ? (
              <View style={{ gap: 12 }}>
                <View style={styles.scannerBox}>
                  {permission?.granted ? (
                    <>
                      <CameraView
                        style={StyleSheet.absoluteFill}
                        facing="back"
                        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
                      />
                      <View pointerEvents="none" style={styles.scannerOverlay}>
                        <View style={styles.scannerFrame}>
                          <View style={[styles.scannerCorner, styles.cornerTL]} />
                          <View style={[styles.scannerCorner, styles.cornerTR]} />
                          <View style={[styles.scannerCorner, styles.cornerBL]} />
                          <View style={[styles.scannerCorner, styles.cornerBR]} />
                        </View>
                        <Text style={styles.scannerHint}>
                          {isScanningQr
                            ? 'Leyendo desglose de la máquina...'
                            : 'Apunta al código QR del ticket impreso'}
                        </Text>
                      </View>
                    </>
                  ) : (
                    <View style={styles.scannerPermissionBox}>
                      <MaterialCommunityIcons
                        name="camera-off"
                        size={36}
                        color="#9CA3AF"
                      />
                      <Text style={styles.scannerHint}>
                        Se requiere permiso de cámara para escanear QR
                      </Text>
                      <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={requestPermission}
                        style={[styles.permissionBtn, { backgroundColor: colors.emerald }]}
                      >
                        <Text style={styles.permissionBtnText}>Conceder permiso</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={isScanningQr}
                  onPress={() => handleSimulateQrScan(true)}
                  style={[styles.scanBtn, { backgroundColor: colors.emerald }]}
                >
                  <Feather name="camera" size={17} color="#FFFFFF" />
                  <Text style={styles.scanBtnText}>
                    {isScanningQr
                      ? 'Escaneando ticket QR...'
                      : 'Simular escaneo de ticket QR de máquina'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                <View
                  style={[
                    styles.ticketBox,
                    { backgroundColor: colors.surfaceMuted, borderColor: colors.emerald },
                  ]}
                >
                  <View style={styles.ticketHeaderRow}>
                    <Text style={[styles.ticketTitle, { color: colors.emerald }]}>
                      Ticket {scannedTicket.ticketId} detectado
                    </Text>
                    <TouchableOpacity onPress={() => handleSimulateQrScan(true)}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textMuted }}>
                        Reescanear
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {scannedTicket.items.map((item) => (
                    <View key={item.material} style={styles.ticketItemRow}>
                      <Text style={[styles.ticketMat, { color: colors.text }]}>
                        {item.material}{' '}
                        <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                          ({item.rateLabel})
                        </Text>
                      </Text>
                      <Text style={[styles.ticketPts, { color: colors.emerald }]}>
                        {item.kg.toFixed(1)} kg · +{item.points} pts
                      </Text>
                    </View>
                  ))}

                  <View style={[styles.ticketFooter, { borderTopColor: colors.border }]}>
                    <View>
                      <Text style={[styles.ticketTotal, { color: colors.text }]}>
                        Total ({scannedTicket.totalKg.toFixed(1)} kg)
                      </Text>
                      <Text style={{ fontSize: 10.5, color: colors.textMuted }}>
                        100 PUNTOS = $1.00 USD
                      </Text>
                    </View>
                    <Text style={[styles.ticketTotalPts, { color: colors.emerald }]}>
                      +{scannedTicket.totalPoints} PUNTOS
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleConfirmDelivery}
                  style={[styles.confirmBtn, { backgroundColor: colors.orange }]}
                >
                  <Text style={styles.confirmBtnText}>
                    Confirmar Entrega · +{scannedTicket.totalPoints} PUNTOS
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </BottomSheetModal>

        <MetroTicketModal
          visible={metroModalOpen}
          initialStep={metroModalInitialStep}
          colors={colors}
          tickets={metroClaimsChronological}
          activeTicketId={modalMetroClaimId}
          onSelectTicket={(id) => setModalMetroClaimId(id)}
          onClose={() => setMetroModalOpen(false)}
          onGenerateQr={handleGenerateMetroQr}
          onMarkUsed={handleMarkUsed}
        />

        <RewardQrModal
          colors={colors}
          claims={couponClaimsChronological}
          activeClaimId={activeCouponClaimId}
          onSelectClaim={(id) => setActiveCouponClaimId(id)}
          onClose={() => setActiveCouponClaimId(null)}
          onMarkUsed={handleMarkUsed}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flexOne: { flex: 1 },
  topHeader: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  topHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  dsAvatarSm: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
  },
  greetingText: { fontSize: 17, fontWeight: '800' },
  sectorText: { fontSize: 12 },
  logoutChip: {
    minHeight: 36,
    paddingHorizontal: 11,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoutChipText: { fontSize: 12, fontWeight: '700' },
  heroWrap: { height: 255, width: '100%', overflow: 'hidden', position: 'relative' },
  heroBgImg: { width: '100%', height: '100%' },
  heroScrim: { position: 'absolute', left: 0, right: 0, top: 0, height: 115 },
  heroHeaderRow: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 20,
    elevation: 20,
  },
  dsAvatarHero: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  heroName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroSector: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  homeBody: {
    marginTop: -32,
    paddingHorizontal: 20,
    gap: 14,
  },
  balanceCard: {
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 14,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
  },
  balanceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  balanceLabel: { fontSize: 11.5, fontWeight: '700', color: 'rgba(236,253,245,0.92)' },
  balanceNumRow: { flexDirection: 'row', alignItems: 'baseline', gap: 7, marginTop: 3 },
  balanceNum: { fontSize: 31, lineHeight: 34, fontWeight: '800', color: '#FFFFFF' },
  balanceUnit: { fontSize: 12.5, fontWeight: '800', color: '#ECFDF5', letterSpacing: 0.6 },
  leafBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniStatsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  miniStatBox: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniStatText: { fontSize: 10.5, fontWeight: '700', color: '#FFFFFF', flex: 1 },
  quickActionsRow: { flexDirection: 'row', gap: 12 },
  orangeActionBtn: {
    flex: 1,
    minHeight: 54,
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orangeActionLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 5 },
  orangeActionText: { color: '#FFFFFF', fontSize: 12, lineHeight: 14.5, fontWeight: '800' },
  mintActionBtn: {
    flex: 1,
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mintActionText: { fontSize: 13.5, fontWeight: '800' },
  tipCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },
  tipIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTitle: { fontSize: 13, fontWeight: '700' },
  tipDesc: { fontSize: 12, lineHeight: 17, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontSize: 14.5, fontWeight: '800' },
  sectionLinkBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  sectionLinkText: { fontSize: 12, fontWeight: '700' },
  deliveriesList: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  deliveryRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  materialCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryMat: { fontSize: 13.5, fontWeight: '700' },
  deliveryMeta: { fontSize: 11.5, marginTop: 2 },
  deliveryRight: { alignItems: 'flex-end' },
  deliveryPts: { fontSize: 13, fontWeight: '800' },
  deliveryKg: { fontSize: 11 },
  tabPadTop: { paddingTop: 4 },
  rewardsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  rewardsTitle: { fontSize: 17, fontWeight: '800' },
  rewardsSub: { fontSize: 12 },
  rewardsBalance: { fontSize: 13.5, fontWeight: '800' },
  subSectionLabel: { fontSize: 12.5, fontWeight: '800', marginBottom: 8 },
  carouselRow: { gap: 12, paddingBottom: 4 },
  carouselCard: {
    width: 236,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  carouselImgBox: { height: 142, position: 'relative' },
  fullSize: { width: '100%', height: '100%' },
  discountBadge: {
    position: 'absolute',
    top: 6,
    left: 8,
    backgroundColor: '#0F172A',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  discountBadgeText: { color: '#FFFFFF', fontSize: 8.5, fontWeight: '800' },
  floatingBrandCircle: {
    position: 'absolute',
    bottom: -16,
    left: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  carouselBody: {
    paddingTop: 20,
    paddingHorizontal: 13,
    paddingBottom: 13,
    flex: 1,
    justifyContent: 'space-between',
    gap: 10,
  },
  partnerText: { fontSize: 11, fontWeight: '700' },
  rewardTitle: { fontSize: 13.5, fontWeight: '800', marginTop: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 5 },
  oldPrice: { fontSize: 11.5, textDecorationLine: 'line-through' },
  promoPrice: { fontSize: 12.5, fontWeight: '800' },
  claimedActions: { gap: 6 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  statusBadgeText: { fontSize: 10, fontWeight: '800' },
  verQrBtn: {
    minHeight: 36,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  verQrBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  redeemAgainBtn: {
    minHeight: 30,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  redeemAgainText: { fontSize: 11, fontWeight: '700' },
  redeemBtn: {
    minHeight: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  redeemBtnText: { fontSize: 12, fontWeight: '800' },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  gridCard: {
    width: '48.2%',
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  gridImgBox: { height: 124, position: 'relative' },
  discountBadgeSm: {
    position: 'absolute',
    top: 5,
    left: 6,
    backgroundColor: '#0F172A',
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  discountBadgeSmText: { color: '#FFFFFF', fontSize: 7.5, fontWeight: '800' },
  floatingBrandCircleSm: {
    position: 'absolute',
    bottom: -14,
    left: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  gridBody: {
    paddingTop: 18,
    paddingHorizontal: 10,
    paddingBottom: 11,
    flex: 1,
    justifyContent: 'space-between',
    gap: 8,
  },
  gridPartner: { fontSize: 10.5, fontWeight: '600' },
  gridTitle: { fontSize: 12, fontWeight: '800', marginTop: 2 },
  gridOldPrice: { fontSize: 10.5, textDecorationLine: 'line-through' },
  gridPromoPrice: { fontSize: 11, fontWeight: '800' },
  verQrBtnSm: {
    minHeight: 33,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  verQrBtnSmText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  redeemAgainBtnSm: {
    minHeight: 28,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  redeemAgainTextSm: { fontSize: 10, fontWeight: '700' },
  redeemBtnSm: {
    minHeight: 35,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  redeemBtnSmText: { fontSize: 11, fontWeight: '800' },
  profileWrap: { gap: 14, paddingTop: 4 },
  profileHeading: { fontSize: 20, fontWeight: '800' },
  userCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  dsAvatarLg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
  },
  userName: { fontSize: 16, fontWeight: '800' },
  userEmail: { fontSize: 12, marginTop: 2 },
  menuRow: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  menuRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { fontSize: 13.5, fontWeight: '700' },
  menuSubLabel: { fontSize: 11, marginTop: 1 },
  logoutBtn: {
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  logoutBtnText: { fontSize: 14, fontWeight: '800' },
  backToProfileBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
  backToProfileText: { fontSize: 13.5, fontWeight: '800' },
  subViewTitle: { fontSize: 16.5, fontWeight: '800' },
  impactGrid: { flexDirection: 'row', gap: 10 },
  impactCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14 },
  impactLabel: { fontSize: 11.5 },
  impactValGreen: { fontSize: 21, fontWeight: '800', marginTop: 4 },
  impactValDark: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  impactValOrange: { fontSize: 22, fontWeight: '800', marginTop: 4 },
  impactSub: { fontSize: 10, marginTop: 2 },
  breakdownCard: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 11 },
  breakdownHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  breakdownTitle: { fontSize: 13.5, fontWeight: '800' },
  breakdownTotal: { fontSize: 12, fontWeight: '800' },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between' },
  breakdownLabel: { fontSize: 12, fontWeight: '600' },
  breakdownVal: { fontSize: 12, fontWeight: '700' },
  barTrack: { height: 6, borderRadius: 999, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999 },
  emptyBox: { borderRadius: 18, borderWidth: 1, padding: 20, alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 13, textAlign: 'center' },
  exploreBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999 },
  exploreBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  claimedItemCard: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  claimedItemTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  claimedItemTitle: { fontSize: 13.5, fontWeight: '800' },
  claimedItemMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  claimedItemMeta: { fontSize: 11.5 },
  claimedVerQrBtn: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  editCard: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 12 },
  label: { fontSize: 12, fontWeight: '700' },
  input: { height: 46, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
  saveBtn: { minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    gap: 4,
    elevation: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  navItem: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  navLabel: { fontSize: 10.5, fontWeight: '700' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 10,
  },
  modalTitle: { fontSize: 17, fontWeight: '800' },
  modalSub: { fontSize: 12, marginTop: 2 },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stationChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  scannerBox: {
    height: 210,
    borderRadius: 18,
    backgroundColor: '#0C0E0D',
    borderWidth: 1,
    borderColor: '#222825',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  scannerFrame: {
    width: 124,
    height: 124,
    position: 'relative',
  },
  scannerCorner: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderColor: '#22C55E',
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 6 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 6 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 6 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 6 },
  scannerPermissionBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  permissionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  permissionBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scannerHint: { color: '#D4D4D8', fontSize: 12, fontWeight: '600' },
  scanBtn: {
    minHeight: 48,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  scanBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  ticketBox: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  ticketHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketTitle: { fontSize: 12.5, fontWeight: '800' },
  ticketItemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketMat: { fontSize: 12.5, fontWeight: '600' },
  ticketPts: { fontSize: 12.5, fontWeight: '800' },
  ticketFooter: {
    borderTopWidth: 1,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketTotal: { fontSize: 13, fontWeight: '800' },
  ticketTotalPts: { fontSize: 15, fontWeight: '800' },
  confirmBtn: {
    minHeight: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
});
