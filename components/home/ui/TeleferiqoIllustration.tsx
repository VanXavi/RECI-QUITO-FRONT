import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Ellipse,
  Path,
  Line,
  Circle,
  Rect,
  G,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';

export function TeleferiqoIllustration() {
  return (
    <View style={styles.wrapper}>
      <Svg width="100%" height="100%" viewBox="0 0 360 220">
        <Rect x={0} y={0} width={360} height={220} fill="#FFFFFF" />

        <Ellipse cx={95} cy={52} rx={34} ry={11} fill="#F1F5F9" />
        <Ellipse cx={275} cy={44} rx={28} ry={9} fill="#F1F5F9" />

        {/* Pichincha Mountain Silhouettes */}
        <Path d="M24 176 L112 72 L166 132 L238 42 L336 176 Z" fill="#E2E8F0" />
        <Path d="M52 176 L124 94 L172 146 L238 56 L316 176 Z" fill="#0F766E" opacity={0.16} />
        <Path d="M238 42 L264 78 L246 72 L236 86 L225 70 L211 76 Z" fill="#FFFFFF" opacity={0.88} />
        <Path d="M112 72 L130 94 L117 90 L109 100 L101 88 Z" fill="#FFFFFF" opacity={0.75} />

        {/* Andean Foothills */}
        <Path d="M18 176 Q105 138 184 156 T342 176 Z" fill="#16A34A" opacity={0.18} />

        {/* Support Tower */}
        <Path
          d="M266 172 L274 74 L282 172"
          fill="none"
          stroke="#334155"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Line x1={264} y1={74} x2={284} y2={74} stroke="#334155" strokeWidth={3.5} strokeLinecap="round" />
        <Line x1={269} y1={126} x2={279} y2={126} stroke="#334155" strokeWidth={2} />
        <Line x1={267} y1={150} x2={281} y2={150} stroke="#334155" strokeWidth={2} />

        {/* Ascending Cable */}
        <Line x1={36} y1={158} x2={322} y2={54} stroke="#0F172A" strokeWidth={2.4} strokeLinecap="round" />
        <Line x1={36} y1={164} x2={322} y2={60} stroke="#94A3B8" strokeWidth={1.3} strokeLinecap="round" />

        {/* Cable Car Cabin */}
        <G transform="translate(174, 108)">
          <Circle cx={0} cy={0} r={4} fill="#0F172A" />
          <Circle cx={14} cy={-5} r={4} fill="#0F172A" />
          <Path d="M7 -2.5 L7 22" stroke="#1E293B" strokeWidth={3} strokeLinecap="round" />
          <Path d="M0 0 L14 -5" stroke="#1E293B" strokeWidth={2.5} />

          <G transform="translate(-26, 20)">
            <Rect x={0} y={0} width={66} height={44} rx={11} fill="#E11D48" stroke="#9F1239" strokeWidth={1.5} />
            <Path d="M1.5 11 Q1.5 1.5 11 1.5 L55 1.5 Q64.5 1.5 64.5 11 L64.5 25 L1.5 25 Z" fill="#FFFFFF" />
            <Rect x={7} y={6} width={16} height={16} rx={3.5} fill="#0EA5E9" opacity={0.28} stroke="#0F172A" strokeWidth={1.2} />
            <Rect x={26} y={6} width={14} height={16} rx={2.5} fill="#0EA5E9" opacity={0.28} stroke="#0F172A" strokeWidth={1.2} />
            <Rect x={43} y={6} width={16} height={16} rx={3.5} fill="#0EA5E9" opacity={0.28} stroke="#0F172A" strokeWidth={1.2} />
            <Rect x={2} y={25} width={62} height={4} fill="#16A34A" />
            <Line x1={33} y1={25} x2={33} y2={43} stroke="#9F1239" strokeWidth={1.2} />
          </G>
        </G>

        <SvgText x={180} y={198} textAnchor="middle" fontSize={18} fontWeight="800" fill="#0F172A">
          TelefériQo <TSpan fill="#E11D48">Quito</TSpan>
        </SvgText>
        <SvgText x={180} y={213} textAnchor="middle" fontSize={9.5} fontWeight="700" fill="#16A34A">
          VOLCÁN PICHINCHA · 3.945 M S.N.M.
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
});
