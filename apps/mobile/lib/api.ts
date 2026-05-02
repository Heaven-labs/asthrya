const API_URL = "http://localhost:3000";

export interface User {
  id: string;
  email: string;
  name: string;
  tier: "free" | "premium";
  birth_date: string;
  birth_time: string;
  birth_place: string;
  is_onboarded: boolean;
}

export interface AuthResponse {
  data: {
    token: string;
    user: User;
  };
}

export interface UserResponse {
  data: User;
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${API_URL}${path}`, { ...fetchOptions, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data as T;
}

export const authApi = {
  register: (email: string, name: string, password: string) =>
    request<AuthResponse>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, name, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
};

export const userApi = {
  getMe: (token: string) =>
    request<UserResponse>("/api/v1/users/me", { token }),

  updateBirthData: (
    token: string,
    data: { birth_date: string; birth_time?: string; birth_place: string }
  ) =>
    request<UserResponse>("/api/v1/users/me", {
      method: "PUT",
      token,
      body: JSON.stringify(data),
    }),

  getStreak: (token: string) =>
    request<{ data: { streak: number } }>("/api/v1/users/streak", { token }),
};

// ── Reading types ─────────────────────────────────────────────────────────────

export interface AstroProfile {
  sun_sign: string;
  element: string;
  modality: string;
  symbol: string;
  ruling_planet: string;
}

export interface NumProfile {
  life_path: number;
  expression: number;
  soul_urge: number;
}

export interface ReadingSection {
  key: string;
  title: string;
  interpretations: string[];
}

export interface TarotCard {
  number: number;
  name: string;
  symbol: string;
  keywords: string[];
  upright: string;
  reversed: string;
  message: string;
}

export interface Reading {
  astro_profile: AstroProfile;
  num_profile: NumProfile;
  personal_day: number;
  tarot_card: TarotCard;
  sections: ReadingSection[];
}

// ── Compatibility ─────────────────────────────────────────────────────────────

export interface CompatibilityProfile {
  name: string;
  sun_sign: string;
  element: string;
  modality: string;
  symbol: string;
  life_path: number;
}

export interface CompatibilityDimension {
  name: string;
  score: number;
  interpretation: string;
}

export interface CompatibilityResult {
  score: number;
  label: string;
  summary: string;
  dimensions: CompatibilityDimension[];
  person_a: CompatibilityProfile;
  person_b: CompatibilityProfile;
}

export interface CompatibilityResponse {
  data: CompatibilityResult;
}

export interface ReadingResponse {
  data: Reading;
}

export interface ReadingListItem {
  id: string;
  created_at: string;
  sections: ReadingSection[];
}

export interface ReadingListResponse {
  data: {
    readings: ReadingListItem[];
    limit: number;
    offset: number;
  };
}

export interface ZodiacInfo {
  sign: string;
  symbol: string;
  element: string;
  modality: string;
  ruling_planet: string;
  dates: string;
  keywords: string[];
  strengths: string[];
  challenges: string[];
  compatible_with: string[];
}

export interface ZodiacResponse {
  data: ZodiacInfo;
}

export const zodiacApi = {
  getSign: (sign: string) =>
    request<ZodiacResponse>(`/api/v1/zodiac/${sign}`),
};

export const compatibilityApi = {
  calculate: (
    token: string,
    partnerName: string,
    partnerBirthDate: string
  ) =>
    request<CompatibilityResponse>("/api/v1/readings/compatibility", {
      method: "POST",
      token,
      body: JSON.stringify({
        partner_name: partnerName,
        partner_birth_date: partnerBirthDate,
      }),
    }),
};

export const readingApi = {
  generate: (token: string) =>
    request<ReadingResponse>("/api/v1/readings/generate", {
      method: "POST",
      token,
    }),

  getDaily: (token: string) =>
    request<ReadingResponse>("/api/v1/readings/daily", { token }),

  getById: (token: string, id: string) =>
    request<ReadingResponse>(`/api/v1/readings/${id}`, { token }),

  list: (token: string, offset = 0) =>
    request<ReadingListResponse>(`/api/v1/readings?limit=10&offset=${offset}`, {
      token,
    }),
};
