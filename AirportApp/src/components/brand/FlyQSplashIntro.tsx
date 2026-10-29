import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useT } from '../../i18n';
import { colors, spacing, type } from '../../theme/tokens';
import { FlyQLogoAnimated } from './FlyQLogoAnimated';
import { LOGO_AT_REST, useGsapState, type LogoState } from './gsapBridge';

const LOGO_SIZE = 148;

// Cât de mult crește logo-ul la „Portal Zoom-Through”: interiorul lentilei trebuie să acopere tot ecranul
const PORTAL_SCALE = 16;

interface SplashState extends LogoState {
  logoScale: number;
  /** 0 → numărul de cuvinte: dezvăluirea „FlyQ” și a subtitlului, cuvânt cu cuvânt */
  words: number;
  textOpacity: number;
  zoom: number;
  backdrop: number;
}

const START: SplashState = {
  ...LOGO_AT_REST,
  rim: 0,
  tail: 0,
  planeX: -46,
  planeY: 44,
  planeRot: -58,
  planeOpacity: 0,
  logoScale: 0.85,
  words: 0,
  textOpacity: 1,
  zoom: 1,
  backdrop: 1,
};

/**
 * Animația de pornire (~2 s): lentila se desenează, avionul decolează prin ea, apare „FlyQ”,
 * apoi intrăm „prin lentilă” în aplicație. La final se demontează și nu mai blochează atingerile.
 */
export function FlyQSplashIntro({ onDone }: { onDone: () => void }) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const { proxy, state, sync } = useGsapState<SplashState>(START);
  const subtitleWords = t('splash.subtitle').split(' ');
  const totalWords = 1 + subtitleWords.length;

  useGSAP(() => {
    if (reduceMotion) {
      // Fără mișcare amplă: logo-ul apare întreg și ecranul se estompează în 300 ms
      Object.assign(proxy, LOGO_AT_REST, { logoScale: 1, words: totalWords });
      sync();
      gsap.to(proxy, { backdrop: 0, textOpacity: 0, planeOpacity: 0, duration: 0.3, delay: 0.6, onUpdate: sync, onComplete: onDone });
      return;
    }
    const tl = gsap.timeline({ onUpdate: sync, onComplete: onDone });
    // Faza 1: lentila se desenează, cu un arc ușor de scalare
    tl.to(proxy, { rim: 1, duration: 0.6, ease: 'power3.inOut' }, 0)
      .to(proxy, { tail: 1, duration: 0.35, ease: 'power3.inOut' }, 0.3)
      .to(proxy, { logoScale: 1, duration: 0.75, ease: 'back.out(1.8)' }, 0)
      // Faza 2: avionul vine din stânga-jos pe o curbă (x și y cu easing diferit) și se înclină
      .to(proxy, { planeOpacity: 1, duration: 0.2, ease: 'none' }, 0.4)
      .to(proxy, { planeX: 0, duration: 0.85, ease: 'power4.out' }, 0.4)
      .to(proxy, { planeY: 0, duration: 0.85, ease: 'power2.out' }, 0.4)
      .to(proxy, { planeRot: -20, duration: 0.85, ease: 'power3.out' }, 0.4)
      .to(proxy, { trail: 1, trailOpacity: 1, duration: 0.5, ease: 'power2.out' }, 0.42)
      .to(proxy, { trailOpacity: 0, duration: 0.4, ease: 'power1.in' }, 0.95)
      .to(proxy, { glint: 1, duration: 0.45, ease: 'sine.inOut' }, 0.95)
      .to(proxy, { words: totalWords, duration: 0.04 * totalWords + 0.35, ease: 'none' }, 0.75)
      // Faza 3: zoom prin interiorul transparent al lentilei, direct în aplicație
      .to(proxy, { textOpacity: 0, duration: 0.2, ease: 'power1.in' }, 1.42)
      // Avionul dispare la începutul zoom-ului, ca trecerea să fie prin interiorul gol al lentilei
      .to(proxy, { planeOpacity: 0, duration: 0.18, ease: 'power1.in' }, 1.45)
      .to(proxy, { zoom: PORTAL_SCALE, duration: 0.6, ease: 'expo.inOut' }, 1.45)
      .to(proxy, { backdrop: 0, duration: 0.4, ease: 'power2.in' }, 1.62);
  }, []);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: state.value.backdrop }));
  // Scalarea are originea în centrul lentilei (46%, 44% din logo), ca zoom-ul să treacă exact prin ea
  const logoStyle = useAnimatedStyle(() => ({
    opacity: state.value.zoom > PORTAL_SCALE * 0.7 ? state.value.backdrop : 1,
    transform: [{ scale: state.value.logoScale * state.value.zoom }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="splash" x1="0" y1="0" x2="0.4" y2="1">
              <Stop offset="0" stopColor={colors.splashTop} />
              <Stop offset="0.55" stopColor={colors.splashMid} />
              <Stop offset="1" stopColor={colors.white} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#splash)" />
        </Svg>
      </Animated.View>
      <View style={styles.center}>
        <Animated.View style={[styles.logo, logoStyle]}>
          <FlyQLogoAnimated state={state} size={LOGO_SIZE} />
        </Animated.View>
        <View style={styles.lockup}>
          <Word state={state} index={0} text={t('app.brand')} big />
          <View style={styles.subtitle}>
            {subtitleWords.map((w, i) => (
              <Word key={`${w}-${i}`} state={state} index={i + 1} text={w} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

// Fiecare cuvânt urcă 14 pt și apare, decalat de cel dinainte
function Word({ state, index, text, big }: { state: ReturnType<typeof useGsapState<SplashState>>['state']; index: number; text: string; big?: boolean }) {
  const style = useAnimatedStyle(() => {
    const p = Math.min(1, Math.max(0, state.value.words - index));
    return { opacity: p * state.value.textOpacity, transform: [{ translateY: (1 - p) * 14 }] };
  });
  return (
    <Animated.Text allowFontScaling={false} style={[big ? styles.brand : styles.word, style]}>
      {text}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  logo: { transformOrigin: '46% 44%' },
  lockup: { alignItems: 'center', marginTop: spacing.lg, gap: spacing.xs },
  brand: { ...type.display, fontSize: 44, color: colors.text },
  subtitle: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5, paddingHorizontal: spacing.xl },
  word: { ...type.body, color: colors.text2 },
});
