import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { PhoneFrame } from './components/PhoneFrame';
import { WelcomeScreen } from './components/screens/WelcomeScreen';
import { LoginScreen } from './components/screens/LoginScreen';
import { SignUpScreen } from './components/screens/SignUpScreen';
import { DashboardScreen } from './components/screens/DashboardScreen';
import {
  DEFAULT_USER,
  INITIAL_DELIVERIES,
  type DashboardTab,
  type DeliveryRecord,
  type QrTicketBreakdownItem,
  type QuitoSector,
  type RedeemedRewardRecord,
  type RewardItem,
  type ScreenId,
  type UserProfile,
} from './types/reciquito';

function generateAlphanumericCoupon(rewardId: string): string {
  const brandPrefixes: Record<string, string> = {
    'rew-metro': 'MTQ',
    'rew-kfc': 'KF',
    'rew-mcdonalds': 'MC',
    'rew-kobe': 'KB',
    'rew-multicines': 'ML',
    'rew-teleferiqo': 'TL',
    'rew-gelatomix': 'GM',
  };
  const prefix = brandPrefixes[rewardId] ?? 'RQ';
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = '0123456789';

  const pool: string[] = [];
  for (let i = 0; i < 6; i++) {
    pool.push(letters[Math.floor(Math.random() * letters.length)]);
  }
  for (let i = 0; i < 2; i++) {
    pool.push(digits[Math.floor(Math.random() * digits.length)]);
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return `${prefix}${pool.join('')}`;
}

const SCREEN_LABELS: { id: ScreenId; label: string }[] = [
  { id: 'welcome', label: '1. Bienvenida' },
  { id: 'login', label: '2. Iniciar Sesión' },
  { id: 'signup', label: '3. Registrarse' },
  { id: 'dashboard', label: '4. Inicio' },
];

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('home');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>(INITIAL_DELIVERIES);
  const [redeemedHistory, setRedeemedHistory] = useState<RedeemedRewardRecord[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const handleLoginSuccess = (email: string) => {
    const inferredName = email.split('@')[0]?.split('.')[0];
    const formattedName = inferredName
      ? inferredName.charAt(0).toUpperCase() + inferredName.slice(1)
      : DEFAULT_USER.name;
    const cleanFirst = formattedName.toLowerCase() === 'ivan' ? 'Iván' : formattedName;

    setUser((prev) => ({
      ...prev,
      email,
      name: cleanFirst,
      fullName:
        cleanFirst === 'Iván' ? 'Iván Sevilla' : `${cleanFirst} Quito`,
    }));
    setScreen('dashboard');
  };

  const handleSignUpSuccess = (payload: {
    name: string;
    fullName: string;
    email: string;
  }) => {
    setUser((prev) => ({
      ...prev,
      name: payload.name,
      fullName: payload.fullName,
      email: payload.email,
    }));
    setScreen('dashboard');
  };

  const handleLogDelivery = (delivery: {
    material: string;
    amountLabel: string;
    stationName: string;
    sector: QuitoSector;
    points: number;
    kg: number;
    items?: QrTicketBreakdownItem[];
  }) => {
    const newRecord: DeliveryRecord = {
      id: `del-${Date.now()}`,
      material: delivery.material,
      amountLabel: delivery.amountLabel,
      stationName: delivery.stationName,
      sector: delivery.sector,
      points: delivery.points,
      dateLabel: 'Ahora',
    };

    let addPet = 0;
    let addAluminum = 0;
    let addCardboard = 0;

    if (delivery.items && delivery.items.length > 0) {
      for (const item of delivery.items) {
        const name = item.material.toLowerCase();
        if (name.includes('pet')) addPet += item.kg;
        else if (name.includes('lata') || name.includes('aluminio')) addAluminum += item.kg;
        else addCardboard += item.kg;
      }
    } else {
      addPet = Number((delivery.kg * 0.63).toFixed(1));
      addAluminum = Number((delivery.kg * 0.21).toFixed(1));
      addCardboard = Number((delivery.kg - addPet - addAluminum).toFixed(1));
    }

    setDeliveries((prev) => [newRecord, ...prev]);
    setUser((prev) => {
      const nextPoints = prev.ecoPoints + delivery.points;
      const nextLevel = Math.max(prev.level, Math.floor(nextPoints / 1000) + 1);
      const nextPet = Number((prev.petKg + addPet).toFixed(1));
      const nextAluminum = Number((prev.aluminumKg + addAluminum).toFixed(1));
      const nextCardboard = Number((prev.cardboardKg + addCardboard).toFixed(1));
      return {
        ...prev,
        ecoPoints: nextPoints,
        level: nextLevel,
        petKg: nextPet,
        aluminumKg: nextAluminum,
        cardboardKg: nextCardboard,
        recycledKg: Number((nextPet + nextAluminum + nextCardboard).toFixed(1)),
        drainsProtected: prev.drainsProtected + 1,
      };
    });
  };

  const handleRedeemReward = (
    reward: RewardItem,
    stationName?: string,
  ): RedeemedRewardRecord | null => {
    if (user.ecoPoints < reward.cost) {
      return null;
    }
    const internalCode = generateAlphanumericCoupon(reward.id);
    const now = Date.now();
    const newClaim: RedeemedRewardRecord = {
      id: `clm-${now}-${Math.floor(Math.random() * 1000)}`,
      rewardId: reward.id,
      userId: user.email,
      title: stationName ? `${reward.title} · ${stationName}` : reward.title,
      partner: reward.partner,
      code: internalCode,
      cost: reward.cost,
      status: 'active',
      timestamp: now,
      stationName,
    };
    setUser((prev) => ({
      ...prev,
      ecoPoints: prev.ecoPoints - reward.cost,
    }));
    setRedeemedHistory((prev) => [newClaim, ...prev]);
    return newClaim;
  };

  const handleMarkClaimUsed = (claimId: string) => {
    setRedeemedHistory((prev) =>
      prev.map((item) => (item.id === claimId ? { ...item, status: 'used' } : item)),
    );
  };

  const handleUpdateProfile = (payload: { fullName: string; email: string }) => {
    const firstName = payload.fullName.split(/\s+/)[0] || user.name;
    setUser((prev) => ({
      ...prev,
      name: firstName,
      fullName: payload.fullName,
      email: payload.email,
    }));
  };

  return (
    <main className="relative min-h-screen w-full bg-[#F4F7F5] dark:bg-[#080A09] text-[#0F172A] dark:text-white flex flex-col items-center justify-center px-4 py-6 overflow-x-hidden transition-colors duration-200">
      {/* Subtle light-mode stage backdrop (solid matte in Dark Mode) */}
      {!isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(34, 197, 94, 0.08) 0%, rgba(244, 247, 245, 0.5) 50%, #EEF3F0 85%)',
          }}
        />
      )}

      <div className="relative z-10 flex flex-col items-center gap-5 w-full max-w-4xl">
        {/* Centered Realistic Smartphone Frame */}
        <PhoneFrame
          isDark={isDark}
          overlayStatusBar={screen === 'dashboard' && dashboardTab === 'home'}
        >
          <AnimatePresence mode="wait">
            {screen === 'welcome' && (
              <WelcomeScreen
                key="welcome"
                isDark={isDark}
                onGoLogin={() => setScreen('login')}
                onGoSignUp={() => setScreen('signup')}
              />
            )}
            {screen === 'login' && (
              <LoginScreen
                key="login"
                isDark={isDark}
                onBack={() => setScreen('welcome')}
                onGoSignUp={() => setScreen('signup')}
                onLoginSuccess={handleLoginSuccess}
              />
            )}
            {screen === 'signup' && (
              <SignUpScreen
                key="signup"
                isDark={isDark}
                onBack={() => setScreen('welcome')}
                onGoLogin={() => setScreen('login')}
                onSignUpSuccess={handleSignUpSuccess}
              />
            )}
            {screen === 'dashboard' && (
              <DashboardScreen
                key="dashboard"
                isDark={isDark}
                onToggleTheme={() => setIsDark((prev) => !prev)}
                activeTab={dashboardTab}
                onTabChange={setDashboardTab}
                user={user}
                deliveries={deliveries}
                redeemedHistory={redeemedHistory}
                onLogDelivery={handleLogDelivery}
                onRedeemReward={handleRedeemReward}
                onMarkClaimUsed={handleMarkClaimUsed}
                onUpdateProfile={handleUpdateProfile}
                onLogout={() => {
                  setDashboardTab('home');
                  setScreen('welcome');
                }}
              />
            )}
          </AnimatePresence>
        </PhoneFrame>

        {/* Discreet Interactive Prototype Screen Switcher */}
        <nav
          aria-label="Selector rápido de pantallas del prototipo"
          className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-white/95 dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] shadow-sm dark:shadow-none"
        >
          {SCREEN_LABELS.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#16A34A] dark:bg-[#22C55E] text-white dark:text-[#052E16] font-bold'
                    : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </main>
  );
}
