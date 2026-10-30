/**
 * 02_BiletulTauSketch.tsx
 * "Biletul Tău" — Boarding Pass Screen
 * Apple Wallet meets VisionOS boarding pass design
 *
 * Aeroportul Craiova · AirportApp
 * React Native 0.88 · TypeScript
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
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
  Circle,
  Line,
  Path,
} from 'react-native-svg';
// import Animated from 'react-native-reanimated';
// import { useSharedValue, useAnimatedStyle, withSpring, withTiming, withDelay, withRepeat, withSequence, interpolate } from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Mock Data ───────────────────────────────────────────────────────
interface FlightData {
  airline: string;
  airlineCode: string;
  flightNumber: string;
  aircraft: string;
  originCode: string;
  originCity: string;
  destinationCode: string;
  destinationCity: string;
  date: string;
  departureTime: string;
  departureTimezone: string;
  arrivalTime: string;
  arrivalTimezone: string;
  duration: string;
  gate: string;
  boardingTime: string;
  seat: string;
  passenger: string;
  group: string;
  pnr: string;
  status: string;
}

const FLIGHT: FlightData = {
  airline: 'Wizz Air',
  airlineCode: 'W6',
  flightNumber: 'W6 3541',
  aircraft: 'A321neo',
  originCode: 'CRA',
  originCity: 'Craiova',
  destinationCode: 'LTN',
  destinationCity: 'Londra Luton',
  date: '31 Octombrie 2026',
  departureTime: '10:40',
  departureTimezone: 'EET',
  arrivalTime: '11:50',
  arrivalTimezone: 'GMT',
  duration: '3 h 10 min',
  gate: '3',
  boardingTime: '10:00',
  seat: '14C',
  passenger: 'POPESCU/ION',
  group: '2',
  pnr: 'ABC123',
  status: 'LA TIMP',
};

// ─── Barcode placeholder widths ──────────────────────────────────────
const BARCODE_PATTERN: number[] = [
  3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 1,
  2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 1,
  2, 1, 3, 2, 1, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1,
  3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 1, 3,
];

// ─── Atmospheric Background ─────────────────────────────────────────
const AtmosphericBackground: React.FC = () => (
  <View style={StyleSheet.absoluteFill}>
    <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT} style={StyleSheet.absoluteFill}>
      <Defs>
        <SvgLinearGradient id="skyDawn" x1="0" y1="0" x2="0.3" y2="1">
          <Stop offset="0" stopColor="#0F172A" />
          <Stop offset="0.3" stopColor="#1E3A5F" />
          <Stop offset="0.55" stopColor="#3B6CB5" />
          <Stop offset="0.75" stopColor="#7BA4DB" />
          <Stop offset="0.88" stopColor="#F4A261" />
          <Stop offset="1" stopColor="#FFECD2" />
        </SvgLinearGradient>
      </Defs>
      <Rect x="0" y="0" width={SCREEN_WIDTH} height={SCREEN_HEIGHT} fill="url(#skyDawn)" />
    </Svg>
  </View>
);

// ─── Top Toast Pill ──────────────────────────────────────────────────
// KINETIC: Slides in from top with spring (translateY: -60 → 0, damping 14, stiffness 120), auto-dismiss after 4s with fadeOut
const TopToastPill: React.FC = () => (
  <View style={styles.toastContainer}>
    <View style={styles.toastPill}>
      <Text style={styles.toastText}>✓ Bilet adăugat · îl găsești și în Profil</Text>
    </View>
  </View>
);

// ─── Airline Header ──────────────────────────────────────────────────
const AirlineHeader: React.FC = () => (
  <View style={styles.airlineHeader}>
    <View style={styles.airlineRow}>
      {/* Wizz Air magenta logo placeholder */}
      <View style={styles.airlineLogoPill}>
        <Text style={styles.airlineLogoText}>W</Text>
      </View>
      <Text style={styles.airlineName}>{FLIGHT.airline} · {FLIGHT.flightNumber}</Text>
    </View>
    <View style={styles.airlineBadgesRow}>
      <View style={styles.aircraftBadge}>
        <Text style={styles.aircraftBadgeText}>{FLIGHT.aircraft}</Text>
      </View>
      <View style={styles.statusBadge}>
        <Text style={styles.statusBadgeText}>{FLIGHT.status}</Text>
      </View>
    </View>
  </View>
);

