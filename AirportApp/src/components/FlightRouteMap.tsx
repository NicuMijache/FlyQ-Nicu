import { Mountain } from 'lucide-react-native';
import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Polyline, Text as SvgText } from 'react-native-svg';
import { bearingDeg, interpolateGreatCircle, projectSchematic, type LatLon } from '../lib/geo';
import { colors } from '../theme/tokens';
import type { Airport, FlightPosition, Landmark } from '../types';
import { Glass } from './Glass';

const W = 340;
const H = 176;
const BOUNDS = { minLat: 43.2, maxLat: 53, minLon: -2.5, maxLon: 26 };
const SAMPLES = 48;

interface Props {
  from: Airport;
  to: Airport;
  landmarks: Landmark[];
  position: FlightPosition | null;
  accessibilityLabel: string;
  estimateLabel: string;
}

// Hartă schematică a rutei pe arc de cerc mare, cu repere. Poziția e orientativă:
// fără GPS, avionul devine o zonă estimată.
export const FlightRouteMap = memo(function FlightRouteMap({ from, to, landmarks, position, accessibilityLabel, estimateLabel }: Props) {
  const p = (ll: LatLon) => projectSchematic(ll, BOUNDS, W, H);
  const path = useMemo(
    () => Array.from({ length: SAMPLES + 1 }, (_, i) => interpolateGreatCircle(from, to, i / SAMPLES)),
    [from, to],
  );
  const progress = position?.progress ?? 0;
  const flown = path.slice(0, Math.max(1, Math.round(progress * SAMPLES)) + 1);
  const here = position ? { lat: position.lat, lon: position.lon } : from;
  const ahead = interpolateGreatCircle(from, to, Math.min(1, progress + 0.02));
  // În SVG, 0° înseamnă spre dreapta; azimutul geografic pornește de la nord
  const rotation = bearingDeg(here, ahead) - 90;
  const hp = p(here);
  const estimate = position?.source === 'estimate';
  const pts = (arr: LatLon[]) => arr.map(ll => {
    const q = p(ll);
    return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  }).join(' ');

  return (
    <Glass radius={24} style={styles.card} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.aspect}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
          {[35, 88, 141].map(y => (
            <Line key={`h${y}`} x1={0} y1={y} x2={W} y2={y} stroke={colors.line} strokeDasharray="2 4" />
          ))}
          {[85, 170, 255].map(x => (
            <Line key={`v${x}`} x1={x} y1={0} x2={x} y2={H} stroke={colors.line} strokeDasharray="2 4" />
          ))}
          <Polyline points={pts(path)} fill="none" stroke={colors.text3} strokeWidth={2} strokeDasharray="4 5" />
          {position && (
            <Polyline points={pts(flown)} fill="none" stroke={colors.accent} strokeOpacity={estimate ? 0.5 : 1} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={estimate ? '6 5' : undefined} />
          )}
          {landmarks.map(l => {
            const q = p(l);
            return (
              <G key={l.id}>
                {l.kind === 'mountain' ? null : <Circle cx={q.x} cy={q.y} r={3.5} fill={colors.white} stroke={colors.text3} strokeWidth={1.5} />}
                <SvgText x={q.x + 7} y={q.y + 4} fontSize={10.5} fontWeight="600" fill={colors.text2}>
                  {l.name}
                </SvgText>
              </G>
            );
          })}
          {[from, to].map(a => {
            const q = p(a);
            return (
              <G key={a.code}>
                <Circle cx={q.x} cy={q.y} r={5.5} fill={colors.text} />
                <SvgText x={q.x + (a === to ? 10 : -26)} y={q.y + (a === to ? -4 : 18)} fontSize={11} fontWeight="800" fill={colors.text}>
                  {a.code}
                </SvgText>
              </G>
            );
          })}
          {estimate ? (
            <G>
              <Ellipse cx={hp.x} cy={hp.y} rx={38} ry={22} fill={colors.warning} fillOpacity={0.14} stroke={colors.warning} strokeDasharray="4 4" />
              <SvgText x={hp.x} y={hp.y + 36} fontSize={11} fontWeight="700" fill={colors.warning} textAnchor="middle">
                {estimateLabel}
              </SvgText>
            </G>
          ) : position ? (
            <Circle cx={hp.x} cy={hp.y} r={13} fill={colors.accent} fillOpacity={0.14} stroke={colors.accent} strokeOpacity={0.4} />
          ) : null}
          <G transform={`translate(${hp.x} ${hp.y}) rotate(${rotation})`} opacity={estimate ? 0.6 : 1}>
            <Path d="M11 0 4-2-1-10h-3l2 8h-8l-2-3h-2l1 5-1 5h2l2-3h8l-2 8h3l5-8z" fill={colors.accent} stroke={colors.white} strokeWidth={1.2} />
          </G>
        </Svg>
        {/* Iconița de munte pentru Alpi, desenată ca View peste SVG ca să folosim setul de iconițe */}
        {landmarks
          .filter(l => l.kind === 'mountain')
          .map(l => {
            const q = p(l);
            return (
              <View key={l.id} pointerEvents="none" style={[styles.mountain, { left: `${((q.x - 9) / W) * 100}%`, top: `${((q.y - 10) / H) * 100}%` }]}>
                <Mountain size={16} color={colors.text2} />
              </View>
            );
          })}
      </View>
    </Glass>
  );
});

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  aspect: { width: '100%', aspectRatio: W / H },
  mountain: { position: 'absolute' },
});
