import React, { useState } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { DashboardScreen, LoginScreen, SignUpScreen, WelcomeScreen } from './app/index';
import {
  applySignUpProfile,
  applyUpdatedProfile,
  inferUserFromLoginEmail,
} from './services/auth';
import {
  applyDeliveryToProfile,
  buildDeliveryRecord,
  createRedeemedClaim,
  type LogDeliveryInput,
} from './services/recompensas';
import { getThemeColors } from './services/theme';
import {
  DEFAULT_USER,
  INITIAL_DELIVERIES,
  type DashboardTab,
  type DeliveryRecord,
  type RedeemedRewardRecord,
  type RewardItem,
  type ScreenId,
  type UserProfile,
} from './src/types/reciquito';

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
    setUser((prev) => inferUserFromLoginEmail(prev, email));
    setScreen('dashboard');
  };

  const handleSignUpSuccess = (payload: {
    name: string;
    fullName: string;
    email: string;
  }) => {
    setUser((prev) => applySignUpProfile(prev, payload));
    setScreen('dashboard');
  };

  const handleLogDelivery = (delivery: LogDeliveryInput) => {
    const newRecord = buildDeliveryRecord(delivery);
    setDeliveries((prev) => [newRecord, ...prev]);
    setUser((prev) => applyDeliveryToProfile(prev, delivery));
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
