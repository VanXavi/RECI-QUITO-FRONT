import { motion } from 'motion/react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ReciQuitoLogo } from '../ReciQuitoLogo';

interface WelcomeScreenProps {
  isDark: boolean;
  onGoLogin: () => void;
  onGoSignUp: () => void;
}

export function WelcomeScreen({ isDark, onGoLogin, onGoSignUp }: WelcomeScreenProps) {
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex-1 flex flex-col justify-between bg-white dark:bg-[#0C0E0D] px-6 pt-8 pb-9 overflow-hidden transition-colors duration-200"
    >
      {/* Center hero: Logo + Copy */}
      <div className="relative z-10 flex flex-col items-center text-center my-auto py-4">
        <motion.div
          initial={{ scale: 0.82, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 240,
            damping: 20,
            delay: 0.06,
          }}
          className="mb-6"
        >
          <ReciQuitoLogo size="lg" isDark={isDark} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[25px] leading-[1.18] font-extrabold text-[#0F172A] dark:text-white tracking-tight text-balance max-w-[300px]"
        >
          ¡Transforma tus residuos en recompensas!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="mt-3.5 text-[14.5px] leading-[1.55] text-slate-600 dark:text-zinc-300 max-w-[295px]"
        >
          Protege a Quito de inundaciones y acumula{' '}
          <span className="text-[#16A34A] dark:text-[#22C55E] font-bold">PUNTOS</span>{' '}
          por reciclar.
        </motion.p>

        {/* Minimalist matte capsule for impact metrics */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.32, duration: 0.4 }}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#F4F7F5] dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] px-3.5 py-1.5 text-[11.5px] text-slate-600 dark:text-zinc-300 tabular-nums"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#22C55E] shrink-0" />
          <span>48 puntos activos</span>
          <span aria-hidden="true">·</span>
          <span>14.2 ton desviadas de quebradas</span>
        </motion.div>
      </div>

      {/* Bottom Action Buttons (Thumb Zone) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28, duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col gap-3"
      >
        <motion.button
          type="button"
          onClick={onGoLogin}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.965 }}
          transition={{ type: 'spring', stiffness: 450, damping: 28 }}
          className="w-full min-h-[50px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0C0E0D]"
        >
          <span>Iniciar Sesión</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>

        <motion.button
          type="button"
          onClick={onGoSignUp}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.965 }}
          transition={{ type: 'spring', stiffness: 450, damping: 28 }}
          className="w-full min-h-[50px] rounded-2xl border border-[#16A34A] dark:border-[#262D2A] bg-white dark:bg-[#151917] hover:bg-[#F4F7F5] dark:hover:bg-[#1B201D] text-[#16A34A] dark:text-[#F8FAFC] font-display font-bold text-[15px] flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0C0E0D]"
        >
          Crear Cuenta
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
