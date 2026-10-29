import { useNavigation, CommonActions } from '@react-navigation/native';
import { ArrowUpDown, Bell, ChevronRight, Clock, Layers, Play, Plus, RotateCcw, Ticket, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Segmented, Toggle } from '../components/Controls';
import { Glass } from '../components/Glass';
import { ListRow, ScrollScreen, ScreenHeader } from '../components/Layout';
import { useLanguage, useT } from '../i18n';
import { formatLocalTime, formatLongDate } from '../lib/time';
import { clock, flightData } from '../services';
import { useFlightMode } from '../store/flightMode';
import { useIndoorNav } from '../store/indoorNav';
import { useSettings } from '../store/settings';
import { useSplash } from '../store/splash';
import { appStorage } from '../store/storage';
import { useTickets } from '../store/tickets';
import { useLayout } from '../theme/responsive';
import { colors, spacing } from '../theme/tokens';

export function ProfileScreen() {
  const t = useT();
  const language = useLanguage();
  const navigation = useNavigation();
  const settings = useSettings();
  const { tickets, activeTicketId, setActive, clearAll } = useTickets();
  const { columns } = useLayout();
  const [, refresh] = useState(0);
  const replaySplash = useSplash(s => s.replay);

  const clearData = () =>
    Alert.alert(t('profile.clearConfirmTitle'), t('profile.clearConfirmBody'), [
      { text: t('profile.cancel'), style: 'cancel' },
      {
        text: t('profile.clearConfirm'),
        style: 'destructive',
        onPress: async () => {
          useIndoorNav.getState().stop();
          useFlightMode.getState().backToGround();
          clearAll();
          settings.reset();
          await appStorage.clear();
          navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'AddTicket' }] }));
        },
      },
    ]);

  const demoNow = clock.now();
  const sections = (
    <>
      <View style={styles.section}>
        <AppText variant="label">{t('profile.language')}</AppText>
        <Segmented
          value={language}
          onChange={settings.setLanguage}
          options={[
            { value: 'ro', label: 'Română' },
            { value: 'en', label: 'English' },
          ]}
        />
      </View>

      <View style={styles.section}>
        <AppText variant="label">{t('profile.tickets')}</AppText>
        <Glass style={styles.list}>
          {tickets.map((ticket, i) => {
            const flight = flightData.getFlight(ticket.flightId);
            const from = flight ? flightData.getAirport(flight.from) : null;
            const active = ticket.id === activeTicketId;
            return (
              <ListRow
                key={ticket.id}
                icon={Ticket}
                iconTone={active ? 'accent' : 'default'}
                title={`${ticket.pass.from} → ${ticket.pass.to} · ${ticket.pass.carrier} ${ticket.pass.flightNumber}`}
                subtitle={flight && from ? `${formatLongDate(flight.departureUtc, from.utcOffsetMin, language)} · ${formatLocalTime(flight.departureUtc, from.utcOffsetMin)} · ${ticket.pass.seat}` : ticket.pass.seat}
                right={active ? <Badge tone="accent" label={t('profile.active')} /> : <ChevronRight size={20} color={colors.text3} />}
                onPress={() => (active ? navigation.navigate('Pass', { ticketId: ticket.id }) : setActive(ticket.id))}
                last={i === tickets.length - 1}
              />
            );
          })}
          <ListRow icon={Plus} title={t('profile.addTicket')} onPress={() => navigation.navigate('AddTicket')} last />
        </Glass>
      </View>
    </>
  );

  const preferences = (
    <>
      <View style={styles.section}>
        <AppText variant="label">{t('profile.landing')}</AppText>
        <Glass style={styles.list}>
          <ListRow icon={Clock} title={t('profile.localTime')} right={<Toggle value={settings.landingLocalTime} onChange={settings.setLandingLocalTime} label={t('profile.localTime')} />} />
          <ListRow icon={Bell} title={t('profile.airplaneReminder')} right={<Toggle value={settings.landingAirplaneReminder} onChange={settings.setLandingAirplaneReminder} label={t('profile.airplaneReminder')} />} last />
        </Glass>
      </View>

      <View style={styles.section}>
        <AppText variant="label">{t('profile.accessibility')}</AppText>
        <Glass style={styles.list}>
          <ListRow icon={Layers} title={t('profile.reduceTransparency')} right={<Toggle value={settings.reduceTransparency} onChange={settings.setReduceTransparency} label={t('profile.reduceTransparency')} />} />
          <ListRow icon={ArrowUpDown} title={t('profile.avoidStairs')} right={<Toggle value={settings.avoidStairs} onChange={settings.setAvoidStairs} label={t('profile.avoidStairs')} />} last />
        </Glass>
      </View>

      <View style={styles.section}>
        <AppText variant="label">{t('profile.demo')}</AppText>
        <Glass style={styles.demo}>
          <AppText variant="headline" tabular>
            {t('profile.demoClock', { time: formatLocalTime(demoNow, 120) })}
          </AppText>
          <View style={styles.demoActions}>
            <Button label={t('profile.demoAdvance')} variant="glass" size="sm" onPress={() => { clock.advance(30); refresh(n => n + 1); }} style={styles.flex} />
            <Button label={t('profile.demoReset')} icon={RotateCcw} variant="glass" size="sm" onPress={() => { clock.reset(); refresh(n => n + 1); }} style={styles.flex} />
          </View>
          <Button label={t('profile.demoSplash')} icon={Play} variant="glass" size="sm" onPress={replaySplash} />
        </Glass>
      </View>

      <Button label={t('profile.clear')} icon={Trash2} variant="danger" onPress={clearData} />
      <AppText variant="caption" weight="400" color={colors.textMuted} align="center">
        {t('profile.version')}
      </AppText>
    </>
  );

  const header = (
    <View style={styles.header}>
      <View style={styles.avatar}>
        <AppText variant="headline" color={colors.onAccent}>
          {initials(tickets.find(x => x.id === activeTicketId)?.pass.passengerName)}
        </AppText>
      </View>
      <View style={styles.flex}>
        <ScreenHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />
      </View>
    </View>
  );

  if (columns === 2) {
    return (
      <ScrollScreen>
        {header}
        <View style={styles.columns}>
          <View style={[styles.flex, styles.col]}>{sections}</View>
          <View style={[styles.flex, styles.col]}>{preferences}</View>
        </View>
      </ScrollScreen>
    );
  }

  return (
    <ScrollScreen>
      {header}
      {sections}
      {preferences}
    </ScrollScreen>
  );
}

/** „POPESCU/ANDREI” → „AP” */
function initials(name?: string): string {
  if (!name) return '·';
  const [last, first] = name.split('/');
  return `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '·';
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  section: { gap: spacing.sm },
  list: { paddingHorizontal: spacing.lg, paddingVertical: 2 },
  demo: { padding: spacing.lg, gap: spacing.md },
  demoActions: { flexDirection: 'row', gap: spacing.sm },
  columns: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  col: { gap: spacing.md },
});