// ─── Route Hero Section ──────────────────────────────────────────────
// KINETIC: Route codes entrance: spring scale from 0.8, stagger 100ms (useSharedValue + withSpring + withDelay)
const RouteHero: React.FC = () => (
  <View style={styles.routeHeroContainer}>
    {/* Origin */}
    <View style={styles.routeEndpoint}>
      <Text style={styles.routeCode}>{FLIGHT.originCode}</Text>
      <Text style={styles.routeCityCaption}>{FLIGHT.originCity}</Text>
      <Text style={styles.routeTimeCaption}>{FLIGHT.departureTime} {FLIGHT.departureTimezone}</Text>
    </View>

    {/* Flight Path */}
    <View style={styles.flightPathContainer}>
      <Svg width={120} height={32} viewBox="0 0 120 32">
        {/* Dotted path line */}
        <Line
          x1="0"
          y1="16"
          x2="48"
          y2="16"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeDasharray="3,3"
        />
        <Line
          x1="72"
          y1="16"
          x2="120"
          y2="16"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeDasharray="3,3"
        />
        {/* Airplane icon */}
        <Path
          d="M60 8 L68 16 L60 24 L62 16 Z"
          fill="#2E5BFF"
        />
        <Circle cx="60" cy="16" r="3" fill="#2E5BFF" />
      </Svg>
      <Text style={styles.durationCaption}>{FLIGHT.duration}</Text>
    </View>

    {/* Destination */}
    <View style={styles.routeEndpoint}>
      <Text style={styles.routeCode}>{FLIGHT.destinationCode}</Text>
      <Text style={styles.routeCityCaption}>{FLIGHT.destinationCity}</Text>
      <Text style={styles.routeTimeCaption}>{FLIGHT.arrivalTime} {FLIGHT.arrivalTimezone}</Text>
    </View>
  </View>
);

// ─── Primary Metrics Strip ──────────────────────────────────────────
interface MetricColumnProps {
  label: string;
  value: string;
  isHeroNumber?: boolean;
}

const MetricColumn: React.FC<MetricColumnProps> = ({ label, value, isHeroNumber = false }) => (
  <View style={styles.metricColumn}>
    <Text style={styles.microLabel}>{label}</Text>
    <Text style={isHeroNumber ? styles.metricHeroNumber : styles.metricValue}>{value}</Text>
  </View>
);

const PrimaryMetricsStrip: React.FC = () => (
  <View style={styles.metricsStrip}>
    <MetricColumn label="POARTĂ" value={FLIGHT.gate} isHeroNumber />
    <View style={styles.verticalDivider} />
    <MetricColumn label="ÎMBARCARE" value={FLIGHT.boardingTime} />
    <View style={styles.verticalDivider} />
    <MetricColumn label="LOC" value={FLIGHT.seat} isHeroNumber />
  </View>
);

// ─── Secondary Info Row ─────────────────────────────────────────────
const SecondaryInfoRow: React.FC = () => (
  <View style={styles.secondaryInfoContainer}>
    <View style={styles.hairlineDivider} />
    <View style={styles.secondaryInfoRow}>
      <View style={styles.secondaryInfoItem}>
        <Text style={styles.secondaryLabel}>PASAGER</Text>
        <Text style={styles.secondaryValue}>{FLIGHT.passenger}</Text>
      </View>
      <View style={styles.secondaryInfoItem}>
        <Text style={styles.secondaryLabel}>GRUPA</Text>
        <Text style={styles.secondaryValue}>{FLIGHT.group}</Text>
      </View>
      <View style={styles.secondaryInfoItem}>
        <Text style={styles.secondaryLabel}>PNR</Text>
        <Text style={styles.secondaryValue}>{FLIGHT.pnr}</Text>
      </View>
    </View>
  </View>
);

