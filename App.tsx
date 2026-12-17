import React, { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { DashboardScreen, LoginScreen, SignUpScreen, WelcomeScreen } from './app/index';
import {
  applyUpdatedProfile,
  logoutWithApi,
} from './services/auth';
import {
  applyDeliveryToProfile,
  buildDeliveryRecord,
  createRedeemedClaim,
  fetchDashboardSummary,
  fetchRecentDeliveries,
  fetchRedemptions,
  type LogDeliveryInput,
} from './services/recompensas';
import { DEV_BYPASS_AUTH } from './services/api/env';
import { getThemeColors } from './services/theme';
import {
  DEFAULT_USER,
  type DashboardTab,
  type DeliveryRecord,
  type RedeemedRewardRecord,
  type RewardItem,
  type ScreenId,
  type UserProfile,
} from './src/types/reciquito';

const DEV_DEMO_USER: UserProfile = {
  ...DEFAULT_USER,
  name: 'Xavier',
  fullName: 'Xavier Sevilla',
  email: 'xvan9411@gmail.com',
  ecoPoints: 450,
  level: 'Brote',
};

export default function App() {
  const systemScheme = useColorScheme();
  const [screen, setScreen] = useState<ScreenId>(
    DEV_BYPASS_AUTH ? 'dashboard' : 'welcome',
  );
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('home');
  const [isDark, setIsDark] = useState<boolean>(systemScheme === 'dark');
  const [user, setUser] = useState<UserProfile>(
    DEV_BYPASS_AUTH ? DEV_DEMO_USER : DEFAULT_USER,
  );
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [redeemedHistory, setRedeemedHistory] = useState<RedeemedRewardRecord[]>([]);

  useEffect(() => {
    if (screen !== 'dashboard') return;
    let mounted = true;
    Promise.all([
      fetchDashboardSummary(),
      fetchRecentDeliveries(),
      fetchRedemptions(),
    ]).then(([summary, items, redemptions]) => {
      if (!mounted) return;
      if (summary) {
        setUser((prev) => ({
          ...prev,
          ...(summary.ecoPoints !== undefined ? { ecoPoints: summary.ecoPoints } : {}),
          ...(summary.recycledKg !== undefined ? { recycledKg: summary.recycledKg } : {}),
          ...(summary.petKg !== undefined ? { petKg: summary.petKg } : {}),
          ...(summary.aluminumKg !== undefined ? { aluminumKg: summary.aluminumKg } : {}),
          ...(summary.cardboardKg !== undefined ? { cardboardKg: summary.cardboardKg } : {}),
          ...(summary.drainsProtected !== undefined
            ? { drainsProtected: summary.drainsProtected }
            : {}),
        }));
      }
      setDeliveries(items);
      setRedeemedHistory(redemptions);
    });
    return () => {
      mounted = false;
    };
  }, [screen]);

  const colors = getThemeColors(isDark);

  const handleLoginSuccess = (profile: UserProfile) => {
    setUser(profile);
    setScreen('dashboard');
  };

  const handleSignUpSuccess = (profile: UserProfile) => {
    setUser(profile);
    setScreen('dashboard');
  };

  const handleLogout = async () => {
    await logoutWithApi();
    setUser(DEFAULT_USER);
    setDeliveries([]);
    setRedeemedHistory([]);
    setDashboardTab('home');
    setScreen('welcome');
  };

  const handleLogDelivery = async (_delivery: LogDeliveryInput) => {
    const [summary, items] = await Promise.all([
      fetchDashboardSummary(),
      fetchRecentDeliveries(),
    ]);
    if (summary) {
      setUser((prev) => ({
        ...prev,
        ...(summary.ecoPoints !== undefined ? { ecoPoints: summary.ecoPoints } : {}),
        ...(summary.recycledKg !== undefined ? { recycledKg: summary.recycledKg } : {}),
        ...(summary.petKg !== undefined ? { petKg: summary.petKg } : {}),
        ...(summary.aluminumKg !== undefined ? { aluminumKg: summary.aluminumKg } : {}),
        ...(summary.cardboardKg !== undefined ? { cardboardKg: summary.cardboardKg } : {}),
        ...(summary.drainsProtected !== undefined
          ? { drainsProtected: summary.drainsProtected }
          : {}),
      }));
    }
    setDeliveries(items);
  };

  const handleRedeemReward = (
    reward: RewardItem,
    stationName?: string,
  ): RedeemedRewardRecord | null => {
    const newClaim = createRedeemedClaim(user, reward, stationName);
    if (!newClaim) return null;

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
    setUser((prev) => applyUpdatedProfile(prev, payload));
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
          onDemoLogin={() => handleLoginSuccess(DEV_DEMO_USER)}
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
          onLogout={handleLogout}
        />
      )}
    </SafeAreaProvider>
  );
}
