import React, { useState } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { getThemeColors } from './src/theme/colors';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { SignUpScreen } from './src/screens/SignUpScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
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
} from './src/types/reciquito';

function generateInternalCode(rewardId: string): string {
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
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let suffix = '';
  for (let i = 0; i < 8; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}${suffix}`;
}

export default function App() {
  const systemScheme = useColorScheme();
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('home');
  const [isDark, setIsDark] = useState<boolean>(systemScheme === 'dark');
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>(INITIAL_DELIVERIES);
  const [redeemedHistory, setRedeemedHistory] = useState<RedeemedRewardRecord[]>([]);

  const colors = getThemeColors(isDark);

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
      fullName: cleanFirst === 'Iván' ? 'Iván Sevilla' : `${cleanFirst} Quito`,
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
    if (user.ecoPoints < reward.cost) return null;
    const now = Date.now();
    const newClaim: RedeemedRewardRecord = {
      id: `clm-${now}-${Math.floor(Math.random() * 1000)}`,
      rewardId: reward.id,
      userId: user.email,
      title: stationName ? `${reward.title} · ${stationName}` : reward.title,
      partner: reward.partner,
      code: generateInternalCode(reward.id),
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

  const statusBarStyle =
    isDark || (screen === 'dashboard' && dashboardTab === 'home') ? 'light' : 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar style={statusBarStyle} />
      {screen === 'welcome' && (
        <WelcomeScreen
          colors={colors}
          onGoLogin={() => setScreen('login')}
          onGoSignUp={() => setScreen('signup')}
        />
      )}
      {screen === 'login' && (
        <LoginScreen
          colors={colors}
          onBack={() => setScreen('welcome')}
          onGoSignUp={() => setScreen('signup')}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
      {screen === 'signup' && (
        <SignUpScreen
          colors={colors}
          onBack={() => setScreen('welcome')}
          onGoLogin={() => setScreen('login')}
          onSignUpSuccess={handleSignUpSuccess}
        />
      )}
      {screen === 'dashboard' && (
        <DashboardScreen
          isDark={isDark}
          colors={colors}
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
    </SafeAreaProvider>
  );
}
