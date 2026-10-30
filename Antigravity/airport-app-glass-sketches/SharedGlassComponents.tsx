/**
 * SharedGlassComponents.tsx
 * ─────────────────────────
 * AirportApp (Aeroportul Craiova) — Liquid Glass Design System
 *
 * All reusable visual primitives for the frosted-glass UI.
 * React Native 0.88 · TypeScript · No native blur.
 */

import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
  type StyleProp,
} from 'react-native';

/* ═══════════════════════════════════════════════════════════
   1. AtmosphericBackground
   ═══════════════════════════════════════════════════════════ */

type AtmosphericVariant = 'sky' | 'dawn' | 'night';

interface AtmosphericBackgroundProps {
  variant?: AtmosphericVariant;
  children?: React.ReactNode;
}

const VARIANT_TONES: Record<
  AtmosphericVariant,
  {
    base: string;
    skyTint: string;
    lavender: string;
    peach: string;
    blobBlue: string;
    blobViolet: string;
    blobCyan: string;
  }
> = {
  sky: {
    base: '#F8FAFF',
    skyTint: 'rgba(199, 219, 255, 0.65)',
    lavender: 'rgba(243, 232, 255, 0.50)',
    peach: 'rgba(255, 232, 229, 0.40)',
    blobBlue: 'rgba(141, 182, 255, 0.55)',
    blobViolet: 'rgba(195, 181, 255, 0.50)',
    blobCyan: 'rgba(168, 230, 255, 0.45)',
  },
  dawn: {
    base: '#FFF7F5',
    skyTint: 'rgba(255, 210, 195, 0.55)',
    lavender: 'rgba(255, 220, 240, 0.45)',
    peach: 'rgba(255, 195, 170, 0.50)',
    blobBlue: 'rgba(255, 170, 130, 0.50)',
    blobViolet: 'rgba(220, 170, 255, 0.45)',
    blobCyan: 'rgba(255, 200, 180, 0.40)',
  },
  night: {
    base: '#0F1729',
    skyTint: 'rgba(20, 30, 70, 0.70)',
    lavender: 'rgba(60, 40, 100, 0.50)',
    peach: 'rgba(30, 20, 60, 0.40)',
    blobBlue: 'rgba(46, 91, 255, 0.30)',
    blobViolet: 'rgba(120, 80, 220, 0.35)',
    blobCyan: 'rgba(60, 140, 200, 0.25)',
  },
};

// KINETIC: Blobs animate with sine.inOut translation ±35pt over 6-8s, yoyo infinite
export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({
  variant = 'sky',
  children,
}) => {
  const t = VARIANT_TONES[variant];

  return (
    <View style={[atmosStyles.container, { backgroundColor: t.base }]}>
      {/* Sky top gradient band */}
      <View style={[atmosStyles.gradientTop, { backgroundColor: t.skyTint }]} />

      {/* Lavender horizon */}
      <View style={[atmosStyles.gradientMid, { backgroundColor: t.lavender }]} />

      {/* Dawn peach bottom */}
      <View style={[atmosStyles.gradientBottom, { backgroundColor: t.peach }]} />

      {/* Floating blob — Blue (top-right) */}
      <View
        style={[
          atmosStyles.blobBase,
          atmosStyles.blobBlue,
          { backgroundColor: t.blobBlue },
        ]}
      />

      {/* Floating blob — Violet (bottom-left) */}
      <View
        style={[
          atmosStyles.blobBase,
          atmosStyles.blobViolet,
          { backgroundColor: t.blobViolet },
        ]}
      />

      {/* Floating blob — Cyan (center-bottom) */}
      <View
        style={[
          atmosStyles.blobBase,
          atmosStyles.blobCyan,
          { backgroundColor: t.blobCyan },
        ]}
      />

      {children}
    </View>
  );
};

