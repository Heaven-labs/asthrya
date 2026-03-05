export interface User {
  id: string;
  email: string;
  name: string;
  birthDate: string;      // YYYY-MM-DD
  birthTime?: string;     // HH:MM (optional but recommended)
  birthPlace?: string;    // City, Country
  birthCoords?: {
    lat: number;
    lng: number;
    timezone: string;
  };
  preferences: UserPreferences;
  tier: 'free' | 'premium' | 'lifetime';
  createdAt: string;
}

export interface UserPreferences {
  interests: ('love' | 'career' | 'health' | 'growth' | 'creativity')[];
  tone: 'casual' | 'mystical' | 'direct';
}
