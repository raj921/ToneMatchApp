import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, BorderRadius, Typography } from '../constants/theme';
import { getSeasonEmoji, Season } from '../algorithm/colorSeason';

interface SeasonBadgeProps {
  season: Season;
}

export default function SeasonBadge({ season }: SeasonBadgeProps) {
  return (
    <View style={styles.badge}>
      <Text style={styles.emoji}>{getSeasonEmoji(season)}</Text>
      <Text style={styles.label}>{season}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.blushBg,
    borderWidth: 1,
    borderColor: Colors.blush,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: 6,
  },
  emoji: {
    fontSize: 14,
  },
  label: {
    ...Typography.labelSm,
    color: Colors.blush,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
