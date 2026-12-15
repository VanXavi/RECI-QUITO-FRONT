import { useState } from 'react';

export function useLoginForm(onLoginSuccess: (email: string) => void) {
  const [email, setEmail] = useState('ivan.sevilla@yavirac.edu.ec');
  const [password, setPassword] = useState('QuitoRecicla2026');
  const [showPass, setShowPass] = useState(false);

  const toggleShowPass = () => setShowPass((v) => !v);

  const handleSubmit = () => {
    const cleanEmail = email.trim() || 'ivan.sevilla@yavirac.edu.ec';
    onLoginSuccess(cleanEmail);
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPass,
    toggleShowPass,
    handleSubmit,
  };
}

export function useSignUpForm(
  onSignUpSuccess: (payload: { name: string; fullName: string; email: string }) => void,
) {
  const [fullName, setFullName] = useState('Iván Sevilla');
  const [email, setEmail] = useState('ivan.sevilla@yavirac.edu.ec');
  const [password, setPassword] = useState('QuitoVerde2026');

  const handleSubmit = () => {
    const cleanFull = fullName.trim() || 'Iván Sevilla';
    const first = cleanFull.split(/\s+/)[0] || 'Iván';
    onSignUpSuccess({
      name: first,
      fullName: cleanFull,
      email: email.trim() || 'ivan.sevilla@yavirac.edu.ec',
    });
  };

  return {
    fullName,
    setFullName,
    email,
    setEmail,
    password,
    setPassword,
    handleSubmit,
  };
}
