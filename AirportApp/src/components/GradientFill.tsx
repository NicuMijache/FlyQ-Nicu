import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ctaGradient } from '../theme/tokens';

interface Props {
  colors?: readonly string[];
  /** Direcția gradientului; implicit diagonal, de sus-stânga spre jos-dreapta */
  vertical?: boolean;
}

// Umple părintele cu un gradient (implicit „Arc”: albastru → indigo → violet).
// Pe Android, un SVG cu 100% nu primește mereu mărimea părintelui, așa că o măsurăm cu onLayout.
export function GradientFill({ colors = ctaGradient, vertical }: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {size.w > 0 ? (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id="fill" x1="0" y1="0" x2={vertical ? '0' : '1'} y2="1">
              {colors.map((c, i) => (
                <Stop key={`${c}-${i}`} offset={i / Math.max(1, colors.length - 1)} stopColor={c} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect width={size.w} height={size.h} fill="url(#fill)" />
        </Svg>
      ) : null}
    </View>
  );
}
