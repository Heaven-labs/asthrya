export interface Reading {
  id: string;
  userId: string;
  type: 'astrology' | 'numerology' | 'combined';
  astroProfile?: AstroProfile;
  numProfile?: NumerologyProfile;
  sections: ReadingSections;
  fullText: string;
  createdAt: string;
}

export interface ReadingSections {
  overview: string;
  personality: string;
  love: string;
  career: string;
  challenges: string;
  dailyInsight?: string;
}

// Import from astrology types
import type { AstroProfile } from './astrology';
import type { NumerologyProfile } from './astrology';