const atmosStyles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  } as ViewStyle,
  gradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
  } as ViewStyle,
  gradientMid: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    height: '35%',
  } as ViewStyle,
  gradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
  } as ViewStyle,
  blobBase: {
    position: 'absolute',
    borderRadius: 999,
  } as ViewStyle,
  blobBlue: {
    width: 320,
    height: 320,
    top: -60,
    right: -80,
    borderRadius: 160,
  } as ViewStyle,
  blobViolet: {
    width: 280,
    height: 280,
    bottom: 60,
    left: -90,
    borderRadius: 140,
  } as ViewStyle,
  blobCyan: {
    width: 240,
    height: 240,
    bottom: -40,
    right: 30,
    borderRadius: 120,
  } as ViewStyle,
});

/* ═══════════════════════════════════════════════════════════
   2. GlassCard
   ═══════════════════════════════════════════════════════════ */

type GlassIntensity = 'frosted' | 'strong' | 'subtle';

interface GlassCardProps {
  intensity?: GlassIntensity;
  radius?: number;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const GLASS_PRESETS: Record<
  GlassIntensity,
  {
    bg: string;
    borderTop: string;
    borderLeft: string;
    borderBottom: string;
    borderRight: string;
    shadowOpacity: number;
  }
> = {
  frosted: {
    bg: 'rgba(255, 255, 255, 0.62)',
    borderTop: 'rgba(255, 255, 255, 0.90)',
    borderLeft: 'rgba(255, 255, 255, 0.90)',
    borderBottom: 'rgba(255, 255, 255, 0.35)',
    borderRight: 'rgba(255, 255, 255, 0.35)',
    shadowOpacity: 0.12,
  },
  strong: {
    bg: 'rgba(255, 255, 255, 0.78)',
    borderTop: 'rgba(255, 255, 255, 0.95)',
    borderLeft: 'rgba(255, 255, 255, 0.95)',
    borderBottom: 'rgba(255, 255, 255, 0.50)',
    borderRight: 'rgba(255, 255, 255, 0.50)',
    shadowOpacity: 0.16,
  },
  subtle: {
    bg: 'rgba(255, 255, 255, 0.35)',
    borderTop: 'rgba(255, 255, 255, 0.55)',
    borderLeft: 'rgba(255, 255, 255, 0.55)',
    borderBottom: 'rgba(255, 255, 255, 0.18)',
    borderRight: 'rgba(255, 255, 255, 0.18)',
    shadowOpacity: 0.08,
  },
};

export const GlassCard: React.FC<GlassCardProps> = ({
  intensity = 'frosted',
  radius = 28,
  children,
  style,
}) => {
  const preset = GLASS_PRESETS[intensity];

  return (
    <View
      style={[
        {
          backgroundColor: preset.bg,
          borderRadius: radius,
          borderTopWidth: 1,
          borderLeftWidth: 1,
          borderBottomWidth: 1,
          borderRightWidth: 1,
          borderTopColor: preset.borderTop,
          borderLeftColor: preset.borderLeft,
          borderBottomColor: preset.borderBottom,
          borderRightColor: preset.borderRight,
          shadowColor: '#2E5BFF',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: preset.shadowOpacity,
          shadowRadius: 28,
          elevation: 8,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {/* Specular sheen overlay — top 1px white highlight */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 12,
          right: 12,
          height: 1,
          backgroundColor: 'rgba(255, 255, 255, 0.80)',
          borderRadius: 1,
        }}
      />
      {children}
    </View>
  );
};

/* ═══════════════════════════════════════════════════════════
   3. GlassSubCard
   ═══════════════════════════════════════════════════════════ */

interface GlassSubCardProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const GlassSubCard: React.FC<GlassSubCardProps> = ({
  children,
  style,
}) => (
  <View style={[subCardStyles.container, style]}>{children}</View>
);

const subCardStyles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.70)',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
  } as ViewStyle,
});

/* ═══════════════════════════════════════════════════════════
   4. KineticPillButton
   ═══════════════════════════════════════════════════════════ */

type PillVariant = 'primary' | 'secondary' | 'danger';

interface KineticPillButtonProps {
  label: string;
  variant?: PillVariant;
  icon?: React.ReactNode;
  onPress?: () => void;
}

