export const Colors = {
  bg: '#0D0D0D',
  surface: '#1C1B1B',
  surfaceLight: '#F5F0EB',
  gold: '#C9A84C',
  goldGlow: 'rgba(201,168,76,0.15)',
  goldLight: 'rgba(201,168,76,0.4)',
  textDark: '#0D0D0D',
  textLight: '#E5E2E1',
  textMuted: 'rgba(229,226,225,0.5)',
  blush: '#E8C9A0',
  blushBg: 'rgba(232,201,160,0.2)',
  error: '#FF6B6B',
  white05: 'rgba(255,255,255,0.05)',
  white10: 'rgba(255,255,255,0.1)',
  white15: 'rgba(255,255,255,0.15)',
  navBg: 'rgba(14,14,14,0.92)',
  goldBorder: 'rgba(201,168,76,0.15)',
} as const;

export const Spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  margin: 20,
  gutter: 12,
} as const;

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const Shadows = {
  card: {
    boxShadow: '0 8px 32px rgba(201,168,76,0.12)',
  },
  button: {
    boxShadow: '0 4px 20px rgba(201,168,76,0.4)',
  },
} as const;

export const Typography = {
  display: {
    fontFamily: 'NotoSerif_700Bold',
    fontSize: 32,
    lineHeight: 38,
  },
  headline: {
    fontFamily: 'NotoSerif_600SemiBold',
    fontSize: 24,
    lineHeight: 31,
  },
  title: {
    fontFamily: 'NotoSerif_400Regular',
    fontSize: 20,
    lineHeight: 28,
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 26,
  },
  bodySm: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 21,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: 0.7,
  },
  labelSm: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.36,
  },
  caption: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    lineHeight: 12,
  },
} as const;

export const SeasonPalettes: Record<string, string[]> = {
  Spring: ['#F4A460', '#FF6B6B', '#98D8C8', '#FFD700', '#E8A0BF'],
  Summer: ['#B8A9C9', '#A8D8EA', '#F7CAC9', '#92A8D1', '#C9B8A8'],
  Autumn: ['#8B4513', '#D2691E', '#556B2F', '#CD853F', '#8FBC8F'],
  Winter: ['#191970', '#8B0000', '#006400', '#4B0082', '#2F4F4F'],
};
