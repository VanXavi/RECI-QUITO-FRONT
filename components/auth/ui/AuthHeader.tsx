import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { AppThemeColors } from '../../../services/theme';

interface AuthHeaderProps {
  colors: AppThemeColors;
  title: string;
  subtitle: string;
  titleSize?: number;
  onBack: () => void;
}

export function AuthHeader({
  colors,
  title,
  subtitle,
  titleSize = 26,
  onBack,
}: AuthHeaderProps) {
  return (
    <View style={styles.topSection}>
      <TouchableOpacity
        onPress={onBack}
        style={[
          styles.backBtn,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Feather name="arrow-left" size={18} color={colors.text} />
      </TouchableOpacity>

      <Text style={[styles.title, { color: colors.text, fontSize: titleSize }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topSection: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 22,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13.5,
    marginTop: 4,
  },
});
