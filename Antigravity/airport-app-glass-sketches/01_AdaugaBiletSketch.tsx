/**
 * 01_AdaugaBiletSketch.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * "Adaugă Bilet" screen — Aeroportul Internațional Craiova (CRA)
 *
 * Three named exports:
 *   • AdaugaBiletScreen  – main entry screen with hero pass fan + action rows
 *   • LipesteCodul       – paste-BCBP modal / validation state
 *   • ScanPreview        – dark camera viewfinder sub-component
 *
 * Target: React Native 0.88 · TypeScript · react-native-svg · react-native-reanimated
 * ─────────────────────────────────────────────────────────────────────────────
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  TextInput,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
// import Animated, { ... } from 'react-native-reanimated'; // animation hooks wired at integration

// ─── Constants ───────────────────────────────────────────────────────────────

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const COLORS = {
  skyTop: '#0D1B3E',
  skyMid: '#1E3A6E',
  dawn: '#F97316',
  dawnSoft: '#FBBF24',
  white: '#FFFFFF',
  glassCard: 'rgba(255, 255, 255, 0.62)',
  glassSubCard: 'rgba(255, 255, 255, 0.45)',
  glassCardBorderTop: 'rgba(255, 255, 255, 0.82)',
  glassCardBorderLeft: 'rgba(255, 255, 255, 0.65)',
  glassCardBorderBottom: 'rgba(255, 255, 255, 0.22)',
  glassCardBorderRight: 'rgba(255, 255, 255, 0.28)',
  shadowIndigo: '#2E5BFF',
  microLabel: '#64748B',
  bodyText: '#1E293B',
  muted: '#94A3B8',
  ctaStart: '#2E5BFF',
  ctaMid: '#6366F1',
  ctaEnd: '#8B5CF6',
  successBg: 'rgba(16, 185, 129, 0.14)',
  successText: '#059669',
  dangerBg: 'rgba(239, 68, 68, 0.14)',
  dangerText: '#DC2626',
  demoBg: 'rgba(139, 92, 246, 0.14)',
  demoText: '#7C3AED',
  viewfinder: '#0B0C10',
  iconBlue: '#2E5BFF',
  iconIndigo: '#6366F1',
  iconViolet: '#8B5CF6',
  hairline: 'rgba(100, 116, 139, 0.18)',
} as const;

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_BCBP =
  'M1POPESCU/ION         E1A2B3C W63541 CRALTNJJ 1234 304Y014C0001 100';

interface ParsedBoardingPass {
  pasager: string;
  zbor: string;
  ruta: string;
  data: string;
  loc: string;
  poarta: string;
  grupa: string;
}

const PARSED_DATA: ParsedBoardingPass = {
  pasager: 'POPESCU/ION',
  zbor: 'W6 3541',
  ruta: 'CRA → LTN',
  data: '31 Octombrie 2026',
  loc: '14C',
  poarta: '3',
  grupa: '1',
};

// ─── Shared Primitives ──────────────────────────────────────────────────────

/** Sky & Dawn atmospheric gradient canvas */
const AtmosphericBackground: React.FC = () => (
  <View style={StyleSheet.absoluteFill}>
    <Svg width={SCREEN_W} height={SCREEN_H} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="skyDawn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={COLORS.skyTop} stopOpacity="1" />
          <Stop offset="0.45" stopColor={COLORS.skyMid} stopOpacity="1" />
          <Stop offset="0.78" stopColor={COLORS.dawnSoft} stopOpacity="0.7" />
          <Stop offset="1" stopColor={COLORS.dawn} stopOpacity="0.85" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width={SCREEN_W} height={SCREEN_H} fill="url(#skyDawn)" />
    </Svg>
  </View>
);

/** Frosted glass card with specular borders & indigo shadow */
const GlassCard: React.FC<{ style?: ViewStyle; children: React.ReactNode }> = ({
  style,
  children,
}) => (
  <View style={[styles.glassCard, style]}>
    {children}
  </View>
);

/** Smaller inner card for secondary content */
const GlassSubCard: React.FC<{ style?: ViewStyle; children: React.ReactNode }> = ({
  style,
  children,
}) => (
  <View style={[styles.glassSubCard, style]}>
    {children}
  </View>
);

/** Micro-label — 11px uppercase tracking */
const MicroLabel: React.FC<{ text: string; style?: TextStyle }> = ({ text, style }) => (
  <Text style={[styles.microLabel, style]}>{text}</Text>
);

