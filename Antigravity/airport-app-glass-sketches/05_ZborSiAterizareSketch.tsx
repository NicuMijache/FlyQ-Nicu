/**
 * 05_ZborSiAterizareSketch.tsx
 * "Zbor / Flight" Screen — Live flight tracking with telemetry & landing sub-state
 * Aeroportul Craiova · AirportApp
 *
 * KINETIC SPECS (animation implementation notes):
 *  - Toggle switch slides with spring(damping:18, stiffness:220), bg color transitions 300ms
 *  - Bento grid cells stagger fade-up entrance (delay i*80ms, translateY 24→0, opacity 0→1)
 *  - Progress fill animates with ease timing 1200ms, airplane icon bobs ±2dp vertically (loop)
 *  - Airplane on route map moves along path with MotionPath interpolation, gentle yaw ±3°
 *  - Contrail fades behind airplane on route map (opacity gradient 1→0 over 60px)
 *  - Countdown timer updates every 60s with digit-roll animation (translateY spring)
 *  - Landing card entrance with celebratory spring bounce (scale 0.92→1, damping:12)
 *  - All cards: pressable spring scale 0.97 on press (damping:15, stiffness:200)
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
  Switch,
  useWindowDimensions,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Circle,
  Path,
  Line,
  G,
  Text as SvgText,
} from 'react-native-svg';

// ─── TYPES ──────────────────────────────────────────────────────────────────────

interface TelemetryCell {
  label: string;
  value: string;
  suffix: string;
  subCaption?: string;
  subCaptionColor?: string;
}

interface RouteWaypoint {
  name: string;
  x: number;
  y: number;
  isOrigin?: boolean;
  isDestination?: boolean;
}

interface LandingStep {
  icon: string;
  text: string;
  done: boolean;
}

type DataSourceType = 'gps' | 'estimated';

// ─── MOCK DATA ──────────────────────────────────────────────────────────────────

const FLIGHT = {
  code: 'W6 3541',
  airline: 'Wizz Air',
  aircraft: 'A321neo',
  origin: { code: 'CRA', city: 'Craiova', country: 'România', tz: 'EET' },
  destination: { code: 'LTN', city: 'Londra Luton', country: 'UK', tz: 'GMT' },
  departureTime: '10:40',
  arrivalTime: '11:50',
  totalDistanceKm: 2100,
  progressPercent: 15,
};

const TELEMETRY: TelemetryCell[] = [
  {
    label: 'ALTITUDINE',
    value: '11 052',
    suffix: 'm',
    subCaption: 'FL360',
    subCaptionColor: '#2E5BFF',
  },
  { label: 'VITEZĂ LA SOL', value: '774', suffix: 'km/h' },
  { label: 'TIMP RĂMAS', value: '2:53', suffix: '' },
  { label: 'DISTANȚĂ RĂMASĂ', value: '1 794', suffix: 'km' },
];

const WAYPOINTS: RouteWaypoint[] = [
  { name: 'CRA', x: 280, y: 155, isOrigin: true },
  { name: 'Budapesta', x: 225, y: 125 },
  { name: 'Viena', x: 175, y: 100 },
  { name: 'München', x: 120, y: 80 },
  { name: 'Bruxelles', x: 60, y: 50 },
  { name: 'LTN', x: 20, y: 30, isDestination: true },
];

const LANDING_STEPS: LandingStep[] = [
  { icon: '✓', text: 'Dezactivează modul avion', done: false },
  { icon: '→', text: 'Așteaptă debarcarea', done: false },
  { icon: '→', text: 'Urmează semnele spre Imigrări', done: false },
  { icon: '→', text: 'Ridică bagajele de la banda indicată', done: false },
];

// ─── ATMOSPHERIC BACKGROUND (Sky variant — deeper blue for airplane mode) ────

const AtmosphericBackground: React.FC = () => (
  <View style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="skyBg" x1="0" y1="0" x2="0.3" y2="1">
          <Stop offset="0" stopColor="#0B1A3E" />
          <Stop offset="0.25" stopColor="#122B6A" />
          <Stop offset="0.50" stopColor="#1B3FA0" />
          <Stop offset="0.75" stopColor="#3B6FD4" />
          <Stop offset="1" stopColor="#7EC8F2" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#skyBg)" />
    </Svg>
    {/* Floating blobs — blue-shifted for sky feel */}
    <View style={[styles.blob, styles.blobOne]} />
    <View style={[styles.blob, styles.blobTwo]} />
    <View style={[styles.blob, styles.blobThree]} />
  </View>
);

