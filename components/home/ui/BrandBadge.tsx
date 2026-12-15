import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

export function BrandBadge({ brandId }: { brandId: string }) {
  switch (brandId) {
    case 'rew-metro':
      return (
        <View style={styles.whiteContainer}>
          <Image
            source={require('../../../assets/images/metro_logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
      );

    case 'rew-kfc':
      return (
        <Svg width="100%" height="100%" viewBox="0 0 36 36">
          <Circle cx={18} cy={18} r={18} fill="#E4002B" />
          <Rect x={6} y={7} width={4.5} height={22} rx={1} fill="#FFFFFF" opacity={0.92} />
          <Rect x={25.5} y={7} width={4.5} height={22} rx={1} fill="#FFFFFF" opacity={0.92} />
          <Circle cx={18} cy={18} r={9.5} fill="#FFFFFF" />
          <SvgText x={18} y={21} textAnchor="middle" fill="#E4002B" fontSize={8.5} fontWeight="900">
            KFC
          </SvgText>
        </Svg>
      );

    case 'rew-mcdonalds':
      return (
        <Svg width="100%" height="100%" viewBox="0 0 36 36">
          <Circle cx={18} cy={18} r={18} fill="#DA291C" />
          <Path
            d="M8.5 25 C8.5 13 11.5 9.5 14 9.5 C16.2 9.5 17.6 13.5 18 19.5 C18.4 13.5 19.8 9.5 22 9.5 C24.5 9.5 27.5 13 27.5 25"
            stroke="#FFC72C"
            strokeWidth={3.2}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );

    case 'rew-multicines':
      return (
        <View style={styles.whiteContainerSmall}>
          <Image
            source={require('../../../assets/images/multicines_logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
      );

    case 'rew-kobe':
      return (
        <View style={styles.whiteContainerSmall}>
          <Image
            source={require('../../../assets/images/kobe_logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
      );

    case 'rew-teleferiqo':
      return (
        <View style={styles.whiteContainerSmall}>
          <Svg width="100%" height="100%" viewBox="0 0 36 36">
            <Circle cx={18} cy={18} r={18} fill="#FFFFFF" />
            <Path d="M5 27 L14 14 L20 21 L26 11 L32 27 Z" fill="#E2E8F0" />
            <Line x1={4} y1={15} x2={32} y2={7} stroke="#0F172A" strokeWidth={1.6} strokeLinecap="round" />
            <Line x1={18} y1={11} x2={18} y2={16} stroke="#1E293B" strokeWidth={1.5} strokeLinecap="round" />
            <Rect x={11.5} y={16} width={13} height={9.5} rx={2.5} fill="#E11D48" />
            <Rect x={12.5} y={17} width={11} height={4.5} rx={1.2} fill="#FFFFFF" />
            <Rect x={12.5} y={21.5} width={11} height={1.3} fill="#16A34A" />
          </Svg>
        </View>
      );

    case 'rew-gelatomix':
      return (
        <View style={styles.whiteContainerSmall}>
          <Image
            source={require('../../../assets/images/gelatomix_logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
      );

    default:
      return (
        <Svg width="100%" height="100%" viewBox="0 0 36 36">
          <Circle cx={18} cy={18} r={18} fill="#16A34A" />
        </Svg>
      );
  }
}

const styles = StyleSheet.create({
  whiteContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whiteContainerSmall: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
});
