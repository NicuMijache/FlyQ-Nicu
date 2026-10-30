import { ChevronRight, Plane } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useT } from '../i18n';
import { useLayout } from '../theme/responsive';
import { colors, radii, spacing } from '../theme/tokens';
import { AppText } from './AppText';
import { Glass } from './Glass';

interface Props {
  from: string;
  to: string;
  /** Codul zborului, de ex. „W6 3541”; ascuns pe ecrane foarte înguste */
  flight: string;
  gate: string;
  departure: string;
  /** Săgeata din dreapta: pastila deschide ceva la atingere */
  chevron?: boolean;
}

// Pastila de sticlă cu zborul: „✈ CRA → LTN · W6 3541 | Poarta 3 | 10:40” (DESIGN_SYSTEM_SPEC §10).
export function CompactFlightHeaderPill({ from, to, flight, gate, departure, chevron }: Props) {
  const t = useT();
  const { sizeClass } = useLayout();
  const compact = sizeClass === 'compact';
  return (
    <Glass tone="strong" floating radius={radii.pill} style={styles.pill}>
      <View style={styles.plane}>
        <Plane size={18} color={colors.accent} strokeWidth={2.3} />
      </View>
      <AppText variant="body" weight="700" numberOfLines={1} style={styles.route}>
        {from} → {to}
        {compact ? '' : <AppText variant="body" color={colors.textMuted}>{` · ${flight}`}</AppText>}
      </AppText>
      <View style={styles.divider} />
      <AppText variant="body" color={colors.textMuted} numberOfLines={1}>
        {t('pass.gate')} <AppText variant="body" weight="700" color={colors.accentText}>{gate}</AppText>
      </AppText>
      <View style={styles.divider} />
      <AppText variant="body" weight="700" tabular>
        {departure}
      </AppText>
      {chevron && !compact ? <ChevronRight size={16} color={colors.text3} /> : null}
    </Glass>
  );
}

const styles = StyleSheet.create({
  // Aproape opacă: cardurile derulate trec pe sub pastilă și textul lor nu trebuie să se vadă prin ea
  pill: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 56, paddingLeft: 8, paddingRight: spacing.md, backgroundColor: colors.glassSolid },
  plane: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  route: { flex: 1, minWidth: 0 },
  divider: { width: 1, height: 22, backgroundColor: colors.lineVertical },
});
