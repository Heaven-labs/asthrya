// API Request types
export interface GenerateReadingRequest {
  birthDate: string;      // YYYY-MM-DD
  birthTime?: string;     // HH:MM
  birthPlace?: string;    // City, Country
  fullName: string;
  interests?: string[];
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// API Response envelope
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  meta?: {
    page?: number;
    totalPages?: number;
    total?: number;
  };
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}
