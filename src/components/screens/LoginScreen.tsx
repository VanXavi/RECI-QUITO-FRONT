import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Eye, EyeOff, Mail, Lock, CheckCircle2 } from 'lucide-react';
import { ReciQuitoLogo } from '../ReciQuitoLogo';

interface LoginScreenProps {
  isDark: boolean;
  onBack: () => void;
  onGoSignUp: () => void;
  onLoginSuccess: (email: string) => void;
}

export function LoginScreen({
  isDark,
  onBack,
  onGoSignUp,
  onLoginSuccess,
}: LoginScreenProps) {
  const [email, setEmail] = useState('ivan.sevilla@yavirac.edu.ec');
  const [password, setPassword] = useState('QuitoVerde2026');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Ingresa un correo electrónico válido.');
      return;
    }
    if (password.trim().length < 4) {
      setErrorMsg('Ingresa tu contraseña (mínimo 4 caracteres).');
      return;
    }
    setErrorMsg('');
    onLoginSuccess(email.trim());
  };

  const handleSendRecovery = () => {
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Escribe tu correo arriba para enviar la recuperación.');
      return;
    }
    setErrorMsg('');
    setRecoverySent(true);
  };

  return (
    <motion.div
      key="login"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="relative flex-1 flex flex-col bg-[#F4F7F5] dark:bg-[#0C0E0D] overflow-hidden transition-colors duration-200"
    >
      {/* Light / Dark Header */}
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
          transition={{ delay: 0.08, duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2 px-1"
        >
          <h1 className="font-display text-[26px] font-extrabold text-[#0F172A] dark:text-white tracking-tight">
            ¡Hola de nuevo!
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-600 dark:text-zinc-400">
            Ingresa para registrar tus entregas y sumar PUNTOS.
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
          {/* Email Field */}
          <div>
            <label
              htmlFor="login-email"
              className="block text-[13px] font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-email"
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
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="login-password"
              className="block text-[13px] font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
            >
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Tu contraseña"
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
          </div>

          {/* Forgot password link */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setForgotOpen((prev) => !prev);
                setRecoverySent(false);
              }}
              className="text-[13px] font-semibold text-[#16A34A] dark:text-[#22C55E] hover:underline py-1 cursor-pointer transition-colors"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          {/* Inline Password Recovery Drawer */}
          <AnimatePresence>
            {forgotOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="rounded-2xl bg-[#F4F7F5] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#222825] p-3.5 text-[12.5px] text-slate-600 dark:text-zinc-300"
              >
                {recoverySent ? (
                  <div className="flex items-start gap-2 text-emerald-700 dark:text-emerald-300 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#22C55E] shrink-0 mt-0.5" />
                    <span>
                      Enviamos un enlace de recuperación a <strong>{email}</strong>.
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="leading-relaxed">
                      Te enviaremos un código temporal al correo ingresado para restablecer tu acceso.
                    </p>
                    <button
                      type="button"
                      onClick={handleSendRecovery}
                      className="text-[12.5px] font-semibold text-[#16A34A] dark:text-[#22C55E] hover:underline cursor-pointer"
                    >
                      Enviar enlace ahora
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Inline validation error */}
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
            className="w-full min-h-[50px] mt-2 rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-[15px] cursor-pointer transition-colors"
          >
            Entrar a RECI-QUITO
          </motion.button>
        </form>

        {/* Bottom Switch to Sign Up */}
        <div className="pt-6 text-center">
          <button
            type="button"
            onClick={onGoSignUp}
            className="min-h-[44px] px-3 text-[13.5px] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
          >
            ¿No tienes cuenta?{' '}
            <span className="font-bold text-[#F97316]">Regístrate</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
