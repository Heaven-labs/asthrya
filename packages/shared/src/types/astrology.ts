export const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;

export type ZodiacSign = typeof ZODIAC_SIGNS[number];

export const ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'] as const;
export type Element = typeof ELEMENTS[number];

export interface AstroProfile {
  sunSign: ZodiacSign;
  moonSign?: ZodiacSign;
  risingSign?: ZodiacSign;
  element: Element;
  planets: PlanetPosition[];
  houses?: HousePosition[];
}

export interface PlanetPosition {
  planet: string;
  sign: ZodiacSign;
  degree: number;
  isRetrograde: boolean;
}

export interface HousePosition {
  house: number;         // 1-12
  sign: ZodiacSign;
  degree: number;
}

export interface NumerologyProfile {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  birthday: number;
  isMasterNumber: boolean;
}
