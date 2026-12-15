import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { buildQrMatrix } from '../../../services/api';

interface QrCodeSvgProps {
  seed: string;
  size?: number;
  dimmed?: boolean;
}

export function QrCodeSvg({ seed, size = 160, dimmed = false }: QrCodeSvgProps) {
  const cells = useMemo(() => buildQrMatrix(seed), [seed]);

  return (
    <View style={[styles.container, dimmed && styles.dimmed]}>
      <Svg width={size} height={size} viewBox="0 0 21 21">
        <Rect x={0} y={0} width={21} height={21} fill="#FFFFFF" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <Rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={1}
                height={1}
                fill="#0F172A"
              />
            ) : null,
          ),
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dimmed: {
    opacity: 0.6,
  },
});