// KINETIC: Pressable wraps with useAnimatedStyle — spring scale 0.97 on pressIn, 1.0 on pressOut
// withSpring(pressed ? 0.97 : 1, { damping: 15, stiffness: 300 })
export const KineticPillButton: React.FC<KineticPillButtonProps> = ({
  label,
  variant = 'primary',
  icon,
  onPress,
}) => {
  const variantStyle = PILL_VARIANT_STYLES[variant];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        pillStyles.base,
        variantStyle.container,
        pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] },
      ]}
    >
      {icon && <View style={pillStyles.iconWrap}>{icon}</View>}
      <Text style={[pillStyles.labelBase, variantStyle.label]}>{label}</Text>
    </Pressable>
  );
};

interface PillVariantStyle {
  container: ViewStyle;
  label: TextStyle;
}

const PILL_VARIANT_STYLES: Record<PillVariant, PillVariantStyle> = {
  primary: {
    container: {
      backgroundColor: '#4F5FFF',
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 6,
    },
    label: {
      color: '#FFFFFF',
    },
  },
  secondary: {
    container: {
      backgroundColor: 'rgba(255, 255, 255, 0.55)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.70)',
      shadowColor: '#2E5BFF',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
    },
    label: {
      color: '#2E5BFF',
    },
  },
  danger: {
    container: {
      backgroundColor: 'rgba(220, 38, 38, 0.10)',
      borderWidth: 1,
      borderColor: 'rgba(220, 38, 38, 0.18)',
    },
    label: {
      color: '#DC2626',
    },
  },
};

const pillStyles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 24,
  } as ViewStyle,
  iconWrap: {
    marginRight: 8,
  } as ViewStyle,
  labelBase: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  } as TextStyle,
});

/* ═══════════════════════════════════════════════════════════
   5. StatusBadge
   ═══════════════════════════════════════════════════════════ */

type BadgeStatus =
  | 'onTime'
  | 'delayed'
  | 'boarding'
  | 'demo'
  | 'active'
  | 'offline'
  | 'gps'
  | 'estimated';

interface StatusBadgeProps {
  label: string;
  status: BadgeStatus;
  showDot?: boolean;
}

interface BadgeColorScheme {
  bg: string;
  text: string;
  dot: string;
  border: string;
}

const BADGE_SCHEMES: Record<BadgeStatus, BadgeColorScheme> = {
  onTime: {
    bg: 'rgba(16, 185, 129, 0.14)',
    text: '#059669',
    dot: '#10B981',
    border: 'rgba(16, 185, 129, 0.25)',
  },
  delayed: {
    bg: 'rgba(245, 158, 11, 0.14)',
    text: '#D97706',
    dot: '#F59E0B',
    border: 'rgba(245, 158, 11, 0.25)',
  },
  boarding: {
    bg: 'rgba(46, 91, 255, 0.12)',
    text: '#2E5BFF',
    dot: '#2E5BFF',
    border: 'rgba(46, 91, 255, 0.22)',
  },
  demo: {
    bg: 'rgba(139, 92, 246, 0.12)',
    text: '#7C3AED',
    dot: '#8B5CF6',
    border: 'rgba(139, 92, 246, 0.22)',
  },
  active: {
    bg: 'rgba(16, 185, 129, 0.14)',
    text: '#059669',
    dot: '#10B981',
    border: 'rgba(16, 185, 129, 0.25)',
  },
  offline: {
    bg: 'rgba(100, 116, 139, 0.12)',
    text: '#64748B',
    dot: '#94A3B8',
    border: 'rgba(100, 116, 139, 0.20)',
  },
  gps: {
    bg: 'rgba(6, 182, 212, 0.12)',
    text: '#0891B2',
    dot: '#06B6D4',
    border: 'rgba(6, 182, 212, 0.22)',
  },
  estimated: {
    bg: 'rgba(245, 158, 11, 0.10)',
    text: '#B45309',
    dot: '#F59E0B',
    border: 'rgba(245, 158, 11, 0.20)',
  },
};

