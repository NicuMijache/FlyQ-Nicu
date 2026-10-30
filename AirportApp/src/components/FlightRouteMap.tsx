import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, Line, Path, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { bearingDeg, interpolateGreatCircle, projectSchematic, type LatLon } from '../lib/geo';
import { colors } from '../theme/tokens';
import type { Airport, FlightPosition, Landmark } from '../types';
import { Glass } from './Glass';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Fereastra hărții: din Canalul Mânecii până la Marea Neagră
// Mai înaltă decât proporția inițială de 340×197, ca harta să ocupe mai mult din ecran
const BOUNDS = { minLat: 39.6, maxLat: 56.4, minLon: -3, maxLon: 30.5 };
const W = 340;
const H = 254;
const SAMPLES = 64;

// Contururi simplificate (lon, lat), suficiente pentru o hartă schematică de aviație
type Ring = [number, number][];
const SEAS: Ring[] = [
  // Atlanticul, Canalul Mânecii și Marea Nordului
  [[-3, 54.5], [8.6, 54.5], [8.9, 54], [8.6, 53.6], [8.1, 53.6], [7, 53.5], [6, 53.4], [5, 53.2], [4.7, 52.9], [4.5, 52.4], [4.1, 51.9], [3.6, 51.4], [3, 51.2], [2.5, 51.05], [1.8, 50.9], [1.6, 50.4], [1.5, 50.1], [0.2, 49.7], [-0.3, 49.3], [-1.2, 49.4], [-1.6, 49.6], [-1.9, 49.7], [-1.9, 48.7], [-3, 48.8]],
  // Marea Baltică
  [[10, 54.5], [10.9, 54], [11.5, 54], [12.1, 54.2], [13, 54.4], [13.8, 54.1], [14.2, 53.95], [15.5, 54.2], [16.5, 54.5]],
  // Marea Adriatică
  [[12.3, 45.4], [13, 45.7], [13.6, 45.6], [13.6, 45.2], [14.3, 45.3], [14.9, 44.9], [15.5, 44.2], [16.4, 43.5], [17.6, 43], [18.5, 42.45], [19.4, 41.9], [19.5, 41.5], [16.4, 41.5], [16.1, 41.9], [15.3, 41.9], [14.7, 42.1], [14, 42.6], [13.6, 43.3], [13, 43.8], [12.4, 44.2], [12.3, 44.8]],
  // Marea Mediterană (Golful Leului, Marea Ligurică și Tireniană)
  [[3.1, 41.5], [3.2, 42], [3.1, 42.4], [3, 42.8], [3.3, 43.2], [4, 43.5], [4.8, 43.4], [5.4, 43.2], [6.2, 43.1], [7.2, 43.65], [8, 43.9], [8.8, 44.4], [9.5, 44.1], [10.1, 43.9], [10.3, 43.5], [10.5, 42.9], [11.1, 42.4], [11.8, 42.1], [12.4, 41.7], [12.6, 41.5]],
  // Marea Neagră
  [[30.5, 46.4], [29.9, 45.8], [29.7, 45.2], [29.6, 44.8], [28.8, 44.5], [28.65, 44.2], [28.6, 43.75], [28, 43.2], [27.9, 42.7], [27.6, 42.4], [28, 41.9], [28.1, 41.5], [30.5, 41.5]],
];
const ISLANDS: Ring[] = [
  // Anglia (partea din fereastră)
  [[-3, 54.5], [-0.5, 54.5], [0, 54.1], [-0.2, 53.7], [0.1, 53.5], [0.3, 53.1], [0.9, 52.95], [1.7, 52.7], [1.75, 52.3], [1.5, 51.95], [0.9, 51.8], [0.6, 51.5], [1.4, 51.35], [1.1, 51.1], [0.3, 50.75], [-0.8, 50.75], [-1.3, 50.8], [-2, 50.6], [-3, 50.65]],
  // Corsica
  [[9.4, 43], [9.6, 42.6], [9.5, 41.9], [9.2, 41.4], [8.8, 41.6], [8.6, 42], [8.6, 42.5], [9, 42.7]],
];
const DANUBE: Ring = [[16.4, 48.2], [17.1, 48.1], [18, 47.8], [18.9, 47.8], [19, 47.5], [18.9, 46], [19.4, 45.3], [20.5, 44.8], [21.4, 44.7], [22.5, 44.6], [22.9, 44], [23.6, 43.8], [24.5, 43.7], [25.9, 43.7], [27, 44.1], [27.9, 44.2], [28.2, 45.2], [29.6, 45.2]];
const CARPATHIANS: Ring = [[19.5, 49.3], [22.5, 48.9], [24.5, 47.9], [25.8, 46.9], [26, 45.8], [24.5, 45.45], [22.6, 45.35], [21.8, 45.2]];

