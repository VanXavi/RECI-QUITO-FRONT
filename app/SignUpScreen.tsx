import React from 'react';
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
import { useSignUpForm } from '../components/auth/hooks';
import { AuthHeader } from '../components/auth/ui';
import type { AppThemeColors } from '../services/theme';

interface SignUpScreenProps {
  colors: AppThemeColors;
  onBack: () => void;
  onGoLogin: () => void;
  onSignUpSuccess: (payload: { name: string; fullName: string; email: string }) => void;
}

export function SignUpScreen({
  colors,
  onBack,
  onGoLogin,
  onSignUpSuccess,
}: SignUpScreenProps) {
  const {
    fullName,
    setFullName,
    email,
    setEmail,
    password,
    setPassword,
    handleSubmit,
  } = useSignUpForm(onSignUpSuccess);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceMuted }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <AuthHeader
          colors={colors}
          title="Únete a RECI-QUITO"
          subtitle="Crea tu cuenta y empieza a sumar PUNTOS."
          titleSize={25}
          onBack={onBack}
        />

        <ScrollView
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          contentContainerStyle={styles.cardContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Nombre completo</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Ej. Iván Sevilla"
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
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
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

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={handleSubmit}
            style={[styles.submitBtn, { backgroundColor: colors.orange }]}
          >
            <Text style={styles.submitBtnText}>Crear Cuenta</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onGoLogin} style={styles.switchLink}>
            <Text style={[styles.switchText, { color: colors.textMuted }]}>
              ¿Ya tienes cuenta?{' '}
              <Text style={{ color: colors.emerald, fontWeight: '800' }}>Inicia sesión</Text>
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
