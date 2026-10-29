import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { useLayout } from '../theme/responsive';
import { colors, type } from '../theme/tokens';

type Variant = keyof typeof type;

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  /** Doar două greutăți în toată aplicația: normal și bold */
  weight?: '400' | '700';
  align?: TextStyle['textAlign'];
  tabular?: boolean;
}

// Cifrele și titlurile mari cresc doar până la 1.4× cu textul de sistem, ca să nu spargă cardurile;
// restul textului urmează setarea sistemului până la 2×.
const MAX_SCALE: Partial<Record<Variant, number>> = { display: 1.3, countdown: 1.4, title: 1.5 };

export function AppText({ variant = 'body', color = colors.text, weight, align, tabular, style, ...rest }: Props) {
  const { type: scale } = useLayout();
  return (
    <Text
      maxFontSizeMultiplier={MAX_SCALE[variant] ?? 2}
      style={[
        scale[variant] as TextStyle,
        { color },
        weight ? { fontWeight: weight } : null,
        align ? { textAlign: align } : null,
        tabular ? styles.tabular : null,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  tabular: { fontVariant: ['tabular-nums'] },
});
