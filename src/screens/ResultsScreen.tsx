import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../constants/theme';
import { SeasonPalettes } from '../constants/theme';
import SeasonBadge from '../components/SeasonBadge';
import ColorSwatch from '../components/ColorSwatch';
import { Foundation, mockOutfits, Outfit } from '../data/mockData';
import { getSeasonEmoji, getSeasonDescription } from '../algorithm/colorSeason';
import { runFoundationTryOn } from '../api/perfectCorp';
import { prepareJpegBlobForPerfectCorp } from '../utils/perfectCorpImage';

export default function ResultsScreen() {
  const { state, dispatch } = useApp();
  const { skinProfile, foundationMatches, uploadedImageUri } = state;
  const [tryOnImage, setTryOnImage] = useState<string | null>(null);
  const [tryOnFoundation, setTryOnFoundation] = useState<Foundation | null>(null);
  const [tryOnLoading, setTryOnLoading] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [tryOnError, setTryOnError] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'casual' | 'formal' | 'evening'>('all');

  const season = skinProfile.season || 'Autumn';
  const palette = SeasonPalettes[season] || SeasonPalettes.Autumn;
  const seasonEmoji = getSeasonEmoji(season);
  const seasonDesc = getSeasonDescription(season);

  const filteredOutfits = activeFilter === 'all'
    ? mockOutfits
    : mockOutfits.filter((o) => o.occasion === activeFilter);

  const handleTryOn = async (foundation: Foundation) => {
    if (tryOnLoading) return;
    setTryOnFoundation(foundation);
    setTryOnLoading(true);
    setShowCompare(false);
    setTryOnError(false);

    try {
      const base64 = state.uploadedImageBase64;
      if (!base64) throw new Error('No image to try on');

      const { blob, byteLength } = await prepareJpegBlobForPerfectCorp(
        base64,
        state.uploadedImageUri,
      );

      const result = await runFoundationTryOn(
        'image/jpeg',
        'tryon.jpg',
        byteLength,
        blob,
        foundation.hex,
      );

      if (__DEV__) {
        console.log('[TryOn] API result:', JSON.stringify(result, null, 2));
      }

      if (result.task_status === 'success') {
        const imageUrl = result.results?.url || result.results?.composite_image || result.results?.image_url;
        if (imageUrl) {
          setTryOnImage(imageUrl.startsWith('data:') ? imageUrl : imageUrl);
        } else {
          setTryOnImage(uploadedImageUri);
        }
      } else {
        setTryOnImage(uploadedImageUri);
      }
    } catch {
      // Fallback on error: show original photo
      setTryOnImage(uploadedImageUri);
    } finally {
      setTryOnLoading(false);
    }
  };

  const handleSaveLook = (outfit: Outfit) => {
    const alreadySaved = state.savedLooks.some((look) => look.name === outfit.name);
    if (alreadySaved) return;

    dispatch({
      type: 'ADD_SAVED_LOOK',
      look: {
        id: `${outfit.id}-${Date.now()}`,
        imageUri: outfit.color,
        date: new Date().toLocaleDateString(),
        name: outfit.name,
      },
    });
  };

  const handleNewScan = () => {
    dispatch({ type: 'RESET' });
  };

  if (!skinProfile.season) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerBtn} />
          <Text style={styles.logo}>TONEMATCH</Text>
          <View style={styles.headerBtn} />
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="color-palette-outline" size={64} color={Colors.textMuted} />
          <Text style={styles.emptyStateTitle}>No Results Yet</Text>
          <Text style={styles.emptyStateText}>
            Scan your skin to discover your color season, perfect foundation matches, and personalized wardrobe recommendations.
          </Text>
          <TouchableOpacity
            style={styles.emptyStateBtn}
            onPress={() => dispatch({ type: 'SET_SCREEN', screen: 'home' })}
            activeOpacity={0.7}
          >
            <Text style={styles.emptyStateBtnText}>Start a Scan</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleNewScan} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.gold} />
        </TouchableOpacity>
        <Text style={styles.logo}>TONEMATCH</Text>
        <View style={styles.headerBtn} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={styles.titleArea}>
          <Text style={styles.pageTitle}>Your Results</Text>
          <Text style={styles.pageSubtitle}>
            We've analyzed your skin and curated your perfect matches.
          </Text>
        </View>

        {/* CARD 1: Skin Profile */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Skin Profile</Text>
          <View style={styles.profileRow}>
            {/* Photo */}
            <View style={styles.profilePhoto}>
              {uploadedImageUri ? (
                <Image source={{ uri: uploadedImageUri }} style={styles.profileImage} resizeMode="cover" />
              ) : (
                <Ionicons name="person" size={40} color={Colors.textMuted} />
              )}
              <View style={styles.profilePhotoBorder} />
            </View>

            <View style={styles.profileInfo}>
              <SeasonBadge season={season} />
              <Text style={styles.profileDetail}>
                {skinProfile.undertone
                  ? `${skinProfile.undertone.toUpperCase()} Undertone`
                  : ''}
                {' \u00B7 '}
                {skinProfile.skinType || 'Combination'}
              </Text>
              {/* Skin tone swatch */}
              {skinProfile.skinTone && (
                <View style={styles.toneSwatchRow}>
                  <View
                    style={[
                      styles.toneSwatch,
                      { backgroundColor: skinProfile.skinTone },
                    ]}
                  />
                  <Text style={styles.toneLabel}>Skin Tone</Text>
                </View>
              )}
            </View>
          </View>

          {/* Concerns */}
          {skinProfile.concerns.length > 0 && (
            <View style={styles.concernsRow}>
              {skinProfile.concerns.map((c, i) => (
                <View key={i} style={styles.concernChip}>
                  <Text style={styles.concernText}>{c}</Text>
                </View>
              ))}
            </View>
          )}

          <Text style={styles.seasonDesc}>
            {seasonEmoji} {seasonDesc}
          </Text>
        </View>

        {/* CARD 2: Foundation Matches */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Perfect Foundation</Text>
          {foundationMatches.length > 0 ? (
            <View style={styles.foundationList}>
              {foundationMatches.map((f, i) => (
                <View key={i} style={styles.foundationItem}>
                  <View style={[styles.foundationSwatch, { backgroundColor: f.hex }]} />
                  <View style={styles.foundationInfo}>
                    <Text style={styles.foundationBrand}>{f.brand}</Text>
                    <Text style={styles.foundationShade}>{f.shade}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.tryOnBtn}
                    onPress={() => handleTryOn(f)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="camera-reverse" size={16} color={Colors.textDark} />
                    <Text style={styles.tryOnText}>Try On</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No foundation matches found.</Text>
          )}

          {/* Try-on overlay */}
          {(tryOnFoundation || tryOnLoading) && (
            <View style={styles.tryOnOverlay}>
              {tryOnLoading ? (
                <View style={styles.tryOnPreview}>
                  <Ionicons name="hourglass-outline" size={48} color={Colors.gold} />
                  <Text style={styles.tryOnPreviewTitle}>Applying...</Text>
                  <Text style={styles.tryOnPreviewText}>
                    {tryOnFoundation?.brand} {tryOnFoundation?.shade}
                  </Text>
                </View>
              ) : tryOnImage ? (
                <View>
                  <Image
                    source={{ uri: showCompare ? (uploadedImageUri as string) : tryOnImage }}
                    style={styles.tryOnImage}
                    resizeMode="cover"
                    onError={() => {
                      console.warn('[TryOn] Image failed to load, showing fallback');
                      setTryOnError(true);
                    }}
                  />
                  <TouchableOpacity
                    style={styles.tryOnToggle}
                    onPress={() => setShowCompare(!showCompare)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.tryOnToggleText}>
                      {showCompare ? 'ORIGINAL' : 'RESULT'}
                    </Text>
                    <Text style={styles.tryOnToggleHint}>tap to compare</Text>
                  </TouchableOpacity>
                  {!showCompare && !tryOnError && (
                    <View style={styles.tryOnLabel}>
                      <Text style={styles.tryOnLabelText}>
                        {tryOnFoundation?.brand} {tryOnFoundation?.shade} applied
                      </Text>
                    </View>
                  )}
                  {tryOnError && (
                    <View style={styles.tryOnErrorBanner}>
                      <Ionicons name="warning" size={14} color="#FF6B6B" />
                      <Text style={styles.tryOnErrorText}>Showing original — result failed to load</Text>
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.tryOnPreview}>
                  <View
                    style={[
                      styles.tryOnPreviewSwatch,
                      { backgroundColor: tryOnFoundation?.hex },
                    ]}
                  />
                  <Text style={styles.tryOnPreviewTitle}>Shade Preview</Text>
                  <Text style={styles.tryOnPreviewText}>
                    {tryOnFoundation?.brand} {tryOnFoundation?.shade}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                style={styles.tryOnDismiss}
                onPress={() => { setTryOnFoundation(null); setTryOnImage(null); setTryOnError(false); }}
              >
                <Ionicons name="close-circle" size={28} color={Colors.gold} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* CARD 3: Color Palette */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle}>Your {season} Palette</Text>
          </View>
          <View style={styles.paletteRow}>
            {palette.map((color, i) => (
              <ColorSwatch key={i} color={color} size={52} />
            ))}
          </View>
          <Text style={styles.paletteDesc}>
            Wear these colors to look your absolute best.
          </Text>
        </View>

        {/* CARD 4: Outfit Recommendations */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Shop Your Palette</Text>

          {/* Filter chips */}
          <View style={styles.filterRow}>
            {(['all', 'casual', 'formal', 'evening'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
                onPress={() => setActiveFilter(f)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === f && styles.filterTextActive,
                  ]}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Product grid */}
          <View style={styles.outfitGrid}>
            {filteredOutfits.map((outfit) => {
              const saved = state.savedLooks.some((look) => look.name === outfit.name);
              return (
                <View key={outfit.id} style={styles.outfitCard}>
                  <View style={[styles.outfitColor, { backgroundColor: outfit.color }]}>
                    <Ionicons name="shirt" size={32} color="rgba(255,255,255,0.5)" />
                  </View>
                  <View style={styles.outfitInfo}>
                    <Text style={styles.outfitName} numberOfLines={2}>
                      {outfit.name}
                    </Text>
                    <Text style={styles.outfitPrice}>{outfit.price}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.outfitTryBtn, saved && styles.outfitSavedBtn]}
                    onPress={() => handleSaveLook(outfit)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={saved ? 'checkmark-circle' : 'heart-outline'}
                      size={16}
                      color={Colors.gold}
                    />
                    <Text style={styles.outfitTryText}>{saved ? 'Saved' : 'Save'}</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>

        {/* Bottom spacing */}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.margin,
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: Spacing.md,
    backgroundColor: 'rgba(13,13,13,0.8)',
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.white05,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  titleArea: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  pageTitle: {
    ...Typography.headline,
    color: Colors.textLight,
    marginBottom: 4,
  },
  pageSubtitle: {
    ...Typography.body,
    color: Colors.textMuted,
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
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  profilePhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profilePhotoBorder: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Colors.gold,
  },
  profileInfo: {
    flex: 1,
    gap: 6,
  },
  profileDetail: {
    ...Typography.bodySm,
    color: Colors.textDark,
  },
  toneSwatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toneSwatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  toneLabel: {
    ...Typography.labelSm,
    color: Colors.textMuted,
  },
  concernsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: Spacing.md,
  },
  concernChip: {
    backgroundColor: Colors.blushBg,
    borderWidth: 1,
    borderColor: Colors.blush,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  concernText: {
    ...Typography.caption,
    color: '#8B6914',
  },
  seasonDesc: {
    ...Typography.bodySm,
    color: Colors.textDark,
    marginTop: Spacing.md,
    fontStyle: 'italic',
  },
  foundationList: {
    gap: Spacing.sm,
  },
  foundationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  foundationSwatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  foundationInfo: {
    flex: 1,
  },
  foundationBrand: {
    ...Typography.label,
    color: Colors.textDark,
    fontSize: 13,
  },
  foundationShade: {
    ...Typography.bodySm,
    color: 'rgba(13,13,13,0.6)',
  },
  tryOnBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gold,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  tryOnText: {
    ...Typography.labelSm,
    color: Colors.textDark,
  },
  tryOnOverlay: {
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  tryOnImage: {
    width: '100%',
    height: 350,
  },
  tryOnPreview: {
    height: 180,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  tryOnPreviewSwatch: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: Colors.gold,
  },
  tryOnPreviewTitle: {
    ...Typography.label,
    color: Colors.gold,
  },
  tryOnPreviewText: {
    ...Typography.bodySm,
    color: Colors.textLight,
  },
  tryOnToggle: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: BorderRadius.md,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    zIndex: 5,
  },
  tryOnToggleText: {
    ...Typography.labelSm,
    color: Colors.gold,
    letterSpacing: 1,
  },
  tryOnToggleHint: {
    ...Typography.caption,
    color: 'rgba(229,226,225,0.5)',
  },
  tryOnErrorBanner: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(255,107,107,0.15)',
    borderRadius: BorderRadius.sm,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 5,
  },
  tryOnErrorText: {
    ...Typography.caption,
    color: '#FF6B6B',
    flex: 1,
  },
  tryOnDismiss: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
  },
  tryOnLabel: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: BorderRadius.sm,
    paddingVertical: 4,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
  },
  tryOnLabelText: {
    ...Typography.labelSm,
    color: Colors.gold,
    textAlign: 'center',
  },
  emptyText: {
    ...Typography.bodySm,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  paletteRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.md,
  },
  paletteDesc: {
    ...Typography.bodySm,
    color: Colors.textDark,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.white10,
  },
  filterChipActive: {
    backgroundColor: Colors.blushBg,
    borderColor: Colors.blush,
  },
  filterText: {
    ...Typography.labelSm,
    color: Colors.textLight,
  },
  filterTextActive: {
    color: Colors.blush,
  },
  outfitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.gutter,
  },
  outfitCard: {
    width: '47%',
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  outfitColor: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outfitInfo: {
    padding: 10,
    backgroundColor: Colors.surface,
  },
  outfitName: {
    ...Typography.labelSm,
    color: Colors.textLight,
    marginBottom: 2,
  },
  outfitPrice: {
    ...Typography.bodySm,
    color: Colors.gold,
  },
  outfitTryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderTopWidth: 0.5,
    borderTopColor: Colors.white05,
  },
  outfitTryText: {
    ...Typography.caption,
    color: Colors.gold,
    letterSpacing: 1,
  },
  outfitSavedBtn: {
    backgroundColor: 'rgba(201,168,76,0.08)',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.margin,
    gap: Spacing.md,
    paddingBottom: 100,
  },
  emptyStateTitle: {
    ...Typography.headline,
    color: Colors.textLight,
    marginTop: Spacing.sm,
  },
  emptyStateText: {
    ...Typography.body,
    color: Colors.textMuted,
    textAlign: 'center',
    maxWidth: 300,
  },
  emptyStateBtn: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.md,
  },
  emptyStateBtnText: {
    ...Typography.label,
    color: Colors.textDark,
  },
});
