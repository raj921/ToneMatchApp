import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../constants/theme';
import SeasonBadge from '../components/SeasonBadge';
import ColorSwatch from '../components/ColorSwatch';
import { SeasonPalettes } from '../constants/theme';
import { getSeasonEmoji } from '../algorithm/colorSeason';

export default function ProfileScreen() {
  const { state, dispatch } = useApp();
  const { skinProfile, scanHistory, savedLooks } = state;

  const season = skinProfile.season || 'Autumn';
  const palette = SeasonPalettes[season] || SeasonPalettes.Autumn;

  const handleNewScan = () => {
    dispatch({ type: 'SET_SCREEN', screen: 'home' });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>TONEMATCH</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Skin Profile</Text>

          {skinProfile.season ? (
            <View style={styles.profileMain}>
              {/* Tone swatch circle */}
              {skinProfile.skinTone && (
                <View style={styles.profileCircle}>
                  <View
                    style={[
                      styles.toneCircle,
                      { backgroundColor: skinProfile.skinTone },
                    ]}
                  />
                </View>
              )}

              <SeasonBadge season={season} />

              <View style={styles.profileStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {skinProfile.undertone?.toUpperCase() || '—'}
                  </Text>
                  <Text style={styles.statLabel}>Undertone</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {skinProfile.skinType || '—'}
                  </Text>
                  <Text style={styles.statLabel}>Skin Type</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {skinProfile.concerns.length > 0
                      ? skinProfile.concerns[0]
                      : '—'}
                  </Text>
                  <Text style={styles.statLabel}>Top Concern</Text>
                </View>
              </View>

              {/* Palette reference */}
              <View style={styles.paletteRef}>
                {palette.map((c, i) => (
                  <ColorSwatch key={i} color={c} size={32} />
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.emptyProfile}>
              <Ionicons name="scan-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No skin profile yet</Text>
              <TouchableOpacity style={styles.scanBtn} onPress={handleNewScan} activeOpacity={0.7}>
                <Text style={styles.scanBtnText}>Start Your First Scan</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Scan History */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Scan History</Text>
          {scanHistory.length > 0 ? (
            <View style={styles.historyList}>
              {scanHistory.slice(0, 3).map((item, i) => (
                <View key={i} style={styles.historyItem}>
                  <View
                    style={[styles.historyDot, { backgroundColor: item.skinTone }]}
                  />
                  <View style={styles.historyInfo}>
                    <Text style={styles.historySeason}>
                      {getSeasonEmoji(item.season)} {item.season}
                    </Text>
                    <Text style={styles.historyDate}>{item.date}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No scans yet.</Text>
          )}
        </View>

        {/* Saved Looks */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Saved Looks</Text>
          {savedLooks.length > 0 ? (
            <View style={styles.looksGrid}>
              {savedLooks.map((look) => (
                <View key={look.id} style={styles.lookCard}>
                  <View
                    style={[
                      styles.lookPlaceholder,
                      look.imageUri.startsWith('#') && { backgroundColor: look.imageUri },
                    ]}
                  >
                    <Ionicons name="shirt" size={24} color={Colors.textMuted} />
                  </View>
                  <Text style={styles.lookName}>{look.name}</Text>
                  <Text style={styles.lookDate}>{look.date}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyLooks}>
              <Ionicons name="heart-outline" size={32} color={Colors.textMuted} />
              <Text style={styles.emptyText}>Save your favorite looks</Text>
              <Text style={styles.emptySubtext}>Looks you like will appear here.</Text>
            </View>
          )}
        </View>

        {/* Settings */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Settings</Text>
          {[
            { icon: 'options-outline' as const, label: 'Brand Preferences' },
            { icon: 'calendar-outline' as const, label: 'Occasion Preferences' },
            { icon: 'information-circle-outline' as const, label: 'About ToneMatch' },
          ].map((item, i) => (
            <TouchableOpacity key={i} style={styles.settingItem} activeOpacity={0.7}>
              <Ionicons name={item.icon} size={20} color={Colors.textDark} />
              <Text style={styles.settingLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: Spacing.md,
    backgroundColor: 'rgba(13,13,13,0.8)',
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.white05,
  },
  logo: {
    fontFamily: 'NotoSerif_700Bold',
    fontSize: 20,
    color: Colors.gold,
    fontStyle: 'italic',
    letterSpacing: 3,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.margin,
    paddingBottom: 100,
    gap: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    ...Shadows.card,
  },
  cardTitle: {
    fontFamily: 'NotoSerif_600SemiBold',
    fontSize: 18,
    color: Colors.textDark,
    marginBottom: Spacing.md,
  },
  profileMain: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  profileCircle: {
    marginBottom: Spacing.sm,
  },
  toneCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: Colors.gold,
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: Spacing.sm,
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    ...Typography.label,
    color: Colors.textDark,
    textTransform: 'capitalize',
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  paletteRef: {
    flexDirection: 'row',
    gap: 6,
    marginTop: Spacing.sm,
  },
  emptyProfile: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
  },
  scanBtn: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: BorderRadius.full,
  },
  scanBtnText: {
    ...Typography.label,
    color: Colors.textDark,
  },
  historyList: {
    gap: Spacing.sm,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  historyDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  historyInfo: {
    flex: 1,
  },
  historySeason: {
    ...Typography.label,
    color: Colors.textDark,
  },
  historyDate: {
    ...Typography.bodySm,
    color: Colors.textMuted,
  },
  looksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.gutter,
  },
  lookCard: {
    width: '30%',
    gap: 4,
  },
  lookPlaceholder: {
    width: '100%',
    aspectRatio: 0.75,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookName: {
    ...Typography.caption,
    color: Colors.textDark,
  },
  lookDate: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 9,
  },
  emptyLooks: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: Spacing.lg,
  },
  emptyText: {
    ...Typography.bodySm,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  emptySubtext: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  settingLabel: {
    ...Typography.body,
    color: Colors.textDark,
    flex: 1,
  },
});
