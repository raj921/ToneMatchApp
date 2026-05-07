function hexToHSL(hex: string): { h: number; s: number; l: number } {
  let r = 0, g = 0, b = 0;
  hex = hex.replace('#', '');
  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16) / 255;
    g = parseInt(hex[1] + hex[1], 16) / 255;
    b = parseInt(hex[2] + hex[2], 16) / 255;
  } else {
    r = parseInt(hex.substring(0, 2), 16) / 255;
    g = parseInt(hex.substring(2, 4), 16) / 255;
    b = parseInt(hex.substring(4, 6), 16) / 255;
  }
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter';
export type Undertone = 'warm' | 'cool' | 'neutral';

export interface SeasonResult {
  season: Season;
  undertone: Undertone;
  confidence: number;
}

export function determineColorSeason(
  undertone: Undertone,
  skinToneHex: string,
): SeasonResult {
  const { l: lightness } = hexToHSL(skinToneHex);

  if (undertone === 'warm') {
    if (lightness >= 45) {
      return { season: 'Spring', undertone: 'warm', confidence: 0.85 };
    } else {
      return { season: 'Autumn', undertone: 'warm', confidence: 0.85 };
    }
  }

  if (undertone === 'cool') {
    if (lightness >= 45) {
      return { season: 'Summer', undertone: 'cool', confidence: 0.85 };
    } else {
      return { season: 'Winter', undertone: 'cool', confidence: 0.85 };
    }
  }

  // Neutral — pick nearest based on lightness
  if (lightness >= 50) {
    return { season: 'Spring', undertone: 'neutral', confidence: 0.65 };
  } else {
    return { season: 'Winter', undertone: 'neutral', confidence: 0.65 };
  }
}

export function getSeasonEmoji(season: Season): string {
  switch (season) {
    case 'Spring': return '\u{1F490}';
    case 'Summer': return '\u{2600}\u{FE0F}';
    case 'Autumn': return '\u{1F342}';
    case 'Winter': return '\u{2744}\u{FE0F}';
  }
}

export function getSeasonDescription(season: Season): string {
  switch (season) {
    case 'Spring': return 'Bright, warm, and clear — wear fresh, vibrant hues.';
    case 'Summer': return 'Soft, cool, and muted — embrace gentle, dusty tones.';
    case 'Autumn': return 'Rich, warm, and earthy — go for deep, golden shades.';
    case 'Winter': return 'Bold, cool, and high-contrast — rock jewel tones.';
  }
}

/**
 * Detect undertone from a skin hex color.
 * Warm skin has more yellow (higher G relative to B).
 * Cool skin has more pink (higher B relative to G).
 */
export function detectUndertoneFromHex(hex: string): Undertone {
  const { r, g, b } = hexToRGB(hex);
  if (g > b * 1.04) return 'warm';
  if (b > g * 1.04) return 'cool';
  return 'neutral';
}

/**
 * Determine full color season from a skin tone hex alone
 * (no separate undertone input needed — computed from hex).
 */
export function determineSeasonFromHex(skinToneHex: string): SeasonResult {
  const undertone = detectUndertoneFromHex(skinToneHex);
  return determineColorSeason(undertone, skinToneHex);
}

function hexToRGB(hex: string): { r: number; g: number; b: number } {
  hex = hex.replace('#', '');
  if (hex.length === 3) {
    return {
      r: parseInt(hex[0] + hex[0], 16),
      g: parseInt(hex[1] + hex[1], 16),
      b: parseInt(hex[2] + hex[2], 16),
    };
  }
  return {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16),
  };
}

/**
 * Weighted RGB distance for skin-tone matching.
 * Human vision is most sensitive to green, then red, then blue.
 */
export function hexDistance(hex1: string, hex2: string): number {
  const c1 = hexToRGB(hex1);
  const c2 = hexToRGB(hex2);
  const dr = c1.r - c2.r;
  const dg = c1.g - c2.g;
  const db = c1.b - c2.b;
  return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db);
}
