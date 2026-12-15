import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import type { AppThemeColors } from '../theme/colors';

interface LoginScreenProps {
  colors: AppThemeColors;
  onBack: () => void;
  onGoSignUp: () => void;
  onLoginSuccess: (email: string) => void;
}

export function LoginScreen({
  colors,
  onBack,
  onGoSignUp,
  onLoginSuccess,
}: LoginScreenProps) {
  const [email, setEmail] = useState('ivan.sevilla@yavirac.edu.ec');
  const [password, setPassword] = useState('QuitoRecicla2026');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = () => {
    const cleanEmail = email.trim() || 'ivan.sevilla@yavirac.edu.ec';
    onLoginSuccess(cleanEmail);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceMuted }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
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

          <Text style={[styles.title, { color: colors.text }]}>¡Hola de nuevo!</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Ingresa para registrar tus entregas y sumar PUNTOS.
          </Text>
        </View>

        <ScrollView
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          contentContainerStyle={styles.cardContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Correo electrónico
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="tu.nombre@quito.ec"
              placeholderTextColor={colors.textMuted}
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

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Contraseña</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  styles.passwordInput,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
              <TouchableOpacity
                onPress={() => setShowPass((v) => !v)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.eyeBtn}
              >
                <Feather
                  name={showPass ? 'eye-off' : 'eye'}
                  size={17}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={handleSubmit}
            style={[styles.submitBtn, { backgroundColor: colors.emerald }]}
          >
            <Text style={styles.submitBtnText}>Ingresar</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onGoSignUp} style={styles.switchLink}>
            <Text style={[styles.switchText, { color: colors.textMuted }]}>
              ¿No tienes cuenta?{' '}
              <Text style={{ color: colors.orange, fontWeight: '800' }}>Regístrate</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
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
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13.5,
    marginTop: 4,
  },
  card: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
  },
  cardContent: {
    padding: 24,
    gap: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  passwordWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    paddingRight: 44,
  },
  eyeBtn: {
    position: 'absolute',
    right: 14,
  },
  submitBtn: {
    minHeight: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  switchLink: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  switchText: {
    fontSize: 13,
  },
});