// ─── COMPACT FLIGHT HEADER PILL ─────────────────────────────────────────────────

const CompactFlightHeaderPill: React.FC = () => (
  <View style={styles.headerPill}>
    <Text style={styles.headerPillAirline}>✈  {FLIGHT.airline}</Text>
    <View style={styles.headerPillDivider} />
    <Text style={styles.headerPillCode}>{FLIGHT.code}</Text>
    <View style={styles.headerPillDivider} />
    <Text style={styles.headerPillAircraft}>{FLIGHT.aircraft}</Text>
  </View>
);

// ─── STATUS BADGE ───────────────────────────────────────────────────────────────

interface StatusBadgeProps {
  label: string;
  variant: 'green' | 'orange' | 'blue' | 'emerald';
}

const BADGE_COLORS: Record<StatusBadgeProps['variant'], { bg: string; text: string }> = {
  green: { bg: 'rgba(16, 185, 129, 0.14)', text: '#059669' },
  orange: { bg: 'rgba(245, 158, 11, 0.14)', text: '#D97706' },
  blue: { bg: 'rgba(46, 91, 255, 0.14)', text: '#2E5BFF' },
  emerald: { bg: 'rgba(16, 185, 129, 0.14)', text: '#059669' },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ label, variant }) => (
  <View style={[styles.badge, { backgroundColor: BADGE_COLORS[variant].bg }]}>
    <Text style={[styles.badgeText, { color: BADGE_COLORS[variant].text }]}>{label}</Text>
  </View>
);

// ─── AIRPLANE MODE TOGGLE CARD ──────────────────────────────────────────────────

interface AirplaneModeCardProps {
  enabled: boolean;
  onToggle: (val: boolean) => void;
  source: DataSourceType;
}

const AirplaneModeCard: React.FC<AirplaneModeCardProps> = ({ enabled, onToggle, source }) => (
  // KINETIC: Toggle switch slides with spring, background color transitions 300ms
  <View style={styles.glassCard}>
    <View style={styles.airplaneModeRow}>
      <Text style={styles.airplaneModeIcon}>✈️</Text>
      <Text style={styles.airplaneModeLabel}>Sunt în avion</Text>
      <Switch
        value={enabled}
        onValueChange={onToggle}
        trackColor={{ false: 'rgba(15,23,42,0.12)', true: 'rgba(46,91,255,0.35)' }}
        thumbColor={enabled ? '#2E5BFF' : '#CBD5E1'}
        style={styles.airplaneModeSwitch}
      />
    </View>
    <View style={styles.airplaneModeSourceRow}>
      {source === 'gps' ? (
        <StatusBadge label="Sursă: GPS · ±15 m" variant="green" />
      ) : (
        <StatusBadge label="Sursă: Estimare din orar" variant="orange" />
      )}
    </View>
  </View>
);

// ─── TELEMETRY BENTO GRID ───────────────────────────────────────────────────────

interface BentoCellProps {
  cell: TelemetryCell;
  isCompact: boolean;
  index: number;
}

const BentoCell: React.FC<BentoCellProps> = ({ cell, isCompact, index }) => (
  // KINETIC: staggered fade-up entrance (delay index*80ms, translateY 24→0, opacity 0→1)
  <Pressable
    style={({ pressed }) => [
      styles.glassSubCard,
      styles.bentoCell,
      isCompact && styles.bentoCellCompact,
      // KINETIC: spring scale 0.97 on press
      pressed && styles.pressedScale,
    ]}
  >
    <Text style={styles.microLabel}>{cell.label}</Text>
    <View style={styles.heroRow}>
      <Text style={[styles.heroNumberSmall, isCompact && styles.heroNumberCompact]}>
        {cell.value}
      </Text>
      {cell.suffix !== '' && (
        <Text style={styles.heroSuffix}> {cell.suffix}</Text>
      )}
    </View>
    {cell.subCaption != null && (
      <Text style={[styles.subCaption, { color: cell.subCaptionColor ?? '#64748B' }]}>
        {cell.subCaption}
      </Text>
    )}
    {/* KINETIC: If TIMP RĂMAS, updates every 60s with digit-roll animation */}
    {cell.label === 'TIMP RĂMAS' && (
      <Text style={styles.countdownHint}>{'// live countdown'}</Text>
    )}
  </Pressable>
);