// KINETIC: Dot pulses scale 1→1.4→1 with easing, 1.5s infinite loop
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  status,
  showDot = true,
}) => {
  const scheme = BADGE_SCHEMES[status];

  return (
    <View
      style={[
        badgeStyles.pill,
        {
          backgroundColor: scheme.bg,
          borderColor: scheme.border,
        },
      ]}
    >
      {showDot && (
        <View
          style={[
            badgeStyles.dot,
            { backgroundColor: scheme.dot },
          ]}
        />
      )}
      <Text
        style={[
          badgeStyles.label,
          { color: scheme.text },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const badgeStyles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    alignSelf: 'flex-start',
  } as ViewStyle,
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 6,
  } as ViewStyle,
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  } as TextStyle,
});

/* ═══════════════════════════════════════════════════════════
   6. CompactFlightHeaderPill
   ═══════════════════════════════════════════════════════════ */

interface CompactFlightHeaderPillProps {
  from?: string;
  to?: string;
  flightNo?: string;
  gate?: string;
  departure?: string;
}

export const CompactFlightHeaderPill: React.FC<CompactFlightHeaderPillProps> = ({
  from = 'CRA',
  to = 'LTN',
  flightNo = 'W6 3541',
  gate = 'Poarta 3',
  departure = '10:40',
}) => (
  <View style={headerPillStyles.outer}>
    {/* Uses glassStrong recipe */}
    <View style={headerPillStyles.pill}>
      {/* Specular sheen */}
      <View style={headerPillStyles.sheen} />

      {/* Flight route */}
      <Text style={headerPillStyles.routeText}>
        ✈ {from} → {to}
      </Text>
      <Text style={headerPillStyles.separator}>·</Text>
      <Text style={headerPillStyles.infoText}>{flightNo}</Text>

      {/* Vertical hairline */}
      <View style={headerPillStyles.hairline} />

      <Text style={headerPillStyles.infoText}>{gate}</Text>

      {/* Vertical hairline */}
      <View style={headerPillStyles.hairline} />

      <Text style={headerPillStyles.timeText}>{departure}</Text>
    </View>
  </View>
);

const headerPillStyles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    paddingHorizontal: 16,
  } as ViewStyle,
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderRadius: 999,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomColor: 'rgba(255, 255, 255, 0.50)',
    borderRightColor: 'rgba(255, 255, 255, 0.50)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 6,
    overflow: 'hidden',
  } as ViewStyle,
  sheen: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  } as ViewStyle,
  routeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: 0.3,
  } as TextStyle,
  separator: {
    fontSize: 13,
    fontWeight: '400',
    color: '#94A3B8',
    marginHorizontal: 5,
  } as TextStyle,
  infoText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    letterSpacing: 0.2,
  } as TextStyle,
  hairline: {
    width: StyleSheet.hairlineWidth,
    height: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.10)',
    marginHorizontal: 10,
  } as ViewStyle,
  timeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2E5BFF',
    letterSpacing: 0.3,
  } as TextStyle,
});

/* ═══════════════════════════════════════════════════════════
   7. FloatingGlassTabBar
   ═══════════════════════════════════════════════════════════ */

interface FloatingGlassTabBarProps {
  activeTab: number;
  onTabPress: (index: number) => void;
}

interface TabItem {
  emoji: string;
  label: string;
}

const TAB_ITEMS: TabItem[] = [
  { emoji: '🧭', label: 'Călătorie' },
  { emoji: '🗺', label: 'Hartă' },
  { emoji: '✈', label: 'Zbor' },
  { emoji: '💬', label: 'Asistent' },
  { emoji: '👤', label: 'Profil' },
];

// KINETIC: Active pill slides with spring stiffness 250, damping 22
// useAnimatedStyle with withSpring for translateX of the active indicator
export const FloatingGlassTabBar: React.FC<FloatingGlassTabBarProps> = ({
  activeTab,
  onTabPress,
}) => (
  <View style={tabBarStyles.wrapper}>
    <View style={tabBarStyles.capsule}>
      {/* Specular sheen */}
      <View style={tabBarStyles.sheen} />

      {TAB_ITEMS.map((tab, index) => {
        const isActive = index === activeTab;
        return (
          <Pressable
            key={tab.label}
            onPress={() => onTabPress(index)}
            style={[
              tabBarStyles.tab,
              isActive && tabBarStyles.tabActive,
            ]}
          >
            <Text style={tabBarStyles.tabIcon}>{tab.emoji}</Text>
            <Text
              style={[
                tabBarStyles.tabLabel,
                isActive
                  ? tabBarStyles.tabLabelActive
                  : tabBarStyles.tabLabelInactive,
              ]}
            >
              {tab.label}
            </Text>
            {/* Active glow */}
            {isActive && <View style={tabBarStyles.activeGlow} />}
          </Pressable>
        );
      })}
    </View>
  </View>
);

