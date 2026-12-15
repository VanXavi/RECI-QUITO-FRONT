export interface AppThemeColors {
  bg: string;
  surface: string;
  surfaceMuted: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  emerald: string;
  emeraldDark: string;
  emeraldSoftBg: string;
  emeraldSoftBorder: string;
  emeraldSoftText: string;
  orange: string;
  orangeHover: string;
  white: string;
  tabBarBg: string;
  overlay: string;
}

export function getThemeColors(isDark: boolean): AppThemeColors {
  if (isDark) {
    return {
      bg: '#0C0E0D',
      surface: '#141816',
      surfaceMuted: '#0F1211',
      surfaceAlt: '#151917',
      border: '#222825',
      text: '#FFFFFF',
      textSecondary: '#D4D4D8',
      textMuted: '#A1A1AA',
      emerald: '#22C55E',
      emeraldDark: '#19733C',
      emeraldSoftBg: '#132A1C',
      emeraldSoftBorder: 'rgba(34, 197, 94, 0.35)',
      emeraldSoftText: '#86EFAC',
      orange: '#F97316',
      orangeHover: '#EA580C',
      white: '#FFFFFF',
      tabBarBg: '#141816',
      overlay: 'rgba(0, 0, 0, 0.72)',
    };
  }

  return {
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceMuted: '#F4F7F5',
    surfaceAlt: '#F8FAFC',
    border: '#E2E8F0',
    text: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    emerald: '#16A34A',
    emeraldDark: '#15803D',
    emeraldSoftBg: '#DCFCE7',
    emeraldSoftBorder: '#86EFAC',
    emeraldSoftText: '#166534',
    orange: '#F97316',
    orangeHover: '#EA580C',
    white: '#FFFFFF',
    tabBarBg: 'rgba(255, 255, 255, 0.96)',
    overlay: 'rgba(15, 23, 42, 0.55)',
  };
}
