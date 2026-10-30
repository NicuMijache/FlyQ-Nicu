/**
 * 04_HartaSketch.tsx
 * "Map / Hartă" Screen — Indoor terminal navigation with frosted glass overlays
 * Aeroportul Craiova · AirportApp
 *
 * KINETIC SPECS (to be wired with react-native-reanimated):
 *   - Position dot pulses scale 0.8→1.2 every 2s with easing
 *   - Path draws with dashOffset animation (stroke-dasharray trick)
 *   - Active floor indicator slides with spring (damping 18, stiffness 140)
 *   - Bottom nav sheet slides up from bottom with spring on route activation
 *   - All pressables: spring scale 0.97 on press
 *   - Staggered fade-up entrance for header, map, and sheet (50ms intervals)
 *
 * RESPONSIVE: On compact (<360dp), sheet collapses to single instruction line,
 *   font sizes reduce by 2px, map padding shrinks to 8px
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  Pressable,
} from 'react-native';
import Svg, {
  Rect,
  Circle,
  Line,
  Path,
  G,
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
// import Animated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withSpring,
//   withRepeat,
//   withTiming,
//   withDelay,
//   withSequence,
//   Easing,
//   FadeInUp,
// } from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IS_COMPACT = SCREEN_WIDTH < 360;

// ─── Mock Data ──────────────────────────────────────────────────────────────────
interface FlightInfo {
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  gate: string;
  seat: string;
  departureTime: string;
  departureTimezone: string;
  arrivalTime: string;
  arrivalTimezone: string;
}

interface NavigationInstruction {
  distanceMeters: number;
  direction: 'left' | 'right' | 'straight';
  directionLabel: string;
  towards: string;
}

interface RouteProgress {
  remainingMeters: number;
  estimatedMinutes: number;
  progressPercent: number;
}

interface MapArea {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  status: 'completed' | 'highlighted' | 'default';
}

const FLIGHT: FlightInfo = {
  airline: 'W6',
  flightNumber: '3541',
  origin: 'CRA',
  destination: 'LTN',
  gate: 'Poarta 3',
  seat: '14C',
  departureTime: '10:40',
  departureTimezone: 'EET',
  arrivalTime: '11:50',
  arrivalTimezone: 'GMT',
};

const CURRENT_INSTRUCTION: NavigationInstruction = {
  distanceMeters: 53,
  direction: 'left',
  directionLabel: 'la stânga',
  towards: 'Securitate',
};

const ROUTE_PROGRESS: RouteProgress = {
  remainingMeters: 222,
  estimatedMinutes: 3,
  progressPercent: 65,
};

const FLOOR_OPTIONS: { id: number; label: string }[] = [
  { id: 1, label: '1' },
  { id: 0, label: '0' },
];

const ACTIVE_FLOOR = 0;

const MAP_AREAS: MapArea[] = [
  { id: 'security', label: 'Securitate', x: 30, y: 50, width: 100, height: 55, status: 'completed' },
  { id: 'dutyfree', label: 'Duty Free', x: 150, y: 50, width: 90, height: 55, status: 'default' },
  { id: 'cafenea', label: 'Cafenea', x: 150, y: 125, width: 90, height: 45, status: 'default' },
  { id: 'gate1', label: 'Gate 1', x: 30, y: 185, width: 70, height: 45, status: 'default' },
  { id: 'gate2', label: 'Gate 2', x: 115, y: 185, width: 70, height: 45, status: 'default' },
  { id: 'gate3', label: 'Gate 3', x: 200, y: 185, width: 70, height: 45, status: 'highlighted' },
];

// ─── Sub-Components ─────────────────────────────────────────────────────────────

/** Sky & Dawn atmospheric gradient background (lighter variant for map focus) */
const AtmosphericBackground: React.FC = () => (
  <View style={styles.atmosphericBg}>
    {/* Lighter sky band */}
    <View style={styles.skyBandLight} />
    {/* Mid horizon glow */}
    <View style={styles.horizonGlowLight} />
    {/* Subtle dawn tint at bottom */}
    <View style={styles.dawnTintLight} />
  </View>
);

