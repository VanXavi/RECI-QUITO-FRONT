import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { AppThemeColors } from '../../services/theme';

interface ToastBannerProps {
  message: string | null;
  topInset: number;
  isDark: boolean;
  colors: AppThemeColors;
}

export function ToastBanner({ message, topInset, isDark, colors }: ToastBannerProps) {
  if (!message) return null;

  return (
    <View
      style={[
        styles.toast,
        {
          top: Math.max(topInset, 12) + 8,
          backgroundColor: isDark ? '#141816' : '#0F172A',
          borderColor: colors.emerald,
        },
      ]}
    >
      <Feather name="check-circle" size={16} color="#22C55E" />
      <Text style={styles.toastText} numberOfLines={2}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 60,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 6,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
});
