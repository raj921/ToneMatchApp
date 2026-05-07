import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../constants/theme';

interface ColorSwatchProps {
  color: string;
  size?: number;
  label?: string;
  selected?: boolean;
  onPress?: () => void;
}

export default function ColorSwatch({ color, size = 48, label, selected, onPress }: ColorSwatchProps) {
  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View
        style={[
          styles.swatch,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
          selected && styles.selected,
        ]}
      />
      {label && <Text style={styles.label}>{label}</Text>}
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 6,
  },
  swatch: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  selected: {
    borderWidth: 2,
    borderColor: Colors.gold,
  },
  label: {
    ...Typography.caption,
    color: Colors.textLight,
  },
});