/** Compact flight info pill at top */
const CompactFlightHeaderPill: React.FC = () => (
  // KINETIC: fadeInUp delay 0ms, spring scale 0.97 on press
  <View style={styles.flightPill}>
    <Text style={styles.flightPillText}>
      ✈ {FLIGHT.origin} → {FLIGHT.destination} · {FLIGHT.airline} {FLIGHT.flightNumber} | {FLIGHT.gate} | {FLIGHT.departureTime}
    </Text>
  </View>
);

/** Direction arrow for navigation instruction */
const DirectionArrow: React.FC<{ direction: NavigationInstruction['direction'] }> = ({ direction }) => {
  const arrows: Record<string, string> = { left: '←', right: '→', straight: '↑' };
  return (
    <View style={styles.directionArrowContainer}>
      <Text style={styles.directionArrowText}>{arrows[direction] || '↑'}</Text>
    </View>
  );
};

/** Indoor floor plan SVG map placeholder */
const IndoorMapSvg: React.FC = () => {
  const mapWidth = IS_COMPACT ? SCREEN_WIDTH - 32 : SCREEN_WIDTH - 48;
  const mapHeight = 280;
  const scaleX = mapWidth / 310;
  const scaleY = mapHeight / 260;

  const getAreaBorder = (status: MapArea['status']): string => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'highlighted': return '#2E5BFF';
      default: return '#CBD5E1';
    }
  };

  const getAreaFill = (status: MapArea['status']): string => {
    switch (status) {
      case 'completed': return 'rgba(16, 185, 129, 0.10)';
      case 'highlighted': return 'rgba(46, 91, 255, 0.10)';
      default: return 'rgba(148, 163, 184, 0.08)';
    }
  };

  const getAreaTextColor = (status: MapArea['status']): string => {
    switch (status) {
      case 'completed': return '#059669';
      case 'highlighted': return '#2E5BFF';
      default: return '#94A3B8';
    }
  };

  // Dotted path from current position (after security) to Gate 3
  // Current position: roughly (130, 77) — just past security
  // Gate 3 center: (235, 207)
  const navigationPath = 'M 130 77 L 195 77 L 195 150 L 235 150 L 235 185';

  return (
    <View style={styles.mapSvgContainer}>
      <Svg width={mapWidth} height={mapHeight} viewBox="0 0 310 260">
        <Defs>
          <LinearGradient id="pathGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#2E5BFF" stopOpacity="0.6" />
            <Stop offset="1" stopColor="#6366F1" stopOpacity="0.9" />
          </LinearGradient>
        </Defs>

        {/* Blueprint grid lines */}
        {Array.from({ length: 16 }, (_, i) => (
          <Line
            key={`vgrid-${i}`}
            x1={i * 20}
            y1={0}
            x2={i * 20}
            y2={260}
            stroke="rgba(46,91,255,0.06)"
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <Line
            key={`hgrid-${i}`}
            x1={0}
            y1={i * 20}
            x2={310}
            y2={i * 20}
            stroke="rgba(46,91,255,0.06)"
            strokeWidth={1}
          />
        ))}

        {/* Map areas */}
        {MAP_AREAS.map((area) => (
          <G key={area.id}>
            <Rect
              x={area.x}
              y={area.y}
              width={area.width}
              height={area.height}
              rx={8}
              ry={8}
              fill={getAreaFill(area.status)}
              stroke={getAreaBorder(area.status)}
              strokeWidth={area.status === 'default' ? 1 : 2}
              strokeDasharray={area.status === 'default' ? '4,3' : undefined}
            />
            <SvgText
              x={area.x + area.width / 2}
              y={area.y + area.height / 2 + 4}
              textAnchor="middle"
              fontSize={IS_COMPACT ? 10 : 11}
              fontWeight="600"
              fill={getAreaTextColor(area.status)}
            >
              {area.label}
            </SvgText>
          </G>
        ))}

        {/* Dotted navigation path from current position to Gate 3 */}
        {/* KINETIC: Path draws with dashOffset animation, strokeDasharray animate from total length to 0 */}
        <Path
          d={navigationPath}
          stroke="url(#pathGrad)"
          strokeWidth={3}
          strokeDasharray="8,5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Destination marker — Gate 3 pin */}
        <G>
          <Circle cx={235} cy={185} r={8} fill="rgba(46,91,255,0.18)" />
          <Circle cx={235} cy={185} r={5} fill="#2E5BFF" />
          {/* Pin needle */}
          <Line x1={235} y1={177} x2={235} y2={170} stroke="#2E5BFF" strokeWidth={2} strokeLinecap="round" />
          <Circle cx={235} cy={168} r={3} fill="#2E5BFF" />
        </G>

        {/* Current position — pulsing blue dot with concentric rings */}
        {/* KINETIC: Position dot pulses scale 0.8→1.2 every 2s with Easing.inOut(Easing.ease) */}
        <G>
          {/* Outermost ring */}
          <Circle cx={130} cy={77} r={16} fill="rgba(46,91,255,0.06)" />
          {/* Middle ring */}
          <Circle cx={130} cy={77} r={10} fill="rgba(46,91,255,0.12)" />
          {/* Inner dot */}
          <Circle cx={130} cy={77} r={5.5} fill="#2E5BFF" />
          {/* Core highlight */}
          <Circle cx={128} cy={75} r={2} fill="rgba(255,255,255,0.6)" />
        </G>

        {/* Small "Ești aici" label near current pos */}
        <SvgText
          x={130}
          y={57}
          textAnchor="middle"
          fontSize={9}
          fontWeight="700"
          fill="#2E5BFF"
        >
          Ești aici
        </SvgText>
      </Svg>
    </View>
  );
};

