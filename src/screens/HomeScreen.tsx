import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Platform,
  Alert,
  Modal,
  Pressable,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../constants/theme';

function encodeImageToBase64(uri: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = () => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(xhr.response);
    };
    xhr.onerror = reject;
    xhr.open('GET', uri);
    xhr.responseType = 'blob';
    xhr.send();
  });
}

export default function HomeScreen() {
  const { state, dispatch } = useApp();
  const [webScanOptionsOpen, setWebScanOptionsOpen] = useState(false);

  const handlePickImage = async (useCamera: boolean) => {
    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      const msg = 'Please grant permission to continue.';
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Permission needed', msg);
      }
      return;
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: Platform.OS !== 'web',
          aspect: [3, 4],
          quality: Platform.OS === 'web' ? 1 : 0.8,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: Platform.OS !== 'web',
          aspect: [3, 4],
          quality: Platform.OS === 'web' ? 1 : 0.8,
        });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      dispatch({ type: 'SET_LOADING', loading: true });

      try {
        const base64 = await encodeImageToBase64(uri);
        dispatch({ type: 'SET_IMAGE', uri, base64 });
        dispatch({ type: 'SET_LOADING', loading: false });

        if (state.isDemo) {
          runDemoMode();
        } else {
          dispatch({ type: 'SET_SCREEN', screen: 'scanning' });
        }
      } catch {
        dispatch({ type: 'SET_LOADING', loading: false });
        if (Platform.OS === 'web') {
          window.alert('Failed to process image.');
        } else {
          Alert.alert('Error', 'Failed to process image.');
        }
      }
    }
  };

  const runDemoMode = () => {
    dispatch({ type: 'SET_SCREEN', screen: 'scanning' });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn}>
          <Ionicons name="menu" size={24} color={Colors.textMuted} />
        </TouchableOpacity>
        <Text style={styles.logo}>TONEMATCH</Text>
        <View style={styles.headerRight}>
          <View style={styles.demoToggle}>
            <Text style={styles.demoLabel}>DEMO</Text>
            <Switch
              value={state.isDemo}
              onValueChange={(v) => dispatch({ type: 'SET_DEMO', isDemo: v })}
              trackColor={{ false: Colors.surface, true: Colors.gold }}
              thumbColor={state.isDemo ? Colors.gold : Colors.textMuted}
              ios_backgroundColor={Colors.surface}
            />
          </View>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Ambient glow */}
        <View style={styles.glow} />

        <Text style={styles.title}>Discover Your{' '}
          <Text style={styles.titleAccent}>True Colors</Text>
        </Text>
        <Text style={styles.subtitle}>
          Analyze your unique skin tone to unlock personalized beauty and wardrobe recommendations.
        </Text>

        {/* Scan Button */}
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => {
            if (state.isDemo) {
              runDemoMode();
              return;
            }
            if (Platform.OS === 'web') {
              setWebScanOptionsOpen(true);
            } else {
              Alert.alert(
                'Scan Your Skin',
                'Choose a method to capture your photo.',
                [
                  { text: 'Camera', onPress: () => handlePickImage(true) },
                  { text: 'Photo Library', onPress: () => handlePickImage(false) },
                  { text: 'Cancel', style: 'cancel' },
                ],
              );
            }
          }}
          activeOpacity={0.85}
        >
          <View style={styles.scanButtonInner}>
            <Ionicons name="scan" size={48} color={Colors.gold} />
            <Text style={styles.scanButtonText}>SCAN MY SKIN</Text>
          </View>
        </TouchableOpacity>

        <Text style={styles.hint}>Upload a photo or use your camera</Text>

        {Platform.OS === 'web' && (
          <Modal
            visible={webScanOptionsOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setWebScanOptionsOpen(false)}
          >
            <Pressable
              style={styles.sheetBackdrop}
              onPress={() => setWebScanOptionsOpen(false)}
            >
              <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
                <Text style={styles.sheetTitle}>Scan your skin</Text>
                <Text style={styles.sheetSubtitle}>
                  Choose a method. On desktop, Camera may open your file picker instead of a live camera.
                </Text>
                <TouchableOpacity
                  style={styles.sheetBtn}
                  onPress={() => {
                    setWebScanOptionsOpen(false);
                    handlePickImage(true);
                  }}
                >
                  <Text style={styles.sheetBtnText}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.sheetBtn}
                  onPress={() => {
                    setWebScanOptionsOpen(false);
                    handlePickImage(false);
                  }}
                >
                  <Text style={styles.sheetBtnText}>Photo library</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.sheetBtn, styles.sheetBtnCancel]}
                  onPress={() => setWebScanOptionsOpen(false)}
                >
                  <Text style={[styles.sheetBtnText, styles.sheetBtnCancelText]}>Cancel</Text>
                </TouchableOpacity>
              </Pressable>
            </Pressable>
          </Modal>
        )}

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="color-palette" size={24} color={Colors.textMuted} />
            <Text style={styles.statLabel}>Current Match</Text>
            <Text style={styles.statValue}>Pending</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="sparkles" size={24} color={Colors.textMuted} />
            <Text style={styles.statLabel}>Lighting</Text>
            <Text style={[styles.statValue, { color: Colors.textLight }]}>Optimal</Text>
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  demoToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  demoLabel: {
    ...Typography.caption,
    color: Colors.gold,
    letterSpacing: 1,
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
    justifyContent: 'flex-start',
    paddingHorizontal: Spacing.margin,
    paddingTop: Spacing.xxl,
    paddingBottom: 100,
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.goldGlow,
    top: '40%',
    alignSelf: 'center',
  },
  title: {
    ...Typography.display,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  titleAccent: {
    color: Colors.gold,
    fontStyle: 'italic',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textMuted,
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: Spacing.xl,
  },
  scanButton: {
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  scanButtonInner: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.white05,
    ...Shadows.button,
  },
  scanButtonText: {
    ...Typography.label,
    color: Colors.textLight,
    marginTop: Spacing.md,
    letterSpacing: 3,
  },
  hint: {
    ...Typography.bodySm,
    color: Colors.textMuted,
    marginBottom: Spacing.xxl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.gutter,
    width: '100%',
    maxWidth: 360,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(245,240,235,0.03)',
    borderWidth: 1,
    borderColor: Colors.white05,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  statValue: {
    ...Typography.title,
    color: Colors.gold,
    fontSize: 18,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.white05,
  },
  sheetTitle: {
    ...Typography.title,
    color: Colors.textLight,
    marginBottom: Spacing.xs,
  },
  sheetSubtitle: {
    ...Typography.bodySm,
    color: Colors.textMuted,
    marginBottom: Spacing.lg,
  },
  sheetBtn: {
    backgroundColor: 'rgba(245,240,235,0.06)',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.white05,
  },
  sheetBtnCancel: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    marginTop: Spacing.xs,
  },
  sheetBtnText: {
    ...Typography.label,
    color: Colors.gold,
  },
  sheetBtnCancelText: {
    color: Colors.textMuted,
  },
});
