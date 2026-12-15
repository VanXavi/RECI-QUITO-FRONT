import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { METRO_QUITO_STATIONS, type RedeemedRewardRecord } from '../types/reciquito';
import type { AppThemeColors } from '../theme/colors';
import { BrandBadge } from './BrandBadge';
import { QrCodeSvg } from './QrCodeSvg';

interface MetroTicketModalProps {
  visible: boolean;
  initialStep: 'select' | 'qr';
  colors: AppThemeColors;
  tickets: RedeemedRewardRecord[];
  activeTicketId: string | null;
  onSelectTicket: (ticketId: string) => void;
  onClose: () => void;
  onGenerateQr: (station: string) => void;
  onMarkUsed: (ticketId: string) => void;
}

export function MetroTicketModal({
  visible,
  initialStep,
  colors,
  tickets,
  activeTicketId,
  onSelectTicket,
  onClose,
  onGenerateQr,
  onMarkUsed,
}: MetroTicketModalProps) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<'select' | 'qr'>(initialStep);
  const [station, setStation] = useState<string>(METRO_QUITO_STATIONS[0]);

  const activeTicket =
    tickets.find((t) => t.id === activeTicketId) ?? tickets[tickets.length - 1] ?? null;

  const displayStation = activeTicket?.stationName ?? station;
  const internalCode = activeTicket?.code ?? 'MTQ';
  const displayStatus = activeTicket?.status ?? 'active';

  useEffect(() => {
    if (visible) {
      setStep(initialStep);
      setStation(activeTicket?.stationName ?? METRO_QUITO_STATIONS[0]);
    }
  }, [visible, initialStep]);

  const handleConfirmStation = () => {
    onGenerateQr(station);
    setStep('qr');
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              paddingBottom: Math.max(insets.bottom, 16) + 12,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={[styles.badgeCircle, { borderColor: colors.border }]}>
                <BrandBadge brandId="rew-metro" />
              </View>
              <View style={styles.headerTextWrap}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                  {step === 'select'
                    ? 'Elige tu estación de ingreso'
                    : 'Boleto QR · Metro de Quito'}
                </Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]} numberOfLines={1}>
                  {step === 'select'
                    ? 'Línea 1 · 1 Viaje ($0.45 → $0.00)'
                    : `Estación ${displayStation}`}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
            >
              <Feather name="x" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {step === 'select' ? (
            <FlatList
              data={METRO_QUITO_STATIONS}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              style={styles.stationList}
              ListHeaderComponent={
                <View style={styles.selectHeaderGap}>
                  <View
                    style={[
                      styles.infoBox,
                      { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                    ]}
                  >
                    <View style={styles.metroIconBox}>
                      <Feather name="navigation" size={16} color="#E11D48" />
                    </View>
                    <View style={styles.infoTextWrap}>
                      <Text style={[styles.infoTitle, { color: colors.text }]}>
                        1 Viaje en Metro de Quito
                      </Text>
                      <Text style={[styles.infoDesc, { color: colors.textMuted }]}>
                        Canje de 80 PUNTOS · Paga $0.00 en torniquete
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Estación de ingreso (Línea 1)
                  </Text>
                </View>
              }
              renderItem={({ item: st, index: idx }) => {
                const selected = station === st;
                return (
                  <TouchableOpacity
                    onPress={() => setStation(st)}
                    style={[
                      styles.stationRow,
                      {
                        backgroundColor: selected
                          ? colors.emeraldSoftBg
                          : colors.surfaceAlt,
                        borderColor: selected ? colors.emerald : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.stationText,
                        {
                          color: selected ? colors.emeraldSoftText : colors.text,
                          fontWeight: selected ? '800' : '600',
                        },
                      ]}
                    >
                      {idx + 1}. {st}
                    </Text>
                    {selected && (
                      <Feather name="check-circle" size={16} color={colors.emerald} />
                    )}
                  </TouchableOpacity>
                );
              }}
              ListFooterComponent={
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleConfirmStation}
                  style={[
                    styles.primaryOrangeBtn,
                    { backgroundColor: colors.orange, marginTop: 8 },
                  ]}
                >
                  <MaterialCommunityIcons name="qrcode" size={17} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Generar Boleto QR</Text>
                </TouchableOpacity>
              }
            />
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.bodyGap}>
                {tickets.length > 1 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsRow}
                  >
                    {tickets.map((t, index) => {
                      const selected = t.id === activeTicket?.id;
                      const used = t.status === 'used';
                      return (
                        <TouchableOpacity
                          key={t.id}
                          onPress={() => onSelectTicket(t.id)}
                          style={[
                            styles.tabChip,
                            {
                              backgroundColor: selected
                                ? colors.emerald
                                : colors.surfaceMuted,
                              borderColor: selected ? colors.emerald : colors.border,
                              opacity: used && !selected ? 0.65 : 1,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.tabDot,
                              {
                                backgroundColor: selected
                                  ? '#FFFFFF'
                                  : used
                                    ? colors.textMuted
                                    : colors.emerald,
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.tabText,
                              { color: selected ? '#FFFFFF' : colors.textSecondary },
                            ]}
                          >
                            Boleto {index + 1} · {t.stationName ?? 'Quito'}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}

                <View
                  style={[
                    styles.qrCard,
                    { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.pillsRow}>
                    <View
                      style={[
                        styles.stationPill,
                        { backgroundColor: colors.emeraldSoftBg },
                      ]}
                    >
                      <Feather name="map-pin" size={12} color={colors.emerald} />
                      <Text style={[styles.stationPillText, { color: colors.emerald }]}>
                        Estación {displayStation}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor:
                            displayStatus === 'used'
                              ? colors.border
                              : colors.emeraldSoftBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          {
                            color:
                              displayStatus === 'used'
                                ? colors.textMuted
                                : colors.emerald,
                          },
                        ]}
                      >
                        {displayStatus === 'used' ? 'Usado' : 'Activo'}
                      </Text>
                    </View>
                  </View>

                  <QrCodeSvg
                    seed={`${activeTicket?.id ?? 'new'}:${internalCode}:${displayStation}`}
                    size={162}
                    dimmed={displayStatus === 'used'}
                  />

                  <Text style={[styles.qrCaption, { color: colors.textSecondary }]}>
                    {displayStatus === 'used'
                      ? 'Boleto validado en torniquete'
                      : 'Válido para 1 ingreso • Escanea en el lector del torniquete'}
                  </Text>
                </View>

                {displayStatus === 'active' && activeTicket && (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => onMarkUsed(activeTicket.id)}
                    style={[
                      styles.secondaryBtn,
                      { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                    ]}
                  >
                    <Feather name="check-circle" size={16} color={colors.textMuted} />
                    <Text style={[styles.secondaryBtnText, { color: colors.textSecondary }]}>
                      Marcar como usado
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={onClose}
                  style={[styles.primaryGreenBtn, { backgroundColor: colors.emerald }]}
                >
                  <Text style={styles.primaryBtnText}>Listo</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    maxHeight: '88%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  badgeCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyGap: {
    gap: 12,
  },
  selectHeaderGap: {
    gap: 12,
    marginBottom: 8,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  metroIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(225, 29, 72, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextWrap: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  infoDesc: {
    fontSize: 11.5,
    marginTop: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  stationList: {
    maxHeight: 400,
  },
  stationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
  },
  stationText: {
    fontSize: 13.5,
  },
  tabsRow: {
    gap: 8,
    paddingBottom: 4,
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  tabDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tabText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  qrCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  stationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stationPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  qrCaption: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryOrangeBtn: {
    minHeight: 48,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryGreenBtn: {
    minHeight: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  secondaryBtn: {
    minHeight: 44,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