/** Floor switcher — vertical frosted pill on map edge */
const FloorSwitcher: React.FC = () => (
  // KINETIC: Active floor indicator slides with spring (damping 18, stiffness 140)
  <View style={styles.floorSwitcher}>
    {FLOOR_OPTIONS.map((floor) => {
      const isActive = floor.id === ACTIVE_FLOOR;
      return (
        <Pressable
          key={floor.id}
          style={[
            styles.floorOption,
            isActive && styles.floorOptionActive,
          ]}
        >
          <Text
            style={[
              styles.floorOptionText,
              isActive && styles.floorOptionTextActive,
            ]}
          >
            {floor.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

/** Hairline divider */
const HairlineDivider: React.FC = () => <View style={styles.hairline} />;

/** Micro-label component */
const MicroLabel: React.FC<{ text: string }> = ({ text }) => (
  <Text style={styles.microLabel}>{text}</Text>
);

/** Navigation progress bar */
const ProgressBar: React.FC<{ percent: number }> = ({ percent }) => (
  <View style={styles.progressBarTrack}>
    <View style={[styles.progressBarFill, { width: `${percent}%` }]} />
  </View>
);

/** Bottom navigation instruction sheet */
const NavigationSheet: React.FC = () => (
  // KINETIC: Sheet slides up from bottom with spring on route activation
  // (entering: FadeInUp.springify().damping(16).stiffness(120).delay(150))
  <View style={styles.navigationSheet}>
    {/* Primary instruction row */}
    <View style={styles.instructionRow}>
      <DirectionArrow direction={CURRENT_INSTRUCTION.direction} />
      <View style={styles.instructionTextContainer}>
        <Text style={styles.instructionPrimary}>
          În {CURRENT_INSTRUCTION.distanceMeters} m, {CURRENT_INSTRUCTION.directionLabel}
        </Text>
        <Text style={styles.instructionSecondary}>
          spre {CURRENT_INSTRUCTION.towards}
        </Text>
      </View>
    </View>

    <HairlineDivider />

    {/* Progress info row */}
    {/* RESPONSIVE: On compact (<360dp), sheet collapses to single instruction line */}
    {!IS_COMPACT && (
      <>
        <View style={styles.progressInfoRow}>
          <View style={styles.progressInfoColumn}>
            <MicroLabel text="DISTANȚĂ RĂMASĂ" />
            <Text style={styles.progressValue}>{ROUTE_PROGRESS.remainingMeters} m</Text>
          </View>
          <View style={styles.progressInfoColumn}>
            <MicroLabel text="TIMP ESTIMAT" />
            <Text style={styles.progressValue}>~{ROUTE_PROGRESS.estimatedMinutes} min</Text>
          </View>
        </View>

        {/* Mini progress bar */}
        <ProgressBar percent={ROUTE_PROGRESS.progressPercent} />
      </>
    )}
  </View>
);

/** Tab bar item type */
interface TabItem {
  label: string;
  icon: string;
}

/** Floating Glass Tab Bar — activeTab=1 (Hartă) */
const FloatingGlassTabBar: React.FC = () => {
  const tabs: TabItem[] = [
    { label: 'Acasă', icon: '🏠' },
    { label: 'Hartă', icon: '🗺' },
    { label: 'Zbor', icon: '✈' },
    { label: 'Servicii', icon: '🛎' },
    { label: 'Profil', icon: '👤' },
  ];

  const activeIndex = 1;

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab, index) => {
        const isActive = index === activeIndex;
        return (
          <Pressable key={tab.label} style={styles.tabItem}>
            <Text style={[styles.tabIcon, isActive && styles.tabIconActive]}>
              {tab.icon}
            </Text>
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
            {isActive && <View style={styles.tabIndicator} />}
          </Pressable>
        );
      })}
    </View>
  );
};

// ─── Main Screen ────────────────────────────────────────────────────────────────

const HartaScreen: React.FC = () => {
  return (
    <View style={styles.screen}>
      <AtmosphericBackground />

      <View style={styles.content}>
        {/* ── Top Header Area ── */}
        {/* KINETIC: fadeInUp delay 0ms */}
        <View style={styles.headerArea}>
          <CompactFlightHeaderPill />

          <View style={styles.titleRow}>
            <View style={styles.titleColumn}>
              <Text style={styles.screenTitle}>Hartă</Text>
              <Text style={styles.screenSubtitle}>
                Etaj 0 · Plecări · spre Poarta 3
              </Text>
            </View>

            {/* Layers toggle button */}
            <Pressable style={styles.layersButton}>
              {/* KINETIC: spring scale 0.97 on press */}
              <Text style={styles.layersIcon}>☰</Text>
              <Text style={styles.layersLabel}>Straturi</Text>
            </Pressable>
          </View>
        </View>

        {/* ── Map Container ── */}
        {/* KINETIC: fadeInUp delay 50ms */}
        <View style={styles.mapCard}>
          <IndoorMapSvg />
          {/* Floor switcher floating on right edge */}
          <FloorSwitcher />
        </View>

        {/* ── Bottom Navigation Sheet ── */}
        {/* CRITICAL: This sheet sits cleanly ABOVE the FloatingGlassTabBar with ≥8pt gap */}
        {/* KINETIC: fadeInUp delay 100ms, spring slide-up on route activation */}
        <NavigationSheet />
      </View>

      {/* ── Floating Glass Tab Bar ── */}
      <FloatingGlassTabBar />
    </View>
  );
};

// ─── Styles ─────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // ── Screen ──
  screen: {
    flex: 1,
    backgroundColor: '#0B1120',
  },
  content: {
    flex: 1,
    paddingTop: 54,
    paddingHorizontal: IS_COMPACT ? 8 : 16,
    paddingBottom: 100, // space for tab bar + sheet gap
  },

  // ── Atmospheric Background (lighter variant) ──
  atmosphericBg: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  skyBandLight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.55,
    backgroundColor: '#C8DAFE',
    opacity: 0.45,
  },
  horizonGlowLight: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.35,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.3,
    backgroundColor: '#E0CFFC',
    opacity: 0.35,
    borderRadius: 200,
  },
  dawnTintLight: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.45,
    backgroundColor: '#1E293B',
    opacity: 0.55,
  },

  // ── Flight Header Pill ──
  flightPill: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 999,
    paddingHorizontal: IS_COMPACT ? 12 : 16,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: IS_COMPACT ? 10 : 14,
  },
  flightPillText: {
    fontSize: IS_COMPACT ? 11 : 12,
    fontWeight: '600',
    color: '#1E293B',
    letterSpacing: 0.3,
  },

  // ── Header Area ──
  headerArea: {
    marginBottom: IS_COMPACT ? 8 : 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleColumn: {
    flex: 1,
  },
  screenTitle: {
    fontSize: IS_COMPACT ? 22 : 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  screenSubtitle: {
    fontSize: IS_COMPACT ? 12 : 13,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },

  // ── Layers Button ──
  layersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.7)',
    borderLeftColor: 'rgba(255, 255, 255, 0.6)',
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
    borderRightColor: 'rgba(255, 255, 255, 0.25)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    gap: 5,
  },
  layersIcon: {
    fontSize: 14,
    color: '#2E5BFF',
  },
  layersLabel: {
    fontSize: IS_COMPACT ? 11 : 12,
    fontWeight: '600',
    color: '#2E5BFF',
  },

  // ── Map Card ──
  mapCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderLeftColor: 'rgba(255, 255, 255, 0.7)',
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    borderRightColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 6,
    marginBottom: IS_COMPACT ? 8 : 12,
  },

  // ── Map SVG Container ──
  mapSvgContainer: {
    flex: 1,
    backgroundColor: '#F0F4FF',
    borderRadius: 26,
    margin: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: IS_COMPACT ? 8 : 16,
  },

  // ── Floor Switcher ──
  floorSwitcher: {
    position: 'absolute',
    right: 14,
    top: '38%',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.9)',
    borderLeftColor: 'rgba(255, 255, 255, 0.75)',
    borderBottomColor: 'rgba(255, 255, 255, 0.3)',
    borderRightColor: 'rgba(255, 255, 255, 0.35)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    gap: 2,
  },
  floorOption: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floorOptionActive: {
    backgroundColor: 'rgba(46, 91, 255, 0.15)',
  },
  floorOptionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94A3B8',
  },
  floorOptionTextActive: {
    color: '#2E5BFF',
  },

  // ── Navigation Sheet ──
  navigationSheet: {
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 24,
    paddingHorizontal: IS_COMPACT ? 14 : 18,
    paddingVertical: IS_COMPACT ? 12 : 16,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderLeftColor: 'rgba(255, 255, 255, 0.7)',
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    borderRightColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
    marginBottom: 8, // ≥8pt gap above tab bar
  },

  // ── Instruction Row ──
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  directionArrowContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(46, 91, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionArrowText: {
    fontSize: 24,
    color: '#2E5BFF',
    fontWeight: '700',
  },
  instructionTextContainer: {
    flex: 1,
  },
  instructionPrimary: {
    fontSize: IS_COMPACT ? 14 : 16,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  instructionSecondary: {
    fontSize: IS_COMPACT ? 11 : 13,
    fontWeight: '400',
    color: '#64748B',
    marginTop: 2,
  },

  // ── Hairline Divider ──
  hairline: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(148, 163, 184, 0.25)',
    marginVertical: IS_COMPACT ? 10 : 14,
  },

  // ── Progress Info ──
  progressInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressInfoColumn: {
    flex: 1,
  },
  microLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  progressValue: {
    fontSize: IS_COMPACT ? 16 : 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },

  // ── Progress Bar ──
  progressBarTrack: {
    height: 4,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 999,
    // Simulating gradient #2E5BFF → #6366F1 → #8B5CF6
    // In real implementation: use LinearGradient from expo-linear-gradient or react-native-linear-gradient
    backgroundColor: '#6366F1',
  },

  // ── Floating Glass Tab Bar ──
  tabBar: {
    position: 'absolute',
    bottom: 16,
    left: IS_COMPACT ? 8 : 16,
    right: IS_COMPACT ? 8 : 16,
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 28,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderLeftColor: 'rgba(255, 255, 255, 0.7)',
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    borderRightColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabIcon: {
    fontSize: IS_COMPACT ? 18 : 20,
    marginBottom: 2,
    opacity: 0.55,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: IS_COMPACT ? 9 : 10,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: '#2E5BFF',
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    width: 20,
    height: 3,
    borderRadius: 999,
    backgroundColor: '#2E5BFF',
  },
});

export default HartaScreen;
export { HartaScreen };
