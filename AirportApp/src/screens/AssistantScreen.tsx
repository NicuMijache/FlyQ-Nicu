import { useNavigation } from '@react-navigation/native';
import { Cpu, Plane, Send, Sparkles, Ticket } from 'lucide-react-native';
import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '../components/AppText';
import { ChatBubble } from '../components/ChatBubble';
import { Chip } from '../components/Controls';
import { Glass } from '../components/Glass';
import { pressFeedback } from '../components/press';
import { EmptyState, Screen, ScreenHeader } from '../components/Layout';
import { TicketStrip } from '../components/TicketStrip';
import { useLanguage, useT, type TranslationKey } from '../i18n';
import { formatLocalTime, formatNumber } from '../lib/time';
import { assistant, clock, flightData } from '../services';
import { useFlightMode } from '../store/flightMode';
import { useActiveTicket } from '../store/tickets';
import { colors, radii, spacing } from '../theme/tokens';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text: string;
}

const GROUND_SUGGESTIONS: TranslationKey[] = ['assistant.s.seat', 'assistant.s.boarding', 'assistant.s.security'];
const AIR_SUGGESTIONS: TranslationKey[] = ['assistant.s.landing', 'assistant.s.turbulence', 'assistant.s.phone'];

export function AssistantScreen() {
  const t = useT();
  const language = useLanguage();
  const navigation = useNavigation();
  const ticket = useActiveTicket();
  const { phase, position } = useFlightMode();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [streamingId, setStreamingId] = useState<number | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const nextId = useRef(1);

  const flight = ticket ? flightData.getFlight(ticket.flightId) : null;
  const from = flight ? flightData.getAirport(flight.from) : null;

  if (!ticket || !flight || !from) {
    return (
      <Screen>
        <ScreenHeader title={t('assistant.title')} />
        <EmptyState icon={Ticket} title={t('journey.empty.title')} body={t('assistant.empty')} actionLabel={t('journey.empty.cta')} onAction={() => navigation.navigate('AddTicket')} />
      </Screen>
    );
  }

  const inAir = phase === 'inAir' && position;
  const flightCode = `${flight.carrier} ${flight.flightNumber}`;
  const context = inAir
    ? t('assistant.contextAir', { flight: flightCode, seat: ticket.pass.seat, alt: formatNumber(position.altitudeM), left: formatNumber(position.distanceRemainingKm) })
    : t('assistant.context', { flight: flightCode, seat: ticket.pass.seat, gate: flight.gate, boarding: formatLocalTime(flight.boardingUtc, from.utcOffsetMin) });

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || streamingId !== null) return;
    const userMsg: Message = { id: nextId.current++, role: 'user', text: q };
    const answerId = nextId.current++;
    setMessages(m => [...m, userMsg, { id: answerId, role: 'assistant', text: '' }]);
    setInput('');
    setStreamingId(answerId);
    // Contextul zborului (bilet, oră, date din tracker) se trimite împreună cu întrebarea
    const stream = assistant.ask(q, { flight, ticket, position: position ?? undefined, nowUtc: clock.now().toISOString(), language });
    try {
      for await (const token of stream) {
        setMessages(m => m.map(msg => (msg.id === answerId ? { ...msg, text: msg.text + token } : msg)));
        scrollRef.current?.scrollToEnd({ animated: true });
      }
    } finally {
      setStreamingId(null);
    }
  };

  const suggestions = inAir ? AIR_SUGGESTIONS : GROUND_SUGGESTIONS;

  return (
    <Screen background={inAir ? 'sky' : 'default'} contentStyle={styles.content} column="columnWide" top={<TicketStrip />}>
      <ScreenHeader
        title={t('assistant.title')}
        subtitle={t('assistant.subtitle')}
        right={
          <View style={styles.offline}>
            <Cpu size={15} color={colors.success} />
            <AppText variant="caption" color={colors.successText} weight="700">
              {t('assistant.offline')}
            </AppText>
          </View>
        }
      />
      {/* La sol, banda cu biletul de sus arată deja contextul; în aer adăugăm datele din tracker */}
      {inAir && (
        <Glass radius={radii.md} style={styles.ctx}>
          <Plane size={15} color={colors.text2} />
          <AppText variant="caption" weight="400" color={colors.text2} style={styles.flex}>
            {context}
          </AppText>
        </Glass>
      )}

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scrollRef} style={styles.flex} contentContainerStyle={styles.messages} onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
          <ChatBubble role="assistant" author={t('assistant.name')} text={t('assistant.welcome', { flight: flightCode })} />
          {messages.map(m => (
            <ChatBubble key={m.id} role={m.role} author={m.role === 'user' ? t('assistant.you') : t('assistant.name')} text={m.text} streaming={m.id === streamingId} />
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sugsScroll} contentContainerStyle={styles.sugs} keyboardShouldPersistTaps="handled">
          {suggestions.map(key => (
            <Chip key={key} label={t(key)} icon={Sparkles} onPress={() => ask(t(key))} />
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <Glass radius={25} style={styles.inputWrap}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={t('assistant.placeholder')}
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              onSubmitEditing={() => ask(input)}
              returnKeyType="send"
              accessibilityLabel={t('assistant.placeholder')}
            />
          </Glass>
          <Pressable
            onPress={() => ask(input)}
            disabled={!input.trim() || streamingId !== null}
            style={pressFeedback([styles.send, (!input.trim() || streamingId !== null) && styles.sendDisabled])}
            accessibilityRole="button"
            accessibilityLabel={t('assistant.send')}
          >
            <Send size={20} color={colors.onAccent} />
          </Pressable>
        </View>
        <AppText variant="caption" weight="400" color={colors.textMuted} align="center" style={styles.disclaimer}>
          {t('assistant.disclaimer')}
        </AppText>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: spacing.sm },
  offline: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, minHeight: 32, borderRadius: radii.pill, backgroundColor: colors.successSoft },
  ctx: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  messages: { gap: spacing.md, paddingVertical: spacing.sm, flexGrow: 1, justifyContent: 'flex-end' },
  sugsScroll: { flexGrow: 0, marginHorizontal: -spacing.lg },
  sugs: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  inputWrap: { flex: 1, minHeight: 50, justifyContent: 'center', paddingHorizontal: 18 },
  input: { color: colors.text, fontSize: 15, paddingVertical: spacing.md },
  send: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  sendDisabled: { opacity: 0.5 },
  disclaimer: { marginTop: spacing.xs },
});
