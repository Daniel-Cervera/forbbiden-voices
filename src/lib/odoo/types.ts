// Tipos TypeScript para los modelos de datos de Odoo 19 Headless

export interface OdooArtist {
  id: number;
  slug: string;
  displayName: string;
  bio: string;
  genre: string[];
  primaryColor: string;
  accentColor: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  isActive: boolean;
  albums: OdooAlbum[];
  products: OdooProduct[];
  socialLinks: OdooSocialLinks;
}

export interface OdooAlbum {
  id: number;
  title: string;
  slug: string;
  releaseDate: string;
  coverUrl: string | null;
  isrc: string | null;
  tracks: OdooTrack[];
  artistId: number;
}

export interface OdooTrack {
  id: number;
  title: string;
  duration: number; // segundos
  isrc: string | null;
  audioUrl: string | null;
  trackNumber: number;
  albumId: number;
}

export interface OdooProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  imageUrls: string[];
  variants: OdooProductVariant[];
  stock: number;
  artistId: number;
}

export interface OdooProductVariant {
  id: number;
  name: string;
  stock: number;
  price: number | null; // null = usa precio del producto padre
}

export interface OdooSocialLinks {
  instagram?: string;
  spotify?: string;
  soundcloud?: string;
  youtube?: string;
  tiktok?: string;
}

// Tipos para onboarding
export interface ArtistOnboardingData {
  step1: {
    displayName: string;
    genre: string[];
    bio: string;
  };
  step2: {
    contractFile?: File;
    idDocument?: File;
  };
  step3: {
    isrc?: string;
    royaltyPercentage: number;
    platforms: string[];
  };
  step4: {
    avatar?: File;
    banner?: File;
    primaryColor: string;
    accentColor: string;
  };
}

// Respuestas de la API de Odoo
export interface OdooApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface OdooApiError {
  error: {
    code: number;
    message: string;
    data?: unknown;
  };
}
