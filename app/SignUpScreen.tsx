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
import type { UserProfile } from '../src/types/reciquito';

interface SignUpScreenProps {
  colors: AppThemeColors;
  onBack: () => void;
  onGoLogin: () => void;
  onSignUpSuccess: (profile: UserProfile) => void;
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
    passwordConfirmation,
    setPasswordConfirmation,
    loading,
    errorMessage,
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

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Confirmar contraseña
            </Text>
            <TextInput
              value={passwordConfirmation}
              onChangeText={setPasswordConfirmation}
              secureTextEntry
              placeholder="Repite tu contraseña"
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

          {errorMessage && (
            <Text style={{ color: '#EF4444', fontSize: 13, fontWeight: '600', marginBottom: 10 }}>
              {errorMessage}
            </Text>
          )}

          <TouchableOpacity
            activeOpacity={0.86}
            disabled={loading}
            onPress={handleSubmit}
            style={[
              styles.submitBtn,
              { backgroundColor: colors.orange, opacity: loading ? 0.65 : 1 },
            ]}
          >
            <Text style={styles.submitBtnText}>
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </Text>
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
