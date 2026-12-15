import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import type { AppThemeColors } from '../services/theme';

interface WelcomeScreenProps {
  colors: AppThemeColors;
  onGoLogin: () => void;
  onGoSignUp: () => void;
}

export function WelcomeScreen({ colors, onGoLogin, onGoSignUp }: WelcomeScreenProps) {
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={styles.container}>
        <View style={styles.hero}>
          <View style={styles.logoCard}>
            <Image
              source={require('../assets/images/logo_reciquito.png')}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </View>

          <Text style={[styles.headline, { color: colors.text }]}>
            ¡Transforma tus residuos en recompensas!
          </Text>

          <Text style={[styles.subcopy, { color: colors.textSecondary }]}>
            Protege a Quito de inundaciones y acumula{' '}
            <Text style={{ color: colors.emerald, fontWeight: '800' }}>PUNTOS</Text> por
            reciclar.
          </Text>

          <View
            style={[
              styles.metricPill,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
            ]}
          >
            <Feather name="shield" size={14} color={colors.emerald} />
            <Text style={[styles.metricText, { color: colors.textSecondary }]}>
              48 puntos activos · 14.2 ton desviadas de quebradas
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            activeOpacity={0.86}
            onPress={onGoLogin}
            style={[styles.primaryBtn, { backgroundColor: colors.orange }]}
          >
            <Text style={styles.primaryBtnText}>Iniciar Sesión</Text>
            <Feather name="arrow-right" size={17} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={onGoSignUp}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.surface, borderColor: colors.emerald },
            ]}
          >
            <Text style={[styles.secondaryBtnText, { color: colors.emerald }]}>
              Crear Cuenta
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCard: {
    width: 112,
    height: 112,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    padding: 12,
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  headline: {
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '800',
    textAlign: 'center',
    maxWidth: 300,
  },
  subcopy: {
    marginTop: 14,
    fontSize: 14.5,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 295,
  },
  metricPill: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  metricText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  actions: {
    gap: 12,
  },
  primaryBtn: {
    minHeight: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryBtn: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
  },
});
