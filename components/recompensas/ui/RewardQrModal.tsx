import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { QUITO_REWARDS, type RedeemedRewardRecord } from '../../../src/types/reciquito';
import type { AppThemeColors } from '../../../services/theme';
import { BrandBadge, TeleferiqoIllustration } from '../../home/ui';
import { BottomSheetModal } from '../../ui';
import { QrCodeSvg } from './QrCodeSvg';

interface RewardQrModalProps {
  colors: AppThemeColors;
  claims: RedeemedRewardRecord[];
  activeClaimId: string | null;
  onSelectClaim: (claimId: string) => void;
  onClose: () => void;
  onMarkUsed: (claimId: string) => void;
}

export function RewardQrModal({
  colors,
  claims,
  activeClaimId,
  onSelectClaim,
  onClose,
  onMarkUsed,
}: RewardQrModalProps) {
  const claim =
    activeClaimId !== null
      ? claims.find((c) => c.id === activeClaimId) ?? claims[claims.length - 1] ?? null
      : null;
  const matchedReward = claim
    ? QUITO_REWARDS.find((r) => r.id === claim.rewardId) ?? null
    : null;
  const isUsed = claim?.status === 'used';
  const showQr = claim
    ? /metro|telef[eé]ri[q]?o|multicines/i.test(`${claim.partner} ${claim.title}`)
    : false;
  const [copied, setCopied] = useState(false);

  const handleCopyCoupon = async (code: string) => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    try {
      await Share.share({ message: code });
    } catch {
      // Ignorado si el usuario cancela el sheet
    }
  };

  return (
    <BottomSheetModal visible={Boolean(claim)} onClose={onClose} colors={colors}>
      {claim && (
        <>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={[styles.badgeCircle, { borderColor: colors.border }]}>
                <BrandBadge brandId={claim.rewardId} />
              </View>
              <View style={styles.headerTextWrap}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                  {claim.title}
                </Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]} numberOfLines={1}>
                  {claim.partner} · {claim.cost} puntos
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

          <ScrollView showsVerticalScrollIndicator={false}>
            {claims.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabsRow}
              >
                {claims.map((c, index) => {
                  const selected = c.id === claim.id;
                  const used = c.status === 'used';
                  return (
                    <TouchableOpacity
                      key={c.id}
                      onPress={() => onSelectClaim(c.id)}
                      style={[
                        styles.tabChip,
                        {
                          backgroundColor: selected ? colors.emerald : colors.surfaceMuted,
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
                        Cupón {index + 1}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {matchedReward && (
              <View style={[styles.visualCard, { borderColor: colors.border }]}>
                {matchedReward.isVectorArt ? (
                  <TeleferiqoIllustration />
                ) : matchedReward.imageSource ? (
                  <Image
                    source={matchedReward.imageSource}
                    style={styles.visualImg}
                    resizeMode={matchedReward.imageFit === 'contain' ? 'contain' : 'cover'}
                  />
                ) : null}
              </View>
            )}

            <View
              style={[
                styles.qrCard,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.statusPill,
                  { backgroundColor: isUsed ? colors.border : colors.emeraldSoftBg },
                ]}
              >
                <Text
                  style={[
                    styles.statusPillText,
                    { color: isUsed ? colors.textMuted : colors.emerald },
                  ]}
                >
                  {isUsed ? 'Usado' : 'Activo'}
                </Text>
              </View>

              {showQr && (
                <QrCodeSvg
                  seed={`${claim.id}:${claim.code}:${claim.rewardId}:${claim.timestamp}`}
                  size={162}
                  dimmed={isUsed}
                />
              )}

              <Text style={[styles.qrCaption, { color: colors.textSecondary }]}>
                {isUsed
                  ? showQr
                    ? 'Este cupón QR ya fue marcado como usado'
                    : 'Este cupón ya fue marcado como usado'
                  : showQr
                    ? 'Válido para 1 canje • Presenta este código QR en caja'
                    : 'Válido para 1 canje • Presenta este código en caja'}
              </Text>

              {claim.couponCode && (
                <View
                  style={[
                    styles.couponCodeBox,
                    { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.couponCodeLabel, { color: colors.textMuted }]}>
                    CÓDIGO DE CUPÓN
                  </Text>
                  <Text style={[styles.couponCodeValue, { color: colors.text }]}>
                    {claim.couponCode}
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleCopyCoupon(claim.couponCode!)}
                    style={[styles.copyCodeBtn, { backgroundColor: colors.emerald }]}
                  >
                    <Feather name={copied ? 'check' : 'copy'} size={14} color="#FFFFFF" />
                    <Text style={styles.copyCodeBtnText}>
                      {copied ? 'Código listo' : 'Copiar código'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View style={styles.actionsGap}>
              {!isUsed && (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => onMarkUsed(claim.id)}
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
        </>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 15.5,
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
  tabsRow: {
    gap: 8,
    paddingBottom: 10,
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
  visualCard: {
    height: 112,
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    padding: 8,
    marginBottom: 12,
  },
  visualImg: {
    width: '100%',
    height: '100%',
  },
  qrCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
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
  couponCodeBox: {
    marginTop: 14,
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 6,
  },
  couponCodeLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  couponCodeValue: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 3,
  },
  copyCodeBtn: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  copyCodeBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  actionsGap: {
    marginTop: 14,
    gap: 8,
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
});