const TelemetryBentoGrid: React.FC<{ isCompact: boolean }> = ({ isCompact }) => (
  <View style={styles.bentoGrid}>
    {TELEMETRY.map((cell, i) => (
      <BentoCell key={cell.label} cell={cell} isCompact={isCompact} index={i} />
    ))}
  </View>
);

// ─── FLIGHT PROGRESS BAR ────────────────────────────────────────────────────────

const FlightProgressBar: React.FC = () => (
  // KINETIC: Progress fill animates with ease timing, airplane icon bobs gently
  <View style={styles.progressContainer}>
    <View style={styles.progressLabels}>
      <Text style={styles.progressLabelOrigin}>{FLIGHT.origin.code}</Text>
      <Text style={styles.progressLabelDest}>{FLIGHT.destination.code}</Text>
    </View>
    <View style={styles.progressTrack}>
      <View style={styles.progressFillOuter}>
        <Svg width={`${FLIGHT.progressPercent}%`} height={6}>
          <Defs>
            <LinearGradient id="progressGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#1B2F8F" />
              <Stop offset="0.5" stopColor="#2E5BFF" />
              <Stop offset="1" stopColor="#5B9BFF" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="6" rx="3" fill="url(#progressGrad)" />
        </Svg>
      </View>
      {/* Airplane indicator at the edge of fill */}
      {/* KINETIC: airplane icon bobs ±2dp vertically in a loop */}
      <View
        style={[
          styles.progressAirplaneIndicator,
          { left: `${FLIGHT.progressPercent}%` as unknown as number },
        ]}
      >
        <Text style={styles.progressAirplaneIcon}>✈</Text>
      </View>
    </View>
    <View style={styles.progressMeta}>
      <Text style={styles.progressMetaText}>
        {FLIGHT.departureTime} {FLIGHT.origin.tz}
      </Text>
      <Text style={styles.progressMetaText}>
        {FLIGHT.arrivalTime} {FLIGHT.destination.tz}
      </Text>
    </View>
  </View>
);

// ─── ROUTE MAP CARD (SCHEMATIC) ─────────────────────────────────────────────────

