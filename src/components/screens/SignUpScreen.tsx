import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, User, Mail, Lock, Eye, EyeOff, Check } from 'lucide-react';
import { ReciQuitoLogo } from '../ReciQuitoLogo';

interface SignUpScreenProps {
  isDark: boolean;
  onBack: () => void;
  onGoLogin: () => void;
  onSignUpSuccess: (payload: { name: string; fullName: string; email: string }) => void;
}

export function SignUpScreen({
  isDark,
  onBack,
  onGoLogin,
  onSignUpSuccess,
}: SignUpScreenProps) {
  const [fullName, setFullName] = useState('Iván Sevilla');
  const [email, setEmail] = useState('ivan.sevilla@yavirac.edu.ec');
  const [password, setPassword] = useState('QuitoVerde2026');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setErrorMsg('Ingresa tu nombre completo.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Ingresa un correo electrónico válido.');
      return;
    }
    if (password.trim().length < 4) {
      setErrorMsg('Crea una contraseña de al menos 4 caracteres.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('Acepta las condiciones de reciclaje para continuar.');
      return;
    }
    setErrorMsg('');
    const firstName = fullName.trim().split(/\s+/)[0] || 'Iván';
    onSignUpSuccess({
      name: firstName,
      fullName: fullName.trim(),
      email: email.trim(),
    });
  };

  return (
    <motion.div
      key="signup"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="relative flex-1 flex flex-col bg-[#F4F7F5] dark:bg-[#0C0E0D] overflow-hidden transition-colors duration-200"
    >
      {/* Header */}
      <div className="relative z-10 px-5 pt-2 pb-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver a bienvenida"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <ReciQuitoLogo size="sm" isDark={isDark} />
          <div className="w-[44px]" aria-hidden="true" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06, duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2 px-1"
        >
          <h1 className="font-display text-[25px] font-extrabold text-[#0F172A] dark:text-white tracking-tight">
            Únete a RECI-QUITO
          </h1>
          <p className="mt-0.5 text-[13.5px] text-slate-600 dark:text-zinc-400">
            Crea tu cuenta y empieza a sumar PUNTOS.
          </p>
        </motion.div>
      </div>

      {/* Pure White Slide-Up Card */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="relative z-20 flex-1 bg-white dark:bg-[#141816] text-slate-900 dark:text-white rounded-t-3xl border-t border-[#E2E8F0] dark:border-[#222825] px-6 pt-7 pb-8 shadow-[0_-10px_30px_rgba(15,23,42,0.06)] dark:shadow-none flex flex-col justify-between overflow-y-auto phone-scroll"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <label
              htmlFor="signup-name"
              className="block text-[13px] font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Nombre completo
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Ej. Iván Sevilla"
                className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#252C29] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
              />
            </div>
          </motion.div>

          {/* Email */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
          >
            <label
              htmlFor="signup-email"
              className="block text-[13px] font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="nombre@quito.ec"
                className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#252C29] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
              />
            </div>
          </motion.div>

          {/* Password */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
          >
            <label
              htmlFor="signup-password"
              className="block text-[13px] font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Mínimo 4 caracteres"
                className="w-full h-12 pl-10 pr-12 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#252C29] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>

          {/* Acceptance Checkbox */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="pt-1"
          >
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <button
                type="button"
                role="checkbox"
                aria-checked={acceptedTerms}
                onClick={() => {
                  setAcceptedTerms((prev) => !prev);
                  if (errorMsg) setErrorMsg('');
                }}
                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  acceptedTerms
                    ? 'bg-[#16A34A] dark:bg-[#22C55E] border-[#16A34A] dark:border-[#22C55E] text-white'
                    : 'bg-[#F8FAFC] dark:bg-[#0F1211] border-[#CBD5E1] dark:border-[#252C29] text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5" strokeWidth={3} />
              </button>
              <span className="text-[12.5px] leading-[1.45] text-slate-600 dark:text-zinc-400">
                Acepto los términos de{' '}
                <strong className="text-slate-800 dark:text-zinc-200 font-semibold">
                  RECI-QUITO
                </strong>{' '}
                y el compromiso de entregar residuos limpios y secos.
              </span>
            </label>
          </motion.div>

          {errorMsg && (
            <p role="alert" className="text-[12.5px] font-medium text-red-600 dark:text-red-400">
              {errorMsg}
            </p>
          )}

          {/* Primary Orange CTA */}
          <motion.button
            type="submit"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className="w-full min-h-[50px] mt-1 rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-[15px] cursor-pointer transition-colors"
          >
            Registrarme y empezar
          </motion.button>
        </form>

        <div className="pt-5 text-center">
          <button
            type="button"
            onClick={onGoLogin}
            className="min-h-[44px] px-3 text-[13.5px] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            ¿Ya tienes cuenta?{' '}
            <span className="font-bold text-[#16A34A] dark:text-[#22C55E]">Inicia sesión</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
