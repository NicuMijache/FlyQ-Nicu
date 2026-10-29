import { useNavigation } from '@react-navigation/native';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useT } from '../i18n';
import { formatLocalTime } from '../lib/time';
import { flightData } from '../services';
import { useActiveTicket } from '../store/tickets';
import { useLayout } from '../theme/responsive';
import { colors, spacing } from '../theme/tokens';
import { AppText } from './AppText';
import { Glass } from './Glass';
import { BrandLogo } from './BrandLogo';

// Biletul în formă mică, fixat sus pe Călătorie, Hartă și Asistent: ruta, zborul, locul,
// poarta și ora de plecare. Atingerea deschide boarding pass-ul complet.
export function TicketStrip() {
  const t = useT();
  const navigation = useNavigation();
  const ticket = useActiveTicket();
  const { sizeClass, sideNav } = useLayout();

  const flight = ticket ? flightData.getFlight(ticket.flightId) : null;
  const from = flight ? flightData.getAirport(flight.from) : null;
  // Pe tableta în landscape biletul e deja în meniul lateral
  if (!ticket || !flight || !from || sideNav) return null;

  const compact = sizeClass === 'compact';
  const departure = formatLocalTime(flight.departureUtc, from.utcOffsetMin);
  const label = t('strip.a11y', {
    from: flight.from,
    to: flight.to,
    flight: `${flight.carrier} ${flight.flightNumber}`,
    seat: ticket.pass.seat,
    gate: flight.gate,
    time: departure,
  });

  return (
    <Pressable
      onPress={() => navigation.navigate('Pass', { ticketId: ticket.id })}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={t('strip.hint')}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <Glass tone="strong" floating radius={22} style={[styles.strip, styles.solid]}>
        <BrandLogo size={34} />
        <View style={styles.main}>
          <AppText variant="headline" weight="700" numberOfLines={1}>
            {flight.from} → {flight.to}
          </AppText>
          <AppText variant="caption" color={colors.text2} numberOfLines={1}>
            {flight.carrier} {flight.flightNumber}
            {compact ? '' : ` · ${t('pass.seat')} ${ticket.pass.seat}`}
          </AppText>
        </View>
        <View style={styles.cell}>
          <AppText variant="label">{t('pass.gate')}</AppText>
          <AppText variant="title" color={colors.accentText} style={styles.gate}>
            {flight.gate}
          </AppText>
        </View>
        <View style={[styles.cell, styles.divider]}>
          <AppText variant="label">{t('flight.departure')}</AppText>
          <AppText variant="headline" weight="700" tabular>
            {departure}
          </AppText>
        </View>
        {!compact && <ChevronRight size={18} color={colors.text3} />}
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, minHeight: 60 },
  // Cardurile derulate trec pe sub bandă; sticla aproape opacă le ascunde textul
  solid: { backgroundColor: colors.glassSolid },
  main: { flex: 1, minWidth: 0 },
  cell: { alignItems: 'center' },
  divider: { paddingLeft: spacing.md, borderLeftWidth: 1, borderLeftColor: colors.line },
  gate: { lineHeight: 28 },
});