const tabBarStyles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  } as ViewStyle,
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 62,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.92)',
    borderLeftColor: 'rgba(255, 255, 255, 0.92)',
    borderBottomColor: 'rgba(255, 255, 255, 0.40)',
    borderRightColor: 'rgba(255, 255, 255, 0.40)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
    paddingHorizontal: 6,
    overflow: 'hidden',
  } as ViewStyle,
  sheen: {
    position: 'absolute',
    top: 0,
    left: 30,
    right: 30,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.80)',
  } as ViewStyle,
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    position: 'relative',
  } as ViewStyle,
  tabActive: {
    backgroundColor: 'rgba(46, 91, 255, 0.12)',
  } as ViewStyle,
  tabIcon: {
    fontSize: 18,
    marginBottom: 2,
  } as TextStyle,
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  } as TextStyle,
  tabLabelActive: {
    color: '#2E5BFF',
  } as TextStyle,
  tabLabelInactive: {
    color: '#64748B',
  } as TextStyle,
  activeGlow: {
    position: 'absolute',
    bottom: -2,
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(46, 91, 255, 0.30)',
  } as ViewStyle,
});

/* ═══════════════════════════════════════════════════════════
   8. HairlineDivider
   ═══════════════════════════════════════════════════════════ */

interface HairlineDividerProps {
  direction?: 'horizontal' | 'vertical';
  style?: StyleProp<ViewStyle>;
}

export const HairlineDivider: React.FC<HairlineDividerProps> = ({
  direction = 'horizontal',
  style,
}) => (
  <View
    style={[
      direction === 'horizontal'
        ? dividerStyles.horizontal
        : dividerStyles.vertical,
      style,
    ]}
  />
);

const dividerStyles = StyleSheet.create({
  horizontal: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
    alignSelf: 'stretch',
  } as ViewStyle,
  vertical: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(15, 23, 42, 0.08)',
    alignSelf: 'stretch',
  } as ViewStyle,
});

/* ═══════════════════════════════════════════════════════════
   9. IconSquircle
   ═══════════════════════════════════════════════════════════ */

interface IconSquircleProps {
  color?: string;
  size?: number;
  children?: React.ReactNode;
}

export const IconSquircle: React.FC<IconSquircleProps> = ({
  color,
  size = 44,
  children,
}) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.318, // ≈14 at 44
      backgroundColor: color ?? 'rgba(46, 91, 255, 0.10)',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {children}
  </View>
);

/* ═══════════════════════════════════════════════════════════
   10. MicroLabel
   ═══════════════════════════════════════════════════════════ */

interface MicroLabelProps {
  children: string;
  style?: StyleProp<TextStyle>;
}

export const MicroLabel: React.FC<MicroLabelProps> = ({ children, style }) => (
  <Text style={[microLabelStyle.text, style]}>{children}</Text>
);

const microLabelStyle = StyleSheet.create({
  text: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: '#64748B',
  } as TextStyle,
});

/* ═══════════════════════════════════════════════════════════
   11. HeroNumber
   ═══════════════════════════════════════════════════════════ */

interface HeroNumberProps {
  children: string | number;
  size?: number;
  style?: StyleProp<TextStyle>;
}

// KINETIC: Number changes animate with slot-machine ticker translateY spring
// When value changes → old value slides up + fades, new value slides in from below
// withSpring({ damping: 14, stiffness: 200 })
export const HeroNumber: React.FC<HeroNumberProps> = ({
  children,
  size = 44,
  style,
}) => (
  <Text
    style={[
      {
        fontSize: size,
        fontWeight: '800',
        letterSpacing: -1.4,
        color: '#0F172A',
      },
      style,
    ]}
  >
    {children}
  </Text>
);
