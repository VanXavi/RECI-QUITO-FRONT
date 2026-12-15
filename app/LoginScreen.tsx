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
import { Feather } from '@expo/vector-icons';
import { useLoginForm } from '../components/auth/hooks';
import { AuthHeader } from '../components/auth/ui';
import type { AppThemeColors } from '../services/theme';
import type { UserProfile } from '../src/types/reciquito';

interface LoginScreenProps {
  colors: AppThemeColors;
  onBack: () => void;
  onGoSignUp: () => void;
  onLoginSuccess: (profile: UserProfile) => void;
  onDemoLogin?: () => void;
}

export function LoginScreen({
  colors,
  onBack,
  onGoSignUp,
  onLoginSuccess,
  onDemoLogin,
}: LoginScreenProps) {
  const {
    email,
    setEmail,
    password,
    setPassword,
    showPass,
    toggleShowPass,
    loading,
    errorMessage,
    handleSubmit,
  } = useLoginForm(onLoginSuccess);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surfaceMuted }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <AuthHeader
          colors={colors}
          title="¡Hola de nuevo!"
          subtitle="Ingresa para registrar tus entregas y sumar PUNTOS."
          titleSize={26}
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
                onPress={toggleShowPass}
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
              { backgroundColor: colors.emerald, opacity: loading ? 0.65 : 1 },
            ]}
          >
            <Text style={styles.submitBtnText}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </Text>
          </TouchableOpacity>

          {onDemoLogin && (
            <TouchableOpacity
              activeOpacity={0.86}
              onPress={onDemoLogin}
              style={[
                styles.submitBtn,
                {
                  marginTop: 10,
                  backgroundColor: colors.surfaceAlt,
                  borderWidth: 1,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.submitBtnText, { color: colors.text }]}>
                Entrar sin conexión (Modo Demo)
              </Text>
            </TouchableOpacity>
          )}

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
