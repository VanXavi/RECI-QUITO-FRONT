import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

export function useHeroThemeTransition(isDark: boolean): Animated.Value {
  const nightOpacity = useRef(new Animated.Value(isDark ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(nightOpacity, {
      toValue: isDark ? 1 : 0,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, [isDark, nightOpacity]);

  return nightOpacity;
}
