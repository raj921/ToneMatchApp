import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';
import ProgressBar from '../components/ProgressBar';
import { demoResults, mockFoundations, foundationsDB } from '../data/mockData';
import { determineSeasonFromHex, detectUndertoneFromHex, hexDistance, Season, Undertone } from '../algorithm/colorSeason';
import { runFullAnalysis, SkinAnalysisOutput, SkinAnalysisResultResponse, TaskResultResponse } from '../api/perfectCorp';
import { prepareJpegBlobForPerfectCorp, getBlobDimensions, PERFECT_CORP_MIN_IMAGE_EDGE } from '../utils/perfectCorpImage';

const STATUS_MESSAGES = [
  'Analyzing skin tone...',
  'Detecting undertone...',
  'Calculating your color season...',
  'Finding foundation matches...',
  'Generating your palette...',
];

type SkinScore = {
  ui_score: number;
  raw_score?: number;
  mask_urls?: string[];
  output_mask_name?: string;
};

function titleFromAnalysisType(type: string): string {
  return type
    .replace(/^hd_/, '')
    .replace(/_v\d+$/, '')
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function isSkinScore(value: unknown): value is SkinScore {
  return !!value
    && typeof value === 'object'
    && 'ui_score' in value
    && typeof (value as SkinScore).ui_score === 'number';
}

function normalizeSkinAnalysisOutputs(
  analysisResult: SkinAnalysisResultResponse,
): SkinAnalysisOutput[] {
  const results = analysisResult.results;
  if (!results) return [];

  if (Array.isArray(results.output)) {
    return results.output;
  }

  return Object.entries(results).flatMap(([type, value]) => {
    if (type === 'all' || type === 'skin_age' || type === 'output') {
      return [];
    }

    if (isSkinScore(value)) {
      return [{ type, ...value }];
    }

    if (!value || typeof value !== 'object') {
      return [];
    }

    return Object.entries(value).flatMap(([region, regionValue]) => {
      if (!isSkinScore(regionValue)) return [];
      return [{ type, region, ...regionValue }];
    });
  });
}

function extractSkinColor(toneResult: TaskResultResponse): string | null {
  return toneResult.results?.skin_color || toneResult.results?.color?.skin_color || null;
}

function getPrimaryConcerns(outputs: SkinAnalysisOutput[]): string[] {
  return outputs
    .filter((output) => (!output.region || output.region === 'whole') && Number.isFinite(output.ui_score))
    .sort((a, b) => a.ui_score - b.ui_score)
    .slice(0, 2)
    .map((output) => titleFromAnalysisType(output.type));
}

function inferSkinType(outputs: SkinAnalysisOutput[]): string {
  const scoreByType = new Map(
    outputs
      .filter((output) => !output.region || output.region === 'whole')
      .map((output) => [output.type, output.ui_score]),
  );
  const oiliness = scoreByType.get('hd_oiliness') ?? scoreByType.get('oiliness');
  const moisture = scoreByType.get('hd_moisture') ?? scoreByType.get('moisture');
  const isOily = typeof oiliness === 'number' && oiliness < 68;
  const isDry = typeof moisture === 'number' && moisture < 70;

  if (isOily && isDry) return 'combination';
  if (isOily) return 'oily';
  if (isDry) return 'dry';
  return 'normal';
}

export default function ScanningScreen() {
  const { state, dispatch } = useApp();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState(STATUS_MESSAGES[0]);
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    runScan();
    return () => {
      hasRun.current = false;
    };
  }, []);

  const runScan = () => {
    if (state.isDemo) {
      runDemoScan();
      return;
    }
    runRealScan();
  };

  const runDemoScan = () => {
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setProgress(step * 0.2);
      if (step < STATUS_MESSAGES.length) {
        setStatusText(STATUS_MESSAGES[step]);
      }
      if (step >= 5) {
        clearInterval(interval);
        finishScan(demoResults.undertone, demoResults.skinTone, 'combination', demoResults.concerns, demoResults.season);
      }
    }, 700);
  };

  const runRealScan = async () => {
    try {
      if (!state.uploadedImageBase64) {
        finishWithDemo();
        return;
      }

      setProgress(0.1);
      setStatusText('Preparing image...');
      const { blob, byteLength } = await prepareJpegBlobForPerfectCorp(
        state.uploadedImageBase64,
        state.uploadedImageUri,
      );

      // Reject images below the API minimum (320px for makeup-vto)
      try {
        const dims = await getBlobDimensions(blob);
        if (dims.width < PERFECT_CORP_MIN_IMAGE_EDGE || dims.height < PERFECT_CORP_MIN_IMAGE_EDGE) {
          setStatusText('Image too small. Please pick a larger photo.');
          finishWithDemo();
          return;
        }
      } catch {
        /* dimension check is best-effort; proceed regardless on native */
      }

      // Upload + analyze via YouCam AI
      setProgress(0.15);
      setStatusText('Analyzing your skin...');
      const { toneResult, analysisResult } = await runFullAnalysis(
        'image/jpeg',
        'scan.jpg',
        byteLength,
        blob,
      );

      if (toneResult.task_status !== 'success') {
        if (__DEV__) {
          console.log('[Scan] Tone result failed:', JSON.stringify(toneResult));
        }
        if (toneResult.error === 'error_face_position_too_small') {
          setStatusText('Face too small in photo. Use a closer selfie where your face fills the frame.');
        }
        finishWithDemo();
        return;
      }

      setProgress(0.5);
      setStatusText('Analyzing skin tone...');

      const skinColor = extractSkinColor(toneResult);
      if (!skinColor) {
        finishWithDemo();
        return;
      }

      const skinAnalysisOutputs = analysisResult.task_status === 'success'
        ? normalizeSkinAnalysisOutputs(analysisResult)
        : [];
      const realConcerns = getPrimaryConcerns(skinAnalysisOutputs);
      const skinType = inferSkinType(skinAnalysisOutputs);

      if (analysisResult.task_status === 'success' && analysisResult.results?.output) {
        setStatusText('Reviewing skin concerns...');
      }

      // Compute undertone + season from API hex
      setProgress(0.6);
      setStatusText('Detecting undertone...');
      const undertone = detectUndertoneFromHex(skinColor);

      setProgress(0.7);
      setStatusText('Calculating your color season...');
      const seasonResult = determineSeasonFromHex(skinColor);

      // Match foundations by hex proximity (top 5)
      setProgress(0.8);
      setStatusText('Finding foundation matches...');
      const ranked = [...foundationsDB]
        .sort((a, b) => hexDistance(a.hex, skinColor) - hexDistance(b.hex, skinColor))
        .slice(0, 5);

      finishScan(undertone, skinColor, skinType, realConcerns, seasonResult.season, ranked);
    } catch {
      setStatusText('Network error — showing demo. Try a closer photo with your face filling the frame.');
      finishWithDemo();
    }
  };

  const finishScan = (
    undertone: Undertone,
    skinTone: string,
    skinType: string,
    concerns: string[],
    season: Season,
    foundations = mockFoundations,
  ) => {
    setProgress(0.95);
    setStatusText('Generating your palette...');

    dispatch({
      type: 'SET_SKIN_PROFILE',
      profile: { undertone, skinTone, skinType, concerns, season },
    });
    dispatch({ type: 'SET_FOUNDATIONS', foundations });

    dispatch({
      type: 'ADD_SCAN_HISTORY',
      item: {
        date: new Date().toLocaleDateString(),
        season,
        skinTone,
      },
    });

    setProgress(1);
    setTimeout(() => {
      dispatch({ type: 'SET_SCREEN', screen: 'results' });
    }, 500);
  };

  const finishWithDemo = () => {
    finishScan(demoResults.undertone, demoResults.skinTone, demoResults.skinType, demoResults.concerns, demoResults.season);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>TONEMATCH</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.photoFrame}>
          {state.uploadedImageUri ? (
            <Image source={{ uri: state.uploadedImageUri }} style={styles.photo} resizeMode="cover" />
          ) : (
            <Ionicons name="person" size={64} color={Colors.textMuted} />
          )}
          <View style={styles.pulseRing} />
          <View style={[styles.pulseRing, styles.pulseRing2]} />
        </View>

        <View style={styles.statusArea}>
          <Text style={styles.statusText}>{statusText}</Text>
          <ProgressBar progress={progress} />
        </View>

        <View style={styles.tagsArea}>
          <View style={[styles.tag, progress > 0.2 && styles.tagVisible]}>
            <Ionicons name="checkmark-circle" size={14} color={Colors.blush} />
            <Text style={styles.tagText}>
              {state.skinProfile.undertone
                ? `${state.skinProfile.undertone.toUpperCase()} Undertone`
                : 'Detecting...'}
            </Text>
          </View>
          <View style={[styles.tag, progress > 0.5 && styles.tagVisible]}>
            <Ionicons name="checkmark-circle" size={14} color={Colors.blush} />
            <Text style={styles.tagText}>
              {state.skinProfile.skinType
                ? `Skin: ${state.skinProfile.skinType}`
                : 'Analyzing...'}
            </Text>
          </View>
          <View style={[styles.tag, progress > 0.7 && styles.tagVisible]}>
            <Ionicons name="checkmark-circle" size={14} color={Colors.blush} />
            <Text style={styles.tagText}>
              {state.skinProfile.season
                ? `Season: ${state.skinProfile.season}`
                : 'Calculating...'}
            </Text>
          </View>
        </View>
      </View>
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
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.margin,
    paddingBottom: 120,
    gap: Spacing.xl,
  },
  photoFrame: {
    width: 200,
    height: 250,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  pulseRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 100,
    borderWidth: 2,
    borderColor: Colors.gold,
    opacity: 0.3,
  },
  pulseRing2: {
    width: '110%',
    height: '110%',
    opacity: 0.15,
  },
  statusArea: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    gap: Spacing.md,
  },
  statusText: {
    ...Typography.body,
    color: Colors.textLight,
    textAlign: 'center',
  },
  tagsArea: {
    gap: Spacing.sm,
    alignItems: 'center',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.blushBg,
    borderWidth: 1,
    borderColor: Colors.blush,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    gap: 6,
    opacity: 0,
  },
  tagVisible: {
    opacity: 1,
  },
  tagText: {
    ...Typography.labelSm,
    color: Colors.blush,
  },
});