// ─── Perforated Divider ─────────────────────────────────────────────
const PerforatedDivider: React.FC = () => {
  const dotCount = 28;
  const dots: number[] = Array.from({ length: dotCount }, (_, i) => i);

  return (
    <View style={styles.perforatedContainer}>
      {/* Left cutout */}
      <View style={styles.perforatedCutoutLeft} />
      {/* Dots */}
      <View style={styles.perforatedDotsRow}>
        {dots.map((i) => (
          <View key={i} style={styles.perforatedDot} />
        ))}
      </View>
      {/* Right cutout */}
      <View style={styles.perforatedCutoutRight} />
    </View>
  );
};

// ─── Barcode Section ────────────────────────────────────────────────
const BarcodeSection: React.FC = () => (
  <View style={styles.barcodeSection}>
    <View style={styles.barcodeArea}>
      {/* Date header */}
      <Text style={styles.barcodeDateCaption}>{FLIGHT.date}</Text>
      {/* Barcode lines */}
      <View style={styles.barcodeLines}>
        {BARCODE_PATTERN.map((width, index) => (
          <View
            key={index}
            style={[
              styles.barcodeLine,
              {
                width: width,
                backgroundColor: index % 2 === 0 ? '#1A1A2E' : 'transparent',
              },
            ]}
          />
        ))}
      </View>
      <Text style={styles.barcodeCaption}>Cod BCBP · Scanează la îmbarcare</Text>
    </View>
  </View>
);

// ─── Main Ticket Card ───────────────────────────────────────────────
const MainTicketCard: React.FC = () => (
  <View style={styles.ticketCard}>
    <AirlineHeader />
    <RouteHero />
    <PrimaryMetricsStrip />
    <SecondaryInfoRow />
    <PerforatedDivider />
    <BarcodeSection />
  </View>
);

// ─── Bottom CTA ─────────────────────────────────────────────────────
// KINETIC: Glowing pulse shadow animation on idle (withRepeat + withSequence shadowOpacity 0.3 → 0.7, 1500ms), spring scale 0.97 on press (withSpring damping 12)
const BottomCTA: React.FC = () => (
  <Pressable style={styles.ctaButton}>
    {/* Simulated gradient via layered background */}
    <View style={styles.ctaGradientLayer}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinearGradient id="ctaGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#2E5BFF" />
            <Stop offset="0.5" stopColor="#6366F1" />
            <Stop offset="1" stopColor="#8B5CF6" />
          </SvgLinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" rx="27" ry="27" fill="url(#ctaGrad)" />
      </Svg>
      <Text style={styles.ctaText}>Începe călătoria →</Text>
    </View>
  </Pressable>
);

// ─── Floating Glass Tab Bar ─────────────────────────────────────────
interface TabItem {
  icon: string;
  label: string;
  active: boolean;
}

const TAB_ITEMS: TabItem[] = [
  { icon: '🏠', label: 'Acasă', active: false },
  { icon: '🎫', label: 'Bilete', active: true },
  { icon: '🗺️', label: 'Hartă', active: false },
  { icon: '👤', label: 'Profil', active: false },
];

const FloatingGlassTabBar: React.FC = () => (
  <View style={styles.tabBarOuter}>
    <View style={styles.tabBar}>
      {TAB_ITEMS.map((tab, index) => (
        <View key={index} style={styles.tabItem}>
          <Text style={styles.tabIcon}>{tab.icon}</Text>
          <Text style={[styles.tabLabel, tab.active && styles.tabLabelActive]}>
            {tab.label}
          </Text>
          {tab.active && <View style={styles.tabActiveIndicator} />}
        </View>
      ))}
    </View>
  </View>
);

// ─── Main Screen ────────────────────────────────────────────────────
const BiletulTauScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <AtmosphericBackground />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TopToastPill />
        <MainTicketCard />
        <BottomCTA />
        {/* Spacer for tab bar */}
        <View style={styles.tabBarSpacer} />
      </ScrollView>

      <FloatingGlassTabBar />
    </View>
  );
};