/** Pill-shaped status badge */
const StatusBadge: React.FC<{
  label: string;
  variant: 'success' | 'danger' | 'demo';
}> = ({ label, variant }) => {
  const bgMap: Record<string, string> = {
    success: COLORS.successBg,
    danger: COLORS.dangerBg,
    demo: COLORS.demoBg,
  };
  const textMap: Record<string, string> = {
    success: COLORS.successText,
    danger: COLORS.dangerText,
    demo: COLORS.demoText,
  };
  return (
    <View style={[styles.statusBadge, { backgroundColor: bgMap[variant] }]}>
      <Text style={[styles.statusBadgeText, { color: textMap[variant] }]}>{label}</Text>
    </View>
  );
};

/** Hairline 1px divider */
const HairlineDivider: React.FC = () => <View style={styles.hairline} />;

/** Squircle icon container */
const IconSquircle: React.FC<{ emoji: string; bg: string }> = ({ emoji, bg }) => (
  <View style={[styles.iconSquircle, { backgroundColor: bg + '1A' }]}>
    <Text style={styles.iconSquircleEmoji}>{emoji}</Text>
  </View>
);

/** Primary CTA pill — gradient placeholder via layered approach */
const KineticPillButton: React.FC<{
  label: string;
  variant?: 'primary' | 'secondary';
  onPress?: () => void;
}> = ({ label, variant = 'primary', onPress }) => {
  // KINETIC: onPressIn spring scale → 0.97, onPressOut spring scale → 1.0
  const isPrimary = variant === 'primary';
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.pillButton,
        isPrimary ? styles.pillButtonPrimary : styles.pillButtonSecondary,
      ]}
    >
      {isPrimary && (
        /* Gradient glow layer simulated with indigo shadow */
        <View style={styles.pillGlowLayer} />
      )}
      <Text
        style={[
          styles.pillButtonLabel,
          isPrimary ? styles.pillButtonLabelPrimary : styles.pillButtonLabelSecondary,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// 1.  AdaugaBiletScreen
// ═══════════════════════════════════════════════════════════════════════════════

export const AdaugaBiletScreen: React.FC = () => {
  return (
    <View style={styles.root}>
      <AtmosphericBackground />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header Row ──────────────────────────────────────────────── */}
        <View style={styles.headerRow}>
          {/* Logo placeholder */}
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>FQ</Text>
          </View>

          <Text style={styles.headerTitle}>Adaugă bilet</Text>

          {/* Language pill */}
          <View style={styles.langPill}>
            <Text style={styles.langPillText}>RO ▾</Text>
          </View>
        </View>

        {/* ── Hero Boarding Pass Fan ──────────────────────────────────── */}
        {/* KINETIC: Cards entrance with staggered rotateZ spring from -15° to final, 400ms delay each */}
        <View style={styles.heroFanContainer}>
          {/* Back card (deepest) */}
          <GlassCard
            style={[
              styles.heroCard,
              styles.heroCardBack,
              { transform: [{ rotateZ: '-4deg' }, { translateY: 6 }] },
            ]}
          >
            <MicroLabel text="BILET ANTERIOR" />
            <Text style={styles.heroRoute}>CRA ✈ OTP</Text>
          </GlassCard>

          {/* Middle card */}
          <GlassCard
            style={[
              styles.heroCard,
              styles.heroCardMid,
              { transform: [{ rotateZ: '2deg' }, { translateY: 2 }] },
            ]}
          >
            <MicroLabel text="EXEMPLU" />
            <Text style={styles.heroRoute}>CRA ✈ BCN</Text>
          </GlassCard>

          {/* Front card (topmost) */}
          <GlassCard style={[styles.heroCard, styles.heroCardFront]}>
            {/* AI Parse sparkle badge */}
            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>✨ AI Parse</Text>
            </View>

            <MicroLabel text="ZBOR" />
            <Text style={styles.heroRoute}>CRA ✈ LTN</Text>

            <View style={styles.heroDetailRow}>
              <View style={styles.heroDetailCol}>
                <MicroLabel text="ZBOR" />
                <Text style={styles.heroDetailValue}>W6 3541</Text>
              </View>
              <View style={styles.heroDetailCol}>
                <MicroLabel text="POARTĂ" />
                <Text style={styles.heroDetailValue}>Poarta 3</Text>
              </View>
              <View style={styles.heroDetailCol}>
                <MicroLabel text="LOC" />
                <Text style={styles.heroDetailValue}>14C</Text>
              </View>
            </View>

            <View style={styles.heroTimeRow}>
              <View style={styles.heroDetailCol}>
                <MicroLabel text="DECOLARE" />
                <Text style={styles.heroNumber}>10:40</Text>
                <MicroLabel text="EET" style={styles.tzLabel} />
              </View>
              <Text style={styles.heroArrow}>→</Text>
              <View style={styles.heroDetailCol}>
                <MicroLabel text="ATERIZARE" />
                <Text style={styles.heroNumber}>11:50</Text>
                <MicroLabel text="GMT" style={styles.tzLabel} />
              </View>
            </View>
          </GlassCard>
        </View>

        {/* ── Action List ─────────────────────────────────────────────── */}
        {/* KINETIC: Rows stagger fade-up 60ms apart, pressable spring scale 0.97 */}
        <View style={styles.actionList}>
          {/* Row 1: Scan */}
          <TouchableOpacity activeOpacity={0.85}>
            <GlassCard style={styles.actionRow}>
              <IconSquircle emoji="📷" bg={COLORS.iconBlue} />
              <Text style={styles.actionRowLabel}>Scanează codul de îmbarcare</Text>
              <Text style={styles.chevron}>›</Text>
            </GlassCard>
          </TouchableOpacity>

          {/* Row 2: Paste BCBP */}
          <TouchableOpacity activeOpacity={0.85}>
            <GlassCard style={styles.actionRow}>
              <IconSquircle emoji="📋" bg={COLORS.iconIndigo} />
              <Text style={styles.actionRowLabel}>Lipește codul BCBP</Text>
              <Text style={styles.chevron}>›</Text>
            </GlassCard>
          </TouchableOpacity>

          {/* Row 3: Demo */}
          <TouchableOpacity activeOpacity={0.85}>
            <GlassCard style={styles.actionRow}>
              <IconSquircle emoji="⭐" bg={COLORS.iconViolet} />
              <Text style={styles.actionRowLabel}>Folosește biletul demo</Text>
              <StatusBadge label="DEMO" variant="demo" />
            </GlassCard>
          </TouchableOpacity>
        </View>

        {/* ── Bottom Caption ──────────────────────────────────────────── */}
        <Text style={styles.bottomCaption}>
          Datele sunt procesate doar pe telefon
        </Text>
      </ScrollView>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// 2.  LipesteCodul  (paste-BCBP modal / validation)
// ═══════════════════════════════════════════════════════════════════════════════

export const LipesteCodul: React.FC = () => {
  const isValid = true; // toggle for sketch states

  return (
    <View style={styles.root}>
      <AtmosphericBackground />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backArrow}>
            <Text style={styles.backArrowText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Lipește codul BCBP</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* ── Input Area ──────────────────────────────────────────────── */}
        <GlassCard style={styles.pasteCard}>
          <GlassSubCard style={styles.codeInputArea}>
            <TextInput
              style={styles.codeInput}
              value={MOCK_BCBP}
              multiline
              editable={false}
              selectionColor={COLORS.ctaMid}
            />
          </GlassSubCard>

          <KineticPillButton label="📋 Lipește din clipboard" variant="secondary" />

          {/* Validation badge */}
          <View style={styles.validationRow}>
            {isValid ? (
              <StatusBadge label="COD VALID" variant="success" />
            ) : (
              <StatusBadge label="INVALID" variant="danger" />
            )}
          </View>
        </GlassCard>

        {/* ── Parsed Data Table ───────────────────────────────────────── */}
        <GlassCard style={styles.parsedCard}>
          <MicroLabel text="CE AM CITIT" style={styles.sectionMicro} />

          {(
            [
              ['Pasager', PARSED_DATA.pasager],
              ['Zbor', PARSED_DATA.zbor],
              ['Rută', PARSED_DATA.ruta],
              ['Data', PARSED_DATA.data],
              ['Loc', PARSED_DATA.loc],
              ['Poartă', PARSED_DATA.poarta],
              ['Grupă', PARSED_DATA.grupa],
            ] as const
          ).map(([label, value], idx, arr) => (
            <React.Fragment key={label}>
              <View style={styles.parsedRow}>
                <MicroLabel text={label.toUpperCase()} />
                <Text style={styles.parsedValue}>{value}</Text>
              </View>
              {idx < arr.length - 1 && <HairlineDivider />}
            </React.Fragment>
          ))}
        </GlassCard>

        {/* ── CTA ─────────────────────────────────────────────────────── */}
        <View style={styles.ctaContainer}>
          <KineticPillButton label="Adaugă acest bilet" variant="primary" />
        </View>
      </ScrollView>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// 3.  ScanPreview  (camera viewfinder sub-component)
// ═══════════════════════════════════════════════════════════════════════════════

export const ScanPreview: React.FC = () => {
  return (
    <View style={styles.root}>
      <View style={styles.scanContainer}>
        {/* Dark camera viewfinder */}
        <View style={styles.viewfinder}>
          {/* Scan frame — glass-on-dark border rectangle */}
          <View style={styles.scanFrame}>
            {/* Corner accents */}
            <View style={[styles.scanCorner, styles.scanCornerTL]} />
            <View style={[styles.scanCorner, styles.scanCornerTR]} />
            <View style={[styles.scanCorner, styles.scanCornerBL]} />
            <View style={[styles.scanCorner, styles.scanCornerBR]} />

            {/* KINETIC: Pulsing live scan line animates translateY top→bottom, loop 1.8s */}
            <View style={styles.scanLine} />
          </View>
        </View>

        {/* Bottom controls overlay */}
        <View style={styles.scanBottomOverlay}>
          {/* Instruction pill */}
          <View style={styles.scanInstructionPill}>
            <Text style={styles.scanInstructionText}>
              Centrează codul de bare în cadru
            </Text>
          </View>

          {/* Torch toggle */}
          <TouchableOpacity style={styles.torchButton} activeOpacity={0.75}>
            <Text style={styles.torchEmoji}>🔦</Text>
            <Text style={styles.torchLabel}>Lanternă</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// StyleSheet
// ═══════════════════════════════════════════════════════════════════════════════

const styles = StyleSheet.create({
  /* ── Root / Layout ────────────────────────────────────────────────── */
  root: {
    flex: 1,
  } as ViewStyle,
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 40,
  } as ViewStyle,

  /* ── Glass Card ───────────────────────────────────────────────────── */
  glassCard: {
    backgroundColor: COLORS.glassCard,
    borderRadius: 28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderTopColor: COLORS.glassCardBorderTop,
    borderLeftColor: COLORS.glassCardBorderLeft,
    borderBottomColor: COLORS.glassCardBorderBottom,
    borderRightColor: COLORS.glassCardBorderRight,
    shadowColor: COLORS.shadowIndigo,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
    padding: 20,
  } as ViewStyle,
  glassSubCard: {
    backgroundColor: COLORS.glassSubCard,
    borderRadius: 20,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.55)',
    borderLeftColor: 'rgba(255,255,255,0.38)',
    borderBottomColor: 'rgba(255,255,255,0.14)',
    borderRightColor: 'rgba(255,255,255,0.18)',
    padding: 16,
  } as ViewStyle,

  /* ── Micro Label ──────────────────────────────────────────────────── */
  microLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: COLORS.microLabel,
  } as TextStyle,

  /* ── Status Badge ─────────────────────────────────────────────────── */
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  } as ViewStyle,
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  } as TextStyle,

  /* ── Hairline ─────────────────────────────────────────────────────── */
  hairline: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.hairline,
    marginVertical: 10,
  } as ViewStyle,

  /* ── Icon Squircle ────────────────────────────────────────────────── */
  iconSquircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  } as ViewStyle,
  iconSquircleEmoji: {
    fontSize: 20,
  } as TextStyle,

  /* ── Pill Buttons ─────────────────────────────────────────────────── */
  pillButton: {
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  } as ViewStyle,
  pillButtonPrimary: {
    backgroundColor: COLORS.ctaMid,
    shadowColor: COLORS.ctaStart,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 10,
  } as ViewStyle,
  pillButtonSecondary: {
    backgroundColor: COLORS.glassSubCard,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    marginTop: 12,
  } as ViewStyle,
  pillGlowLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.ctaEnd,
    opacity: 0.35,
  } as ViewStyle,
  pillButtonLabel: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  } as TextStyle,
  pillButtonLabelPrimary: {
    color: COLORS.white,
  } as TextStyle,
  pillButtonLabelSecondary: {
    color: COLORS.bodyText,
  } as TextStyle,

  /* ── Header Row ───────────────────────────────────────────────────── */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  } as ViewStyle,
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
  } as ViewStyle,
  logoText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.4,
  } as TextStyle,
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
  } as TextStyle,
  langPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  } as ViewStyle,
  langPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  } as TextStyle,
  backArrow: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  backArrowText: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: '600',
  } as TextStyle,

  /* ── Hero Fan ─────────────────────────────────────────────────────── */
  heroFanContainer: {
    height: 290,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  } as ViewStyle,
  heroCard: {
    position: 'absolute',
    width: SCREEN_W - 72,
    padding: 22,
  } as ViewStyle,
  heroCardBack: {
    opacity: 0.45,
    zIndex: 1,
  } as ViewStyle,
  heroCardMid: {
    opacity: 0.65,
    zIndex: 2,
  } as ViewStyle,
  heroCardFront: {
    zIndex: 3,
  } as ViewStyle,
  heroRoute: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.bodyText,
    marginTop: 4,
    marginBottom: 8,
    letterSpacing: 0.5,
  } as TextStyle,
  heroDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  } as ViewStyle,
  heroDetailCol: {
    alignItems: 'center',
    flex: 1,
  } as ViewStyle,
  heroDetailValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.bodyText,
    marginTop: 2,
  } as TextStyle,
  heroTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.hairline,
  } as ViewStyle,
  heroNumber: {
    fontSize: 44,
    fontWeight: '800',
    color: COLORS.bodyText,
    letterSpacing: -1,
  } as TextStyle,
  heroArrow: {
    fontSize: 28,
    fontWeight: '300',
    color: COLORS.microLabel,
    marginHorizontal: 8,
  } as TextStyle,
  tzLabel: {
    marginTop: 2,
  } as TextStyle,
  aiBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(139, 92, 246, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    zIndex: 10,
  } as ViewStyle,
  aiBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.iconViolet,
    letterSpacing: 0.4,
  } as TextStyle,

  /* ── Action List ──────────────────────────────────────────────────── */
  actionList: {
    gap: 12,
    marginBottom: 24,
  } as ViewStyle,
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 20,
  } as ViewStyle,
  actionRowLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.bodyText,
    letterSpacing: 0.15,
  } as TextStyle,
  chevron: {
    fontSize: 22,
    fontWeight: '300',
    color: COLORS.microLabel,
    marginLeft: 8,
  } as TextStyle,

  /* ── Bottom Caption ───────────────────────────────────────────────── */
  bottomCaption: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 0.2,
    marginTop: 4,
  } as TextStyle,

  /* ── LipesteCodul — Paste Card ────────────────────────────────────── */
  pasteCard: {
    marginBottom: 20,
  } as ViewStyle,
  codeInputArea: {
    marginBottom: 4,
  } as ViewStyle,
  codeInput: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
    padding: 0,
  } as TextStyle,
  validationRow: {
    marginTop: 16,
    alignItems: 'center',
  } as ViewStyle,

  /* ── LipesteCodul — Parsed Data ───────────────────────────────────── */
  parsedCard: {
    marginBottom: 20,
  } as ViewStyle,
  sectionMicro: {
    marginBottom: 14,
  } as TextStyle,
  parsedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  } as ViewStyle,
  parsedValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.bodyText,
  } as TextStyle,
  ctaContainer: {
    marginTop: 4,
    marginBottom: 12,
  } as ViewStyle,

  /* ── ScanPreview ──────────────────────────────────────────────────── */
  scanContainer: {
    flex: 1,
    backgroundColor: COLORS.viewfinder,
  } as ViewStyle,
  viewfinder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  scanFrame: {
    width: SCREEN_W * 0.72,
    height: SCREEN_W * 0.42,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  } as ViewStyle,
  scanCorner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: COLORS.white,
  } as ViewStyle,
  scanCornerTL: {
    top: -1,
    left: -1,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 16,
  } as ViewStyle,
  scanCornerTR: {
    top: -1,
    right: -1,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 16,
  } as ViewStyle,
  scanCornerBL: {
    bottom: -1,
    left: -1,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 16,
  } as ViewStyle,
  scanCornerBR: {
    bottom: -1,
    right: -1,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 16,
  } as ViewStyle,
  scanLine: {
    // KINETIC: Pulsing live indicator — translateY animates top→bottom in 1.8s loop
    position: 'absolute',
    left: 8,
    right: 8,
    top: '40%' as unknown as number,
    height: 2,
    backgroundColor: 'rgba(99, 102, 241, 0.65)',
    borderRadius: 999,
    shadowColor: COLORS.ctaMid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  } as ViewStyle,
  scanBottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
  } as ViewStyle,
  scanInstructionPill: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    marginBottom: 20,
  } as ViewStyle,
  scanInstructionText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.82)',
    letterSpacing: 0.2,
  } as TextStyle,
  torchButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    width: 56,
    height: 56,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  } as ViewStyle,
  torchEmoji: {
    fontSize: 22,
  } as TextStyle,
  torchLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginTop: 6,
    position: 'absolute',
    bottom: -22,
  } as TextStyle,
});
