/**
 * 06_AsistentFloSketch.tsx
 * "Asistent / Flo" Screen — AI Travel Assistant matching Peer Reference 1:1
 * Aeroportul Craiova · AirportApp
 *
 * KINETIC SPECS (animation implementation notes):
 *  - Flo avatar live status indicator pulses scale 0.85→1.2 every 1800ms
 *  - Hero flight summary card fades up on entrance (translateY 18→0, opacity 0→1, 380ms)
 *  - Chat bubbles enter with staggered slide-up and soft scale bounce (damping: 14, stiffness: 190)
 *  - User message pill has glowing violet drop-shadow (shadowColor: '#6366F1', shadowRadius: 16)
 *  - Streaming text effect: simulated token-by-token reveal with cursor blink
 *  - Quick prompt pills have spring scale 0.96 on press; scroll smoothly horizontally
 *  - Floating purple glass input bar floats above keyboard with layout spring animation
 *  - Send button pulses on active text input, rotates 15° on send trigger
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  useWindowDimensions,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Circle,
  Path,
  G,
} from 'react-native-svg';

// ─── TYPES ──────────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: string;
  sender: 'flo' | 'user';
  text: string;
  timestamp: string;
  actionChip?: {
    label: string;
    icon: string;
  };
}

interface QuickPrompt {
  id: string;
  label: string;
  icon: string;
}

// ─── MOCK DATA ──────────────────────────────────────────────────────────────────

const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'flo',
    text: 'Bună, Ion! Sunt Flo, asistentul tău personal pentru zborul W6 3541 către Londra Luton. Te pot ajuta cu detalii despre poartă, timpii de așteptare, bagaje sau navigație prin aeroport.',
    timestamp: '08:22 · Pe dispozitiv',
  },
  {
    id: 'm2',
    sender: 'user',
    text: 'Ce loc am și la ce poartă trebuie să ajung?',
    timestamp: '08:23',
  },
  {
    id: 'm3',
    sender: 'flo',
    text: 'Locul tău este 14C (culoar, zbor Wizz Air W6 3541), iar îmbarcarea se face la Poarta 3 de la parter. Controlul de securitate durează acum ~8 minute, deci ești în grafic!',
    timestamp: '08:23 · Pe dispozitiv',
    actionChip: {
      label: 'Arată traseul spre Poarta 3 pe hartă',
      icon: '🗺',
    },
  },
];

const QUICK_PROMPTS: QuickPrompt[] = [
  { id: 'p1', label: 'Ce loc am?', icon: '💺' },
  { id: 'p2', label: 'La ce oră e îmbarcarea?', icon: '⏱' },
  { id: 'p3', label: 'Cât durează controlul?', icon: '🛡' },
  { id: 'p4', label: 'Reguli bagaj de mână', icon: '🧳' },
  { id: 'p5', label: 'Cea mai apropiată cafenea', icon: '☕' },
  { id: 'p6', label: 'Prognoza meteo Luton', icon: '☁️' },
];

// ─── COMPONENT ──────────────────────────────────────────────────────────────────

export function AsistentFloScreen() {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const [inputText, setInputText] = useState('');
  const [activeTab, setActiveTab] = useState(3); // Asistent

  return (
    <View style={styles.screenRoot}>
      {/* 1. ATMOSPHERIC "SKY & DAWN" CANVAS */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.canvasBase} />
        <View style={styles.canvasSkyTint} />
        <View style={styles.canvasLavenderBand} />
        <View style={styles.canvasPeachHorizon} />

        {/* Ambient organic glass blobs */}
        <View style={[styles.blob, styles.blobBlue]} />
        <View style={[styles.blob, styles.blobViolet]} />
        <View style={[styles.blob, styles.blobCyan]} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          isCompact && styles.scrollContentCompact,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. FLO TRAVEL ASSISTANT TOP HEADER */}
        <View style={styles.topHeader}>
          <View style={styles.assistantIdentityRow}>
            {/* Flo Avatar with Gradient Glow & Live Pulse Dot */}
            <View style={styles.avatarContainer}>
              <Svg width={46} height={46} viewBox="0 0 46 46">
                <Defs>
                  <LinearGradient id="floAvatarGrad" x1="0" y1="0" x2="1" y2="1">
                    <Stop offset="0" stopColor="#6366F1" />
                    <Stop offset="0.5" stopColor="#8B5CF6" />
                    <Stop offset="1" stopColor="#D946EF" />
                  </LinearGradient>
                </Defs>
                <Circle cx="23" cy="23" r="23" fill="url(#floAvatarGrad)" />
                {/* Stylized Sparkle/Assistant Face Icon */}
                <Path
                  d="M23 12 L24.8 19.2 L32 21 L24.8 22.8 L23 30 L21.2 22.8 L14 21 L21.2 19.2 Z"
                  fill="#FFFFFF"
                />
                <Circle cx="28" cy="15" r="1.5" fill="#FFFFFF" opacity={0.8} />
              </Svg>
              {/* Live Status Indicator Dot */}
              {/* KINETIC: Pulse scale 0.85→1.2 every 1800ms */}
              <View style={styles.livePulseDot} />
            </View>

            <View style={styles.assistantTitleBlock}>
              <View style={styles.nameRow}>
                <Text style={styles.assistantName}>Flo</Text>
                <View style={styles.offlineBadge}>
                  <Text style={styles.offlineBadgeText}>Offline · pe telefon</Text>
                </View>
              </View>
              <Text style={styles.assistantSubtitle}>Travel assistant · Craiova</Text>
            </View>
          </View>

          {/* Language Selector Pill (RO ▾) */}
          <Pressable
            style={({ pressed }) => [
              styles.langPill,
              pressed && styles.pillPressed,
            ]}
          >
            <Text style={styles.langPillText}>RO ▾</Text>
          </Pressable>
        </View>

        {/* 3. HERO FLIGHT SUMMARY GLASS CARD (Flo Peer Reference 1:1) */}
        {/* KINETIC: Fades up on screen entrance, spring scale 0.98 on press */}
        <View style={styles.heroGlassCard}>
          {/* Specular 1px top highlight sheen */}
          <View style={styles.specularSheenOverlay} />

          {/* Decorative sky/wing backdrop bleed inside card */}
          <View style={styles.heroBackdropBleed} pointerEvents="none">
            <Svg width="100%" height={120} viewBox="0 0 340 120">
              <Defs>
                <LinearGradient id="wingGlow" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor="#8DB6FF" stopOpacity="0.22" />
                  <Stop offset="0.6" stopColor="#C3B5FF" stopOpacity="0.10" />
                  <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                </LinearGradient>
              </Defs>
              <Path
                d="M-20,110 C80,30 200,10 360,70 L360,120 L-20,120 Z"
                fill="url(#wingGlow)"
              />
            </Svg>
          </View>

          {/* Flight Carrier & Status Badge */}
          <View style={styles.heroCardHeaderRow}>
            <View style={styles.carrierTag}>
              <Text style={styles.carrierTagText}>Wizz Air · W6 3541</Text>
            </View>
            <View style={styles.statusBadgeOnTime}>
              <View style={styles.statusDotGreen} />
              <Text style={styles.statusBadgeText}>LA TIMP</Text>
            </View>
          </View>

          {/* Countdown Hero Metric */}
          <View style={styles.heroCountdownSection}>
            <View style={styles.countdownNumberRow}>
              {/* KINETIC: Hero number rolls on change */}
              <Text style={styles.countdownBigNumber}>84</Text>
              <Text style={styles.countdownUnitText}>min</Text>
            </View>
            <Text style={styles.countdownLabel}>până la începerea îmbarcării</Text>
          </View>

          {/* Nested Inset Glass 3-Column Strip */}
          <View style={styles.heroMetricsStrip}>
            {/* Column 1: LOC */}
            <View style={styles.metricColumn}>
              <Text style={styles.metricMicroLabel}>LOC</Text>
              <Text style={styles.metricPrimaryValue}>14C</Text>
              <Text style={styles.metricSubDetail}>Culoar</Text>
            </View>

            <View style={styles.metricVerticalDivider} />

            {/* Column 2: POARTĂ */}
            <View style={styles.metricColumn}>
              <Text style={styles.metricMicroLabel}>POARTĂ</Text>
              <Text style={styles.metricPrimaryValue}>3</Text>
              <Text style={styles.metricSubDetail}>Parter</Text>
            </View>

            <View style={styles.metricVerticalDivider} />

            {/* Column 3: ÎMBARCARE */}
            <View style={styles.metricColumn}>
              <Text style={styles.metricMicroLabel}>ÎMBARCARE</Text>
              <Text style={styles.metricPrimaryValue}>10:00</Text>
              <Text style={styles.metricSubDetail}>Închide 10:25</Text>
            </View>
          </View>
        </View>

        {/* 4. CHAT STREAM SECTION */}
        <View style={styles.chatSection}>
          <View style={styles.chatSectionHeader}>
            <Text style={styles.chatSectionTitle}>Conversație</Text>
            <Text style={styles.chatPrivacyNote}>100% procesat local · Fără cont</Text>
          </View>

          {MOCK_MESSAGES.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageRow,
                msg.sender === 'user' ? styles.messageRowUser : styles.messageRowFlo,
              ]}
            >
              {/* Flo Avatar for assistant responses */}
              {msg.sender === 'flo' && (
                <View style={styles.chatAvatarMini}>
                  <Text style={styles.chatAvatarMiniText}>✨</Text>
                </View>
              )}

              {/* Message Bubble Container */}
              <View
                style={[
                  styles.bubbleBase,
                  msg.sender === 'user' ? styles.bubbleUser : styles.bubbleFlo,
                ]}
              >
                {/* Specular sheen on Flo frosted bubble */}
                {msg.sender === 'flo' && <View style={styles.bubbleSheen} />}

                <Text
                  style={[
                    styles.messageText,
                    msg.sender === 'user' ? styles.messageTextUser : styles.messageTextFlo,
                  ]}
                >
                  {msg.text}
                </Text>

                {/* Optional Interactive Action Chip */}
                {msg.actionChip && (
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionChipButton,
                      pressed && styles.pillPressed,
                    ]}
                  >
                    <Text style={styles.actionChipIcon}>{msg.actionChip.icon}</Text>
                    <Text style={styles.actionChipLabel}>{msg.actionChip.label}</Text>
                    <Text style={styles.actionChipArrow}>›</Text>
                  </Pressable>
                )}

                <Text
                  style={[
                    styles.messageTimestamp,
                    msg.sender === 'user'
                      ? styles.timestampUser
                      : styles.timestampFlo,
                  ]}
                >
                  {msg.timestamp}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* 5. HORIZONTAL QUICK PROMPT PILLS */}
        <View style={styles.promptsWrapper}>
          <Text style={styles.promptsSectionLabel}>ÎNTREBĂRI SUGERATE</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.promptsScrollTrack}
          >
            {QUICK_PROMPTS.map((prompt) => (
              <Pressable
                key={prompt.id}
                style={({ pressed }) => [
                  styles.promptGlassPill,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setInputText(prompt.label)}
              >
                <Text style={styles.promptIcon}>{prompt.icon}</Text>
                <Text style={styles.promptText}>{prompt.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Bottom spacer so input doesn't overlap content */}
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* 6. FLOATING PURPLE-TINTED GLASS INPUT BAR */}
      <View style={styles.inputDockContainer}>
        <View style={styles.inputGlassCapsule}>
          <View style={styles.inputLeftIcon}>
            <Text style={{ fontSize: 16 }}>✨</Text>
          </View>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Întreabă despre zborul tău..."
            placeholderTextColor="#7A86A6"
          />
          <Pressable
            style={({ pressed }) => [
              styles.sendButtonGradient,
              pressed && styles.sendButtonPressed,
              inputText.length > 0 && styles.sendButtonActive,
            ]}
          >
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path
                d="M22 2L11 13"
                stroke="#FFFFFF"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M22 2L15 22L11 13L2 9L22 2Z"
                stroke="#FFFFFF"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        </View>
      </View>

      {/* 7. FLOATING GLASS TAB BAR (Asistent active) */}
      <View style={styles.tabBarWrapper}>
        <View style={styles.tabBarCapsule}>
          <Pressable
            style={styles.tabItem}
            onPress={() => setActiveTab(0)}
          >
            <Text style={styles.tabIcon}>🧭</Text>
            <Text style={styles.tabLabel}>Călătorie</Text>
          </Pressable>

          <Pressable
            style={styles.tabItem}
            onPress={() => setActiveTab(1)}
          >
            <Text style={styles.tabIcon}>🗺</Text>
            <Text style={styles.tabLabel}>Hartă</Text>
          </Pressable>

          <Pressable
            style={styles.tabItem}
            onPress={() => setActiveTab(2)}
          >
            <Text style={styles.tabIcon}>✈</Text>
            <Text style={styles.tabLabel}>Zbor</Text>
          </Pressable>

          {/* Active Tab: Asistent */}
          <Pressable
            style={[styles.tabItem, styles.tabItemActive]}
            onPress={() => setActiveTab(3)}
          >
            <View style={styles.activeTabGlowPill} />
            <Text style={[styles.tabIcon, styles.tabIconActive]}>💬</Text>
            <Text style={[styles.tabLabel, styles.tabLabelActive]}>Asistent</Text>
          </Pressable>

          <Pressable
            style={styles.tabItem}
            onPress={() => setActiveTab(4)}
          >
            <Text style={styles.tabIcon}>👤</Text>
            <Text style={styles.tabLabel}>Profil</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// ─── STYLES ─────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },

  /* Atmospheric Background Layers */
  canvasBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F8FAFF',
  },
  canvasSkyTint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(199, 219, 255, 0.65)',
  },
  canvasLavenderBand: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    height: '35%',
    backgroundColor: 'rgba(243, 232, 255, 0.45)',
  },
  canvasPeachHorizon: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '35%',
    backgroundColor: 'rgba(255, 232, 229, 0.35)',
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
  blobBlue: {
    width: 280,
    height: 280,
    top: -50,
    left: -40,
    backgroundColor: 'rgba(141, 182, 255, 0.50)',
  },
  blobViolet: {
    width: 260,
    height: 260,
    top: 220,
    right: -60,
    backgroundColor: 'rgba(195, 181, 255, 0.45)',
  },
  blobCyan: {
    width: 220,
    height: 220,
    bottom: 120,
    left: 20,
    backgroundColor: 'rgba(168, 230, 255, 0.38)',
  },

  /* Scroll container */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 20,
  },
  scrollContentCompact: {
    paddingHorizontal: 14,
    paddingTop: 44,
  },

  /* Top Header */
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  assistantIdentityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
    width: 46,
    height: 46,
    borderRadius: 23,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  livePulseDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  assistantTitleBlock: {
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  assistantName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  offlineBadge: {
    backgroundColor: 'rgba(100, 116, 139, 0.12)',
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(100, 116, 139, 0.20)',
  },
  offlineBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    letterSpacing: 0.3,
  },
  assistantSubtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#64748B',
  },
  langPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.90)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  langPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: 0.4,
  },
  pillPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },

  /* Hero Flight Summary Glass Card */
  heroGlassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.68)',
    borderRadius: 30,
    borderWidth: 1.5,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.88)',
    borderRightColor: 'rgba(255, 255, 255, 0.42)',
    borderBottomColor: 'rgba(255, 255, 255, 0.35)',
    padding: 22,
    marginBottom: 24,
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.14,
    shadowRadius: 30,
    elevation: 9,
    position: 'relative',
    overflow: 'hidden',
  },
  specularSheenOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.90)',
  },
  heroBackdropBleed: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    opacity: 0.85,
  },
  heroCardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  carrierTag: {
    backgroundColor: 'rgba(46, 91, 255, 0.08)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  carrierTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2448D8',
    letterSpacing: 0.3,
  },
  statusBadgeOnTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  statusDotGreen: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 0.6,
  },
  heroCountdownSection: {
    marginBottom: 18,
  },
  countdownNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  countdownBigNumber: {
    fontSize: 52,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -1.8,
  },
  countdownUnitText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#475569',
    letterSpacing: -0.4,
  },
  countdownLabel: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#64748B',
    marginTop: -2,
  },

  /* Inset 3-Column Metrics Strip */
  heroMetricsStrip: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.48)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    paddingVertical: 14,
    paddingHorizontal: 8,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  metricColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricMicroLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  metricPrimaryValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  metricSubDetail: {
    fontSize: 11,
    fontWeight: '500',
    color: '#94A3B8',
  },
  metricVerticalDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(15, 23, 42, 0.10)',
    marginVertical: 4,
  },

  /* Chat Section */
  chatSection: {
    gap: 16,
    marginBottom: 24,
  },
  chatSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  chatSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  chatPrivacyNote: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
  messageRow: {
    flexDirection: 'row',
    gap: 10,
    maxWidth: '88%',
  },
  messageRowFlo: {
    alignSelf: 'flex-start',
  },
  messageRowUser: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  chatAvatarMini: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(99, 102, 241, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  chatAvatarMiniText: {
    fontSize: 14,
  },
  bubbleBase: {
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 8,
  },
  bubbleFlo: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.90)',
    borderRightColor: 'rgba(255, 255, 255, 0.45)',
    borderBottomColor: 'rgba(255, 255, 255, 0.35)',
    borderTopLeftRadius: 6,
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  bubbleSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.90)',
  },
  bubbleUser: {
    backgroundColor: '#4F5FFF', // Simulated Arc gradient midpoint
    borderTopRightRadius: 6,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 16,
    elevation: 6,
  },
  messageText: {
    fontSize: 14.5,
    lineHeight: 21,
  },
  messageTextFlo: {
    color: '#0F172A',
    fontWeight: '400',
  },
  messageTextUser: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  messageTimestamp: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
  timestampFlo: {
    color: '#94A3B8',
  },
  timestampUser: {
    color: 'rgba(255, 255, 255, 0.70)',
  },
  actionChipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(46, 91, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(46, 91, 255, 0.20)',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  actionChipIcon: {
    fontSize: 14,
  },
  actionChipLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#2448D8',
  },
  actionChipArrow: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2448D8',
  },

  /* Horizontal Quick Prompts */
  promptsWrapper: {
    gap: 10,
    marginBottom: 16,
  },
  promptsSectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#64748B',
    paddingHorizontal: 4,
  },
  promptsScrollTrack: {
    gap: 8,
    paddingRight: 20,
  },
  promptGlassPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 14,
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  promptIcon: {
    fontSize: 13,
  },
  promptText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#1E293B',
  },

  /* Floating Purple-Tinted Glass Input Bar */
  inputDockContainer: {
    position: 'absolute',
    bottom: 84, // Sits above floating tab bar
    left: 16,
    right: 16,
    zIndex: 20,
  },
  inputGlassCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 240, 255, 0.88)', // Soft purple-tinted glass
    borderWidth: 1.5,
    borderColor: 'rgba(195, 181, 255, 0.80)',
    borderRadius: 999,
    paddingVertical: 6,
    paddingLeft: 14,
    paddingRight: 6,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.20,
    shadowRadius: 20,
    elevation: 10,
  },
  inputLeftIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
    paddingVertical: 8,
  },
  sendButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  sendButtonActive: {
    backgroundColor: '#6366F1',
    transform: [{ scale: 1.05 }],
  },
  sendButtonPressed: {
    transform: [{ scale: 0.94 }],
  },

  /* Floating Glass Bottom Tab Bar */
  tabBarWrapper: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    zIndex: 30,
  },
  tabBarCapsule: {
    flexDirection: 'row',
    height: 62,
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    shadowColor: '#1B2F8F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 12,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    gap: 3,
  },
  tabItemActive: {
    position: 'relative',
  },
  activeTabGlowPill: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(46, 91, 255, 0.12)',
    borderRadius: 999,
  },
  tabIcon: {
    fontSize: 18,
    color: '#94A3B8',
  },
  tabIconActive: {
    color: '#2E5BFF',
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
  },
  tabLabelActive: {
    color: '#2E5BFF',
    fontWeight: '700',
  },
});