interface Props {
  from: Airport;
  to: Airport;
  landmarks: Landmark[];
  position: FlightPosition | null;
  accessibilityLabel: string;
  estimateLabel: string;
}

export const FlightRouteMap = memo(function FlightRouteMap({ from, to, landmarks, position, accessibilityLabel, estimateLabel }: Props) {
  const reduceMotion = useReducedMotion();
  const p = (ll: LatLon) => projectSchematic(ll, BOUNDS, W, H);
  const pts = (ring: Ring) => ring.map(([lon, lat]) => {
    const q = p({ lat, lon });
    return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  }).join(' ');

  // Ruta pe arc de cerc mare, eșantionată ca o curbă netedă
  const route = useMemo(() => Array.from({ length: SAMPLES + 1 }, (_, i) => interpolateGreatCircle(from, to, i / SAMPLES)), [from, to]);
  const progress = position?.progress ?? 0;
  const split = Math.max(1, Math.round(progress * SAMPLES));
  const here = position ? { lat: position.lat, lon: position.lon } : { lat: from.lat, lon: from.lon };
  const ahead = interpolateGreatCircle(from, to, Math.min(1, progress + 0.02));
  const rotation = bearingDeg(here, ahead) - 90; // în SVG, 0° = spre dreapta
  const hp = p(here);
  const estimate = position?.source === 'estimate';
  const toD = (arr: LatLon[]) => arr.map((ll, i) => {
    const q = p(ll);
    return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  }).join(' ');
  const flownD = position ? toD(route.slice(0, split + 1).concat([here])) : '';
  const remainingD = toD(position ? [here, ...route.slice(split)] : route);

  // Linia rămasă „curge” spre destinație; avionul are un puls de radar
  const dash = useSharedValue(0);
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    dash.value = withRepeat(withTiming(-18, { duration: 1400, easing: Easing.linear }), -1, false);
    pulse.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1, false);
  }, [dash, pulse, reduceMotion]);
  const dashProps = useAnimatedProps(() => ({ strokeDashoffset: dash.value }));
  const pulseProps = useAnimatedProps(() => ({ r: 8 + pulse.value * 14, opacity: 0.35 * (1 - pulse.value) }));

  // Etichetele stau de partea opusă rutei, ca linia să nu taie niciodată textul
  const labels = landmarks.map(l => {
    const pin = p(l);
    let nearest = p(route[0]!);
    let best = Infinity;
    for (const ll of route) {
      const q = p(ll);
      const d = Math.hypot(q.x - pin.x, q.y - pin.y);
      if (d < best) {
        best = d;
        nearest = q;
      }
    }
    const above = pin.y < nearest.y;
    const width = l.name.length * 5.6 + 12;
    return { l, pin, above, width };
  });

  return (
    <Glass radius={24} style={styles.card} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.aspect}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
          <Defs>
            <RadialGradient id="alps" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={colors.mapRelief} stopOpacity={0.32} />
              <Stop offset="1" stopColor={colors.mapRelief} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={colors.accent} stopOpacity={0.3} />
              <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
            </RadialGradient>
          </Defs>

          {/* Uscat, mări, insule */}
          <Rect width={W} height={H} fill={colors.mapLand} />
          {SEAS.map((ring, i) => (
            <Polygon key={`s${i}`} points={pts(ring)} fill={colors.mapSea} stroke={colors.mapCoast} strokeWidth={0.6} />
          ))}
          {ISLANDS.map((ring, i) => (
            <Polygon key={`i${i}`} points={pts(ring)} fill={colors.mapLand} stroke={colors.mapCoast} strokeWidth={0.6} />
          ))}

          {/* Relief: Alpii și arcul Carpaților */}
          <Ellipse cx={p({ lat: 46.6, lon: 10.5 }).x} cy={p({ lat: 46.6, lon: 10.5 }).y} rx={44} ry={16} fill="url(#alps)" />
          <Path d={toD(CARPATHIANS.map(([lon, lat]) => ({ lat, lon })))} fill="none" stroke={colors.mapRelief} strokeOpacity={0.14} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <Path d={toD(DANUBE.map(([lon, lat]) => ({ lat, lon })))} fill="none" stroke={colors.mapRiver} strokeWidth={1.4} strokeLinejoin="round" />

          {/* Graticulă discretă, la 5° */}
          {[45, 50].map(lat => {
            const y = p({ lat, lon: 0 }).y;
            return <Line key={`lat${lat}`} x1={0} y1={y} x2={W} y2={y} stroke={colors.mapCoast} strokeOpacity={0.35} strokeWidth={0.5} strokeDasharray="2 4" />;
          })}
          {[0, 5, 10, 15, 20, 25, 30].map(lon => {
            const x = p({ lat: 48, lon }).x;
            return <Line key={`lon${lon}`} x1={x} y1={0} x2={x} y2={H} stroke={colors.mapCoast} strokeOpacity={0.35} strokeWidth={0.5} strokeDasharray="2 4" />;
          })}

          {/* Ruta: rămasă (punctată, animată) și parcursă (solidă, cu strălucire) */}
          <AnimatedPath d={remainingD} fill="none" stroke={colors.text3} strokeWidth={1.8} strokeDasharray="5 4" strokeLinecap="round" animatedProps={dashProps} />
          {position ? (
            <G opacity={estimate ? 0.55 : 1}>
              <Path d={flownD} fill="none" stroke={colors.accent} strokeOpacity={0.18} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
              <Path d={flownD} fill="none" stroke={colors.accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            </G>
          ) : null}

          {/* Repere: pin + etichetă cu fundal, de partea opusă rutei */}
          {labels.map(({ l, pin, above, width }) => {
            const y = above ? pin.y - 15 : pin.y + 6;
            return (
              <G key={l.id}>
                {l.kind === 'mountain' ? (
                  <Path d={`M${pin.x - 5} ${pin.y + 3}L${pin.x} ${pin.y - 5}L${pin.x + 5} ${pin.y + 3}Z`} fill={colors.mapRelief} fillOpacity={0.7} />
                ) : (
                  <Circle cx={pin.x} cy={pin.y} r={2.6} fill={colors.white} stroke={colors.text2} strokeWidth={1.2} />
                )}
                <Rect x={pin.x - width / 2} y={y} width={width} height={13} rx={6.5} fill={colors.mapLabelBg} />
                <SvgText x={pin.x} y={y + 9.5} fontSize={9.5} fontWeight="700" fill={colors.text2} textAnchor="middle">
                  {l.name}
                </SvgText>
              </G>
            );
          })}

          {/* Aeroporturile */}
          {[from, to].map(a => {
            const q = p(a);
            const labelY = a === to ? q.y + 8 : q.y - 22;
            return (
              <G key={a.code}>
                <Circle cx={q.x} cy={q.y} r={5} fill={colors.text} stroke={colors.white} strokeWidth={1.6} />
                <Rect x={q.x - 15} y={labelY} width={30} height={14} rx={7} fill={colors.text} />
                <SvgText x={q.x} y={labelY + 10.2} fontSize={9.5} fontWeight="700" fill={colors.white} textAnchor="middle">
                  {a.code}
                </SvgText>
              </G>
            );
          })}

          {/* Avionul: zonă estimată fără GPS, puls de radar cu GPS */}
          {estimate ? (
            <G>
              <Ellipse cx={hp.x} cy={hp.y} rx={34} ry={20} fill={colors.warning} fillOpacity={0.12} stroke={colors.warning} strokeDasharray="4 4" />
              <Rect x={hp.x - 38} y={hp.y + 23} width={76} height={14} rx={7} fill={colors.mapLabelBg} />
              <SvgText x={hp.x} y={hp.y + 33} fontSize={9.5} fontWeight="700" fill={colors.warningText} textAnchor="middle">
                {estimateLabel}
              </SvgText>
            </G>
          ) : position ? (
            <G>
              <Circle cx={hp.x} cy={hp.y} r={16} fill="url(#halo)" />
              <AnimatedCircle cx={hp.x} cy={hp.y} fill="none" stroke={colors.accent} strokeWidth={1.4} animatedProps={pulseProps} />
            </G>
          ) : null}
          <G transform={`translate(${hp.x} ${hp.y}) rotate(${rotation})`} opacity={estimate ? 0.6 : 1}>
            <Path d="M11 0 4-2-1-10h-3l2 8h-8l-2-3h-2l1 5-1 5h2l2-3h8l-2 8h3l5-8z" fill={colors.accent} stroke={colors.white} strokeWidth={1.2} />
          </G>
        </Svg>
      </View>
    </Glass>
  );
});

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  aspect: { width: '100%', aspectRatio: W / H },
});
