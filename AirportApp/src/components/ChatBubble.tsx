import { Sparkles } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { colors, radii, spacing } from '../theme/tokens';
import { AppText } from './AppText';
import { Glass } from './Glass';

interface Props {
  role: 'user' | 'assistant';
  text: string;
  author: string;
  streaming?: boolean;
}

export function ChatBubble({ role, text, author, streaming }: Props) {
  if (role === 'user') {
    return (
      <Animated.View entering={FadeInUp.duration(220)} style={[styles.bubble, styles.user]} accessible accessibilityLabel={`${author}: ${text}`}>
        <AppText variant="body" color={colors.onAccent} weight="700">
          {text}
        </AppText>
      </Animated.View>
    );
  }
  return (
    <Animated.View entering={FadeInUp.duration(220)} style={styles.aiWrap} accessible accessibilityLabel={`${author}: ${text}`} accessibilityLiveRegion={streaming ? 'polite' : 'none'}>
      <Glass tone="strong" radius={radii.lg} style={[styles.bubble, styles.ai]}>
        <View style={styles.who}>
          <Sparkles size={13} color={colors.accentText} />
          <AppText variant="label" color={colors.accentText}>
            {author}
          </AppText>
        </View>
        <AppText variant="body">
          {text}
          {streaming && <Caret />}
        </AppText>
      </Glass>
    </Animated.View>
  );
}

function Caret() {
  const opacity = useSharedValue(1);
  // Cu „reducerea mișcării” activă, cursorul nu mai clipește
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!reduceMotion) opacity.value = withRepeat(withTiming(0, { duration: 500 }), -1, true);
  }, [opacity, reduceMotion]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View style={[styles.caretWrap, style]}>
      <View style={styles.caret} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: '86%', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  user: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent,
    borderRadius: radii.lg,
    borderBottomRightRadius: 7,
  },
  aiWrap: { alignSelf: 'flex-start', maxWidth: '86%' },
  ai: { maxWidth: '100%', borderBottomLeftRadius: 7 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: spacing.xs },
  caretWrap: { width: 10, height: 16, paddingLeft: 2 },
  caret: { width: 8, height: 16, borderRadius: 2, backgroundColor: colors.accent },
});