const RouteMapCard: React.FC = () => {
  const progressFraction = FLIGHT.progressPercent / 100;
  // Interpolate airplane position along waypoints
  const totalSegments = WAYPOINTS.length - 1;
  const segIndex = Math.min(
    Math.floor(progressFraction * totalSegments),
    totalSegments - 1,
  );
  const segFrac = (progressFraction * totalSegments) - segIndex;
  const planeX =
    WAYPOINTS[segIndex].x + (WAYPOINTS[segIndex + 1].x - WAYPOINTS[segIndex].x) * segFrac;
  const planeY =
    WAYPOINTS[segIndex].y + (WAYPOINTS[segIndex + 1].y - WAYPOINTS[segIndex].y) * segFrac;

  // Build path string for a smooth curve through waypoints
  const buildPathD = (): string => {
    if (WAYPOINTS.length < 2) return '';
    let d = `M ${WAYPOINTS[0].x} ${WAYPOINTS[0].y}`;
    for (let i = 1; i < WAYPOINTS.length; i++) {
      const prev = WAYPOINTS[i - 1];
      const curr = WAYPOINTS[i];
      const cpx1 = prev.x + (curr.x - prev.x) * 0.4;
      const cpy1 = prev.y;
      const cpx2 = prev.x + (curr.x - prev.x) * 0.6;
      const cpy2 = curr.y;
      d += ` C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const pathD = buildPathD();

  return (
    // KINETIC: Airplane moves along path with MotionPath interpolation, gentle yaw ±3°, contrail fades behind
    <View style={styles.glassCard}>
      <View style={styles.routeMapHeader}>
        <Text style={styles.routeMapTitle}>Traseu zbor</Text>
        <StatusBadge label="● LIVE" variant="blue" />
      </View>
      <View style={styles.routeMapContainer}>
        <Svg width="100%" height={190} viewBox="0 0 320 190">
          {/* Background */}
          <Rect x="0" y="0" width="320" height="190" rx="14" fill="#F0F4FF" />

          {/* Dashed future path (full) */}
          <Path
            d={pathD}
            stroke="#CBD5E1"
            strokeWidth={2}
            strokeDasharray="6,4"
            fill="none"
          />

          {/* Solid traveled path — we clip this visually by drawing over the first segment */}
          <Path
            d={`M ${WAYPOINTS[0].x} ${WAYPOINTS[0].y} C ${
              WAYPOINTS[0].x + (WAYPOINTS[1].x - WAYPOINTS[0].x) * 0.4
            } ${WAYPOINTS[0].y}, ${
              WAYPOINTS[0].x + (WAYPOINTS[1].x - WAYPOINTS[0].x) * 0.6
            } ${WAYPOINTS[1].y}, ${planeX} ${planeY}`}
            stroke="#2E5BFF"
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
          />

          {/* Waypoint dots & labels */}
          {WAYPOINTS.map((wp) => (
            <G key={wp.name}>
              <Circle
                cx={wp.x}
                cy={wp.y}
                r={wp.isOrigin ? 5 : wp.isDestination ? 5 : 3}
                fill={
                  wp.isOrigin
                    ? '#059669'
                    : wp.isDestination
                      ? '#EF4444'
                      : '#94A3B8'
                }
              />
              <SvgText
                x={wp.x}
                y={wp.y - 10}
                fontSize={wp.isOrigin || wp.isDestination ? 11 : 9}
                fontWeight={wp.isOrigin || wp.isDestination ? '700' : '500'}
                fill={wp.isOrigin || wp.isDestination ? '#0F172A' : '#64748B'}
                textAnchor="middle"
              >
                {wp.name}
              </SvgText>
            </G>
          ))}

          {/* Airplane icon at current position */}
          <G>
            {/* Contrail effect */}
            <Line
              x1={WAYPOINTS[0].x}
              y1={WAYPOINTS[0].y}
              x2={planeX}
              y2={planeY}
              stroke="rgba(46,91,255,0.12)"
              strokeWidth={8}
              strokeLinecap="round"
            />
            <Circle cx={planeX} cy={planeY} r={8} fill="rgba(46,91,255,0.15)" />
            <SvgText
              x={planeX}
              y={planeY + 4}
              fontSize={14}
              textAnchor="middle"
              fill="#2E5BFF"
            >
              ✈
            </SvgText>
          </G>
        </Svg>
      </View>
    </View>
  );
};

// ─── LANDING SUB-SECTION ────────────────────────────────────────────────────────

interface LandingSectionProps {
  visible: boolean;
}

const LandingSection: React.FC<LandingSectionProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    // KINETIC: Landing card entrance with celebratory spring bounce, confetti particles optional
    <View style={styles.landingSectionWrapper}>
      <Text style={styles.landingHeadline}>Aterizare</Text>
      <View style={styles.glassCard}>
        <Text style={styles.landingTitle}>Aterizat la Londra Luton</Text>

        <View style={styles.landingTimeRow}>
          <Text style={styles.landingHeroTime}>11:47</Text>
          <StatusBadge label="GMT" variant="blue" />
        </View>

        <Text style={styles.landingTimezone}>
          Diferența de fus orar: -2h față de România (EET)
        </Text>

        {/* Hairline Divider */}
        <View style={styles.hairlineDivider} />

        <Text style={styles.landingNextStepsTitle}>Pașii următori:</Text>
        {LANDING_STEPS.map((step, i) => (
          <View key={i} style={styles.landingStepRow}>
            <View
              style={[
                styles.landingStepIconBg,
                step.done && styles.landingStepIconBgDone,
              ]}
            >
              <Text
                style={[
                  styles.landingStepIcon,
                  step.done && styles.landingStepIconDone,
                ]}
              >
                {step.icon}
              </Text>
            </View>
            <Text
              style={[
                styles.landingStepText,
                step.done && styles.landingStepTextDone,
              ]}
            >
              {step.text}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ─── FLOATING GLASS TAB BAR ─────────────────────────────────────────────────────

interface TabItem {
  label: string;
  icon: string;
}

const TAB_ITEMS: TabItem[] = [
  { label: 'Acasă', icon: '🏠' },
  { label: 'Bilet', icon: '🎫' },
  { label: 'Zbor', icon: '✈️' },
  { label: 'Hartă', icon: '🗺️' },
  { label: 'Profil', icon: '👤' },
];

const FloatingGlassTabBar: React.FC<{ activeTab: number }> = ({ activeTab }) => (
  <View style={styles.tabBarOuter}>
    <View style={styles.tabBarInner}>
      {TAB_ITEMS.map((tab, i) => {
        const isActive = i === activeTab;
        return (
          <Pressable
            key={tab.label}
            style={[styles.tabBarItem, isActive && styles.tabBarItemActive]}
          >
            <Text style={[styles.tabBarIcon, isActive && styles.tabBarIconActive]}>
              {tab.icon}
            </Text>
            <Text style={[styles.tabBarLabel, isActive && styles.tabBarLabelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

// ─── MAIN SCREEN ────────────────────────────────────────────────────────────────

const ZborScreen: React.FC = () => {
  const [airplaneMode, setAirplaneMode] = useState<boolean>(true);
  const [showLanding, setShowLanding] = useState<boolean>(false);
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const dataSource: DataSourceType = airplaneMode ? 'gps' : 'estimated';

  return (
    <View style={styles.root}>
      <AtmosphericBackground />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Compact Flight Header Pill */}
        <CompactFlightHeaderPill />

        {/* Route Summary Mini-Row */}
        <View style={styles.routeSummaryRow}>
          <Text style={styles.routeCode}>{FLIGHT.origin.code}</Text>
          <View style={styles.routeArrowLine}>
            <View style={styles.routeArrowDash} />
            <Text style={styles.routeArrowIcon}>›</Text>
          </View>
          <Text style={styles.routeCodeDest}>{FLIGHT.destination.code}</Text>
        </View>

        {/* In-flight status badge */}
        <View style={styles.statusRow}>
          <StatusBadge label="● În zbor" variant="blue" />
        </View>

        {/* 2. Airplane Mode Toggle Card */}
        <AirplaneModeCard
          enabled={airplaneMode}
          onToggle={setAirplaneMode}
          source={dataSource}
        />

        {/* 3. Telemetry Bento Grid */}
        <TelemetryBentoGrid isCompact={isCompact} />

        {/* 4. Flight Progress Bar */}
        <View style={styles.glassCard}>
          <Text style={styles.sectionLabel}>PROGRES ZBOR</Text>
          <FlightProgressBar />
        </View>

        {/* 5. Route Map Card */}
        <RouteMapCard />

        {/* 6. Landing Sub-Section */}
        <LandingSection visible={showLanding} />

        {/* Debug toggle for landing view */}
        <Pressable
          style={styles.debugToggle}
          onPress={() => setShowLanding(!showLanding)}
        >
          <Text style={styles.debugToggleText}>
            {showLanding ? 'Ascunde aterizarea' : 'Simulează aterizarea'}
          </Text>
        </Pressable>

        {/* Bottom spacing for tab bar */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Floating Glass Tab Bar */}
      <FloatingGlassTabBar activeTab={2} />
    </View>
  );
};

// ─── STYLES ─────────────────────────────────────────────────────────────────────

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const styles = StyleSheet.create({
  // ── Root ────────────────────────────────────
  root: {
    flex: 1,
    backgroundColor: '#0B1A3E',
  },

  // ── Atmospheric blobs ───────────────────────
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
  blobOne: {
    width: 340,
    height: 340,
    backgroundColor: 'rgba(46, 91, 255, 0.18)',
    top: -60,
    left: -80,
  },
  blobTwo: {
    width: 260,
    height: 260,
    backgroundColor: 'rgba(99, 102, 241, 0.14)',
    top: 280,
    right: -60,
  },
  blobThree: {
    width: 200,
    height: 200,
    backgroundColor: 'rgba(91, 155, 255, 0.10)',
    bottom: 120,
    left: 40,
  },

  // ── Scroll ──────────────────────────────────
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  // ── Header Pill ─────────────────────────────
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    marginBottom: 16,
  },
  headerPillAirline: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerPillDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginHorizontal: 10,
  },
  headerPillCode: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  headerPillAircraft: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.7)',
  },

  // ── Route Summary ───────────────────────────
  routeSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  routeCode: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  routeCodeDest: {
    fontSize: 28,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.65)',
    letterSpacing: 1,
  },
  routeArrowLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 14,
  },
  routeArrowDash: {
    width: 40,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1,
  },
  routeArrowIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    marginLeft: 2,
  },

  // ── Status row ──────────────────────────────
  statusRow: {
    alignItems: 'center',
    marginBottom: 20,
  },

  // ── Glass Card ──────────────────────────────
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 28,
    padding: 20,
    marginBottom: 16,
    // Specular borders
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    borderTopColor: 'rgba(255, 255, 255, 0.80)',
    borderLeftColor: 'rgba(255, 255, 255, 0.72)',
    borderBottomColor: 'rgba(255, 255, 255, 0.30)',
    borderRightColor: 'rgba(255, 255, 255, 0.35)',
    // Indigo-tinted shadow
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },

  // ── Glass Sub-Card ──────────────────────────
  glassSubCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.40)',
    borderTopColor: 'rgba(255, 255, 255, 0.60)',
    borderLeftColor: 'rgba(255, 255, 255, 0.50)',
    borderBottomColor: 'rgba(255, 255, 255, 0.20)',
    borderRightColor: 'rgba(255, 255, 255, 0.25)',
  },

  // ── Pressed state ───────────────────────────
  pressedScale: {
    opacity: 0.92,
    transform: [{ scale: 0.97 }],
  },

  // ── Badges ──────────────────────────────────
  badge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // ── Airplane Mode Card ──────────────────────
  airplaneModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  airplaneModeIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  airplaneModeLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  airplaneModeSwitch: {
    // Default styling for Switch
  },
  airplaneModeSourceRow: {
    marginTop: 12,
  },

  // ── Section Label ───────────────────────────
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },

  // ── Micro Labels ────────────────────────────
  microLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },

  // ── Hero Numbers ────────────────────────────
  heroRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  heroNumberSmall: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  heroNumberCompact: {
    fontSize: 26,
  },
  heroSuffix: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 2,
  },
  subCaption: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  countdownHint: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 4,
    fontStyle: 'italic',
  },

  // ── Bento Grid ──────────────────────────────
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  bentoCell: {
    width: (SCREEN_WIDTH - 40 - 12) / 2, // 20px padding each side, 12px gap
    minHeight: 110,
  },
  bentoCellCompact: {
    width: (SCREEN_WIDTH - 40 - 12) / 2,
    minHeight: 95,
  },

  // ── Progress Bar ────────────────────────────
  progressContainer: {
    marginTop: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabelOrigin: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2E5BFF',
    letterSpacing: 0.5,
  },
  progressLabelDest: {
    fontSize: 13,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.08)',
    borderRadius: 3,
    overflow: 'visible',
    position: 'relative',
  },
  progressFillOuter: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    width: '100%',
  },
  progressAirplaneIndicator: {
    position: 'absolute',
    top: -11,
    marginLeft: -10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressAirplaneIcon: {
    fontSize: 16,
    color: '#2E5BFF',
    // KINETIC: bobs ±2dp vertically in a loop
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressMetaText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.3,
  },

  // ── Route Map ───────────────────────────────
  routeMapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  routeMapTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  routeMapContainer: {
    borderRadius: 14,
    overflow: 'hidden',
  },

  // ── Landing Section ─────────────────────────
  landingSectionWrapper: {
    marginTop: 8,
  },
  landingHeadline: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  landingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  landingTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  landingHeroTime: {
    fontSize: 44,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -1,
  },
  landingTimezone: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 16,
  },

  // ── Hairline Divider ────────────────────────
  hairlineDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(15, 23, 42, 0.10)',
    marginVertical: 16,
  },

  // ── Landing Steps ───────────────────────────
  landingNextStepsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  landingStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  landingStepIconBg: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(46, 91, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  landingStepIconBgDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
  },
  landingStepIcon: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2E5BFF',
  },
  landingStepIconDone: {
    color: '#059669',
  },
  landingStepText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
    flex: 1,
  },
  landingStepTextDone: {
    color: '#059669',
    textDecorationLine: 'line-through',
  },

  // ── Debug Toggle ────────────────────────────
  debugToggle: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  debugToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },

  // ── Tab Bar ─────────────────────────────────
  tabBarOuter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  tabBarInner: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 28,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    borderTopColor: 'rgba(255, 255, 255, 0.80)',
    borderLeftColor: 'rgba(255, 255, 255, 0.72)',
    borderBottomColor: 'rgba(255, 255, 255, 0.30)',
    borderRightColor: 'rgba(255, 255, 255, 0.35)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 12,
  },
  tabBarItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 20,
  },
  tabBarItemActive: {
    backgroundColor: 'rgba(46, 91, 255, 0.12)',
  },
  tabBarIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  tabBarIconActive: {
    // Active icon styling — could apply scale
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.3,
  },
  tabBarLabelActive: {
    color: '#2E5BFF',
    fontWeight: '700',
  },

  // ── Bottom Spacer ───────────────────────────
  bottomSpacer: {
    height: 100,
  },
});

export default ZborScreen;
export { ZborScreen };
