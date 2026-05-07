import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Typography } from '../constants/theme';
import { ScreenName, useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

interface Tab {
  key: ScreenName;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  label: string;
}

const tabs: Tab[] = [
  { key: 'home', icon: 'home-outline', activeIcon: 'home', label: 'Home' },
  { key: 'scanning', icon: 'scan-outline', activeIcon: 'scan', label: 'Scan' },
  { key: 'results', icon: 'shirt-outline', activeIcon: 'shirt', label: 'Wardrobe' },
  { key: 'profile', icon: 'person-outline', activeIcon: 'person', label: 'Profile' },
];

export default function BottomNav() {
  const { state, dispatch } = useApp();

  const isActive = (key: ScreenName) => {
    if (key === 'scanning') return state.currentScreen === 'scanning' || state.currentScreen === 'results';
    return state.currentScreen === key;
  };

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const active = isActive(tab.key);
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => {
              if (tab.key === 'scanning') {
                dispatch({ type: 'SET_SCREEN', screen: 'home' });
              } else {
                dispatch({ type: 'SET_SCREEN', screen: tab.key });
              }
            }}
            activeOpacity={0.7}
          >
            {active && <View style={styles.activeDot} />}
            <Ionicons
              name={active ? tab.activeIcon as any : tab.icon as any}
              size={24}
              color={active ? Colors.gold : Colors.textMuted}
            />
            <Text style={[styles.label, active && styles.activeLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: Colors.navBg,
    paddingBottom: 20,
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: Colors.goldBorder,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 4,
    minWidth: 64,
  },
  activeDot: {
    position: 'absolute',
    top: -6,
    width: 24,
    height: 2,
    backgroundColor: Colors.gold,
    borderRadius: 1,
  },
  label: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  activeLabel: {
    color: Colors.gold,
  },
});