// ─── StyleSheet ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // ── Layout ──
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 32,
  },

  // ── Toast Pill ──
  toastContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  toastPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#059669',
    letterSpacing: 0.2,
  },

  // ── Main Ticket Card (GlassCard) ──
  ticketCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 32,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderLeftColor: 'rgba(255, 255, 255, 0.75)',
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    borderRightColor: 'rgba(255, 255, 255, 0.30)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 32,
    elevation: 16,
    overflow: 'hidden',
  },

  // ── Airline Header ──
  airlineHeader: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  airlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  airlineLogoPill: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#CE2B7B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  airlineLogoText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  airlineName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    flex: 1,
  },
  airlineBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aircraftBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
  },
  aircraftBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  statusBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#059669',
    letterSpacing: 0.8,
  },

  // ── Route Hero ──
  routeHeroContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  routeEndpoint: {
    alignItems: 'center',
    flex: 1,
  },
  routeCode: {
    fontSize: 44,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -1,
    lineHeight: 50,
  },
  routeCityCaption: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 2,
  },
  routeTimeCaption: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2E5BFF',
    marginTop: 4,
  },
  flightPathContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1.2,
    paddingTop: 8,
  },
  durationCaption: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 4,
  },

  // ── Primary Metrics Strip (GlassSubCard) ──
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.65)',
    borderLeftColor: 'rgba(255, 255, 255, 0.55)',
    borderBottomColor: 'rgba(255, 255, 255, 0.20)',
    borderRightColor: 'rgba(255, 255, 255, 0.25)',
  },
  metricColumn: {
    flex: 1,
    alignItems: 'center',
  },
  microLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  metricHeroNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 34,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 24,
  },
  verticalDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(148, 163, 184, 0.25)',
  },

  // ── Secondary Info Row ──
  secondaryInfoContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  hairlineDivider: {
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.18)',
    marginBottom: 14,
  },
  secondaryInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secondaryInfoItem: {
    alignItems: 'center',
    flex: 1,
  },
  secondaryLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  secondaryValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    letterSpacing: 0.3,
  },

  // ── Perforated Divider ──
  perforatedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 0,
    position: 'relative',
    height: 24,
  },
  perforatedCutoutLeft: {
    width: 16,
    height: 24,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    marginLeft: -1,
  },
  perforatedCutoutRight: {
    width: 16,
    height: 24,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    marginRight: -1,
  },
  perforatedDotsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  perforatedDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(148, 163, 184, 0.30)',
  },

  // ── Barcode Section ──
  barcodeSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8,
  },
  barcodeArea: {
    backgroundColor: '#F8F6F1',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
  },
  barcodeDateCaption: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  barcodeLines: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    gap: 1,
    marginBottom: 14,
  },
  barcodeLine: {
    height: 56,
    minWidth: 1,
  },
  barcodeCaption: {
    fontSize: 11,
    fontWeight: '500',
    color: '#94A3B8',
    letterSpacing: 0.3,
  },

  // ── Bottom CTA ──
  ctaButton: {
    marginTop: 24,
    height: 54,
    borderRadius: 27,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.40,
    shadowRadius: 24,
    elevation: 12,
  },
  ctaGradientLayer: {
    flex: 1,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
    zIndex: 1,
  },

  // ── Floating Glass Tab Bar ──
  tabBarOuter: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 28,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderLeftColor: 'rgba(255, 255, 255, 0.75)',
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    borderRightColor: 'rgba(255, 255, 255, 0.30)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 3,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.3,
  },
  tabLabelActive: {
    color: '#2E5BFF',
  },
  tabActiveIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2E5BFF',
    marginTop: 3,
  },

  // ── Tab Bar Spacer ──
  tabBarSpacer: {
    height: 100,
  },
});

export default BiletulTauScreen;
export { BiletulTauScreen };
