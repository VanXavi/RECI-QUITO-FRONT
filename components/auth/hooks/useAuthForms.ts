import { useState } from 'react';
import { loginWithApi, registerWithApi } from '../../../services/auth';
import type { UserProfile } from '../../../src/types/reciquito';

export function useLoginForm(onLoginSuccess: (profile: UserProfile) => void) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleShowPass = () => setShowPass((v) => !v);

  const handleSubmit = async () => {
    if (loading) return;
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const profile = await loginWithApi(cleanEmail, password);
      onLoginSuccess(profile);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'No se pudo iniciar sesión.',
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPass,
    toggleShowPass,
    loading,
    errorMessage,
    handleSubmit,
  };
}

export function useSignUpForm(onSignUpSuccess: (profile: UserProfile) => void) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (loading) return;
    const cleanFull = fullName.trim();
    const cleanEmail = email.trim();

    if (!cleanFull || !cleanEmail || !password || !passwordConfirmation) {
      setErrorMessage('Completa todos los campos para crear tu cuenta.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== passwordConfirmation) {
      setErrorMessage('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const profile = await registerWithApi({
        fullName: cleanFull,
        email: cleanEmail,
        password,
        passwordConfirmation,
      });
      onSignUpSuccess(profile);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'No se pudo crear la cuenta.',
      );
    } finally {
      setLoading(false);
    }
  };

  return {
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
  };
}
