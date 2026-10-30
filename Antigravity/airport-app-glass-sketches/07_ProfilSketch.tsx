/**
 * 07_ProfilSketch.tsx
 * "Profil & Setări" Screen — Apple Settings-Style Grouped Frosted Glass Containers
 * Aeroportul Craiova · AirportApp
 *
 * KINETIC SPECS (animation implementation notes):
 *  - Settings sections stagger fade-up on entrance (delay i*60ms, translateY 16→0, opacity 0→1)
 *  - Toggles use custom spring physics (damping: 18, stiffness: 240) with subtle glow shadow
 *  - Language segmented pill slides active indicator with spring layout transition
 *  - Demo clock button advances with haptic bump simulation (spring scale 0.95→1.0)
 *  - Danger zone button has soft ambient red glow that pulses slightly on press
 *  - Replay splash trigger simulates smooth full-screen fade transition
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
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

// ─── COMPONENT ──────────────────────────────────────────────────────────────────

export function ProfilScreen() {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  // State toggles
  const [lang, setLang] = useState<'ro' | 'en'>('ro');
  const [localTimeToggle, setLocalTimeToggle] = useState(true);
  const [airplaneReminderToggle, setAirplaneReminderToggle] = useState(true);
  const [reduceTransparencyToggle, setReduceTransparencyToggle] = useState(false);
  const [avoidStairsToggle, setAvoidStairsToggle] = useState(false);
  const [demoTime, setDemoTime] = useState('08:22');
  const [activeTab, setActiveTab] = useState(4); // Profil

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
        {/* 2. USER PROFILE HERO HEADER */}
        <View style={styles.profileHeaderCard}>
          <View style={styles.specularSheenOverlay} />
          
          <View style={styles.profileHeaderContent}>
            {/* User Avatar with Gradient & Specular Border */}
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>IP</Text>
              </View>
              <View style={styles.avatarVerifiedBadge}>
                <Text style={{ fontSize: 9 }}>✓</Text>
              </View>
            </View>

            {/* User Names & Active Flight */}
            <View style={styles.profileNameBlock}>
              <Text style={styles.profileUserName}>Ion Popescu</Text>
              <Text style={styles.profileFlightSummary}>
                Wizz Air · W6 3541 · Loc 14C
              </Text>
              <View style={styles.craPassengerBadge}>
                <Text style={styles.craPassengerBadgeText}>Pasager Craiova (CRA)</Text>
              </View>
            </View>
          </View>

          {/* Language Segmented Control Pill */}
          <View style={styles.languageSegmentedContainer}>
            <Pressable
              style={[
                styles.languageOption,
                lang === 'ro' && styles.languageOptionActive,
              ]}
              onPress={() => setLang('ro')}
            >
              <Text
                style={[
                  styles.languageOptionText,
                  lang === 'ro' && styles.languageOptionTextActive,
                ]}
              >
                🇷🇴 Română
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.languageOption,
                lang === 'en' && styles.languageOptionActive,
              ]}
              onPress={() => setLang('en')}
            >
              <Text
                style={[
                  styles.languageOptionText,
                  lang === 'en' && styles.languageOptionTextActive,
                ]}
              >
                🇬🇧 English
              </Text>
            </Pressable>
          </View>
        </View>

        {/* 3. SECTION: BILETE SALVATE */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeaderTitle}>BILETE SALVATE</Text>

          <View style={styles.glassGroupCard}>
            <View style={styles.specularSheenOverlay} />

            {/* Active Ticket Item */}
            <Pressable
              style={({ pressed }) => [
                styles.ticketRow,
                pressed && styles.rowPressed,
              ]}
            >
              <View style={styles.ticketIconSquircle}>
                <Text style={{ fontSize: 18 }}>✈</Text>
              </View>

              <View style={styles.ticketDetails}>
                <View style={styles.ticketMainLine}>
                  <Text style={styles.ticketRoute}>CRA → LTN</Text>
                  <View style={styles.activePillBadge}>
                    <View style={styles.activeDotGreen} />
                    <Text style={styles.activePillText}>ACTIV</Text>
                  </View>
                </View>
                <Text style={styles.ticketSubText}>
                  31 Octombrie 2026 · 10:40 EET · Loc 14C
                </Text>
              </View>

              <Text style={styles.chevronIcon}>›</Text>
            </Pressable>

            <View style={styles.innerDivider} />

            {/* Add New Ticket Action Row */}
            <Pressable
              style={({ pressed }) => [
                styles.actionRow,
                pressed && styles.rowPressed,
              ]}
            >
              <View style={styles.plusIconSquircle}>
                <Text style={styles.plusIconText}>+</Text>
              </View>
              <Text style={styles.actionRowTitle}>Adaugă alt bilet de îmbarcare</Text>
              <Text style={styles.chevronIcon}>›</Text>
            </Pressable>
          </View>
        </View>

        {/* 4. SECTION: LA ATERIZARE */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeaderTitle}>LA ATERIZARE</Text>

          <View style={styles.glassGroupCard}>
            <View style={styles.specularSheenOverlay} />

            {/* Local Time & Timezone Toggle */}
            <View style={styles.settingToggleRow}>
              <View style={styles.settingIconSquircle}>
                <Text style={{ fontSize: 16 }}>⏱</Text>
              </View>
              <View style={styles.settingTexts}>
                <Text style={styles.settingTitle}>Ora locală și fusul orar</Text>
                <Text style={styles.settingDescription}>
                  Comută automat pe ora Londrei (GMT, -2h) la aterizare
                </Text>
              </View>
              <Switch
                value={localTimeToggle}
                onValueChange={setLocalTimeToggle}
                trackColor={{ false: 'rgba(11,20,48,0.12)', true: '#2E5BFF' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.innerDivider} />

            {/* Airplane Mode Reminder Toggle */}
            <View style={styles.settingToggleRow}>
              <View style={styles.settingIconSquircle}>
                <Text style={{ fontSize: 16 }}>🔔</Text>
              </View>
              <View style={styles.settingTexts}>
                <Text style={styles.settingTitle}>Reminder mod avion</Text>
                <Text style={styles.settingDescription}>
                  Notificare pentru dezactivarea modului avion la sol
                </Text>
              </View>
              <Switch
                value={airplaneReminderToggle}
                onValueChange={setAirplaneReminderToggle}
                trackColor={{ false: 'rgba(11,20,48,0.12)', true: '#2E5BFF' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* 5. SECTION: ACCESIBILITATE & CONFORT */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeaderTitle}>ACCESIBILITATE & DESIGN</Text>

          <View style={styles.glassGroupCard}>
            <View style={styles.specularSheenOverlay} />

            {/* Reduce Transparency Toggle */}
            <View style={styles.settingToggleRow}>
              <View style={styles.settingIconSquircle}>
                <Text style={{ fontSize: 16 }}>👁</Text>
              </View>
              <View style={styles.settingTexts}>
                <Text style={styles.settingTitle}>Reduce transparența</Text>
                <Text style={styles.settingDescription}>
                  Fundaluri solide albe pentru lizibilitate maximă
                </Text>
              </View>
              <Switch
                value={reduceTransparencyToggle}
                onValueChange={setReduceTransparencyToggle}
                trackColor={{ false: 'rgba(11,20,48,0.12)', true: '#2E5BFF' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.innerDivider} />

            {/* Avoid Stairs (Lifts Only) Toggle */}
            <View style={styles.settingToggleRow}>
              <View style={styles.settingIconSquircle}>
                <Text style={{ fontSize: 16 }}>🛗</Text>
              </View>
              <View style={styles.settingTexts}>
                <Text style={styles.settingTitle}>Rute fără scări (lift)</Text>
                <Text style={styles.settingDescription}>
                  Evită scările în navigația indoor; folosește doar lifturi
                </Text>
              </View>
              <Switch
                value={avoidStairsToggle}
                onValueChange={setAvoidStairsToggle}
                trackColor={{ false: 'rgba(11,20,48,0.12)', true: '#2E5BFF' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* 6. SECTION: DEMO & SIMULARE HACKATHON */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionTitleWithBadge}>
            <Text style={styles.sectionHeaderTitle}>SIMULARE & DEMO</Text>
            <View style={styles.demoPill}>
              <Text style={styles.demoPillText}>CRAIOVA 2026</Text>
            </View>
          </View>

          <View style={[styles.glassGroupCard, styles.demoGroupCard]}>
            <View style={styles.specularSheenOverlay} />

            {/* Clock Header Row */}
            <View style={styles.demoClockRow}>
              <View>
                <Text style={styles.demoClockLabel}>CEAS SIMULAT</Text>
                <Text style={styles.demoClockValue}>{demoTime}</Text>
              </View>
              <View style={styles.demoSyncTag}>
                <Text style={styles.demoSyncTagText}>Zbor la 10:40</Text>
              </View>
            </View>

            {/* Clock Quick-Action Buttons */}
            <View style={styles.demoActionsRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.demoActionButton,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setDemoTime('08:52')}
              >
                <Text style={styles.demoActionIcon}>⏩</Text>
                <Text style={styles.demoActionLabel}>+30 min</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.demoActionButton,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setDemoTime('08:22')}
              >
                <Text style={styles.demoActionIcon}>🔄</Text>
                <Text style={styles.demoActionLabel}>Reset 08:22</Text>
              </Pressable>
            </View>

            {/* Replay GSAP Splash Screen Button */}
            <Pressable
              style={({ pressed }) => [
                styles.replaySplashButton,
                pressed && styles.pillPressed,
              ]}
            >
              <View style={styles.replaySplashIconSquircle}>
                <Text style={{ fontSize: 14 }}>▶</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.replaySplashTitle}>Reia animația de pornire</Text>
                <Text style={styles.replaySplashSubtitle}>
                  Rulează animația GSAP cu lentilă transparentă
                </Text>
              </View>
              <Text style={styles.chevronIcon}>›</Text>
            </Pressable>
          </View>
        </View>

        {/* 7. DANGER ZONE (CLEAR ALL LOCAL DATA) */}
        <View style={styles.sectionContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.dangerButtonCard,
              pressed && styles.dangerButtonPressed,
            ]}
          >
            <View style={styles.dangerIconSquircle}>
              <Text style={{ fontSize: 16 }}>🗑</Text>
            </View>
            <Text style={styles.dangerButtonText}>Șterge toate datele locale</Text>
          </Pressable>
        </View>

        {/* 8. FOOTER BUILD METADATA */}
        <View style={styles.footerSection}>
          <Text style={styles.footerBrand}>FlyQ · Aeroportul Internațional Craiova</Text>
          <Text style={styles.footerVersion}>
            Versiunea 2.0 (Build 26) · Craiova Hackathon V2.0
          </Text>
          <Text style={styles.footerPrivacy}>
            Datele zborului sunt stocate exclusiv în memoria telefonului tău.
          </Text>
        </View>

        {/* Bottom space for FloatingGlassTabBar */}
        <View style={{ height: 96 }} />
      </ScrollView>

      {/* 9. FLOATING GLASS BOTTOM TAB BAR (Profil active) */}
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

          <Pressable
            style={styles.tabItem}
            onPress={() => setActiveTab(3)}
          >
            <Text style={styles.tabIcon}>💬</Text>
            <Text style={styles.tabLabel}>Asistent</Text>
          </Pressable>

          {/* Active Tab: Profil */}
          <Pressable
            style={[styles.tabItem, styles.tabItemActive]}
            onPress={() => setActiveTab(4)}
          >
            <View style={styles.activeTabGlowPill} />
            <Text style={[styles.tabIcon, styles.tabIconActive]}>👤</Text>
            <Text style={[styles.tabLabel, styles.tabLabelActive]}>Profil</Text>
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
    top: 240,
    right: -60,
    backgroundColor: 'rgba(195, 181, 255, 0.45)',
  },
  blobCyan: {
    width: 220,
    height: 220,
    bottom: 140,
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
    paddingBottom: 24,
  },
  scrollContentCompact: {
    paddingHorizontal: 14,
    paddingTop: 44,
  },

  /* Profile Header Hero Card */
  profileHeaderCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 28,
    borderWidth: 1.5,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.90)',
    borderRightColor: 'rgba(255, 255, 255, 0.45)',
    borderBottomColor: 'rgba(255, 255, 255, 0.35)',
    padding: 20,
    marginBottom: 24,
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 8,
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
  profileHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#2E5BFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.90)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 10,
    elevation: 5,
  },
  avatarInitials: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  avatarVerifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileNameBlock: {
    flex: 1,
    gap: 3,
  },
  profileUserName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  profileFlightSummary: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  craPassengerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(46, 91, 255, 0.08)',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginTop: 2,
  },
  craPassengerBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#2448D8',
    letterSpacing: 0.3,
  },

  /* Language Segmented Control Pill */
  languageSegmentedContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    borderRadius: 14,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.75)',
  },
  languageOption: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
  },
  languageOptionActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  languageOptionText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  languageOptionTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },

  /* Sections */
  sectionContainer: {
    marginBottom: 22,
    gap: 8,
  },
  sectionTitleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionHeaderTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#64748B',
    paddingHorizontal: 4,
    textTransform: 'uppercase',
  },
  demoPill: {
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 999,
  },
  demoPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#7C3AED',
    letterSpacing: 0.4,
  },

  /* Grouped Frosted Glass Card */
  glassGroupCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.68)',
    borderRadius: 24,
    borderWidth: 1.5,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.90)',
    borderRightColor: 'rgba(255, 255, 255, 0.45)',
    borderBottomColor: 'rgba(255, 255, 255, 0.35)',
    overflow: 'hidden',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 6,
    position: 'relative',
  },
  innerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(15, 23, 42, 0.08)',
    marginLeft: 58,
  },
  rowPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },

  /* Ticket Row */
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  ticketIconSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(46, 91, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketDetails: {
    flex: 1,
    gap: 3,
  },
  ticketMainLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ticketRoute: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  activePillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 999,
  },
  activeDotGreen: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10B981',
  },
  activePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 0.4,
  },
  ticketSubText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  chevronIcon: {
    fontSize: 20,
    fontWeight: '600',
    color: '#94A3B8',
  },

  /* Add Ticket Action Row */
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  plusIconSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusIconText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6366F1',
  },
  actionRowTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#2448D8',
  },

  /* Setting Toggle Rows */
  settingToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  settingIconSquircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTexts: {
    flex: 1,
    gap: 2,
  },
  settingTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  settingDescription: {
    fontSize: 11.5,
    fontWeight: '400',
    color: '#64748B',
    lineHeight: 16,
  },

  /* Demo & Simulation Group */
  demoGroupCard: {
    padding: 16,
    gap: 14,
  },
  demoClockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  demoClockLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.8,
  },
  demoClockValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.8,
  },
  demoSyncTag: {
    backgroundColor: 'rgba(46, 91, 255, 0.08)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  demoSyncTagText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2448D8',
  },
  demoActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  demoActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.80)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    paddingVertical: 10,
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  demoActionIcon: {
    fontSize: 13,
  },
  demoActionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  replaySplashButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(243, 232, 255, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(195, 181, 255, 0.70)',
    borderRadius: 14,
    padding: 12,
  },
  replaySplashIconSquircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  replaySplashTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#4C1D95',
  },
  replaySplashSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: '#7C3AED',
  },

  /* Danger Button */
  dangerButtonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(254, 242, 242, 0.82)',
    borderWidth: 1.5,
    borderColor: 'rgba(254, 202, 202, 0.90)',
    borderRadius: 20,
    paddingVertical: 14,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  dangerButtonPressed: {
    backgroundColor: 'rgba(254, 226, 226, 0.95)',
    transform: [{ scale: 0.98 }],
  },
  dangerIconSquircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(220, 38, 38, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
  },

  /* Footer */
  footerSection: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
  },
  footerBrand: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  footerVersion: {
    fontSize: 11,
    fontWeight: '500',
    color: '#94A3B8',
  },
  footerPrivacy: {
    fontSize: 10.5,
    fontWeight: '400',
    color: '#94A3B8',
    textAlign: 'center',
    maxWidth: 280,
    marginTop: 4,
  },

  /* Pills pressed */
  pillPressed: {
    transform: [{ scale: 0.97 }],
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

