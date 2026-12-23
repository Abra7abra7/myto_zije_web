export type Locale = 'sk' | 'en';

export interface LocalizedText {
  sk: string;
  en: string;
}

export type EventStatus = 'published' | 'archived' | 'draft';

export interface EventItem {
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  startAt: string;
  endAt?: string;
  location: LocalizedText;
  lat: number;
  lng: number;
  posterUrl: string;
  registrationEnabled: boolean;
  capacity?: number;
  status: EventStatus;
  highlights?: {
    sk: string[];
    en: string[];
  };
}

export type ListingType = 'accommodation' | 'gastro' | 'service';

export interface ListingItem {
  type: ListingType;
  slug: string;
  name: string;
  categoryTag: LocalizedText;
  shortDesc: LocalizedText;
  description: LocalizedText;
  phone?: string;
  email?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  openingHours?: LocalizedText;
  coverImageUrl: string;
  lat: number;
  lng: number;
  featured: boolean;
  status: 'published' | 'draft';
  sortOrder: number;
}

export interface NewsItem {
  slug: string;
  source: 'manual' | 'obec_sync';
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  coverImageUrl: string;
  attachmentLabel?: LocalizedText;
  attachmentUrl?: string;
  publishedAt: string;
  status: 'published' | 'draft';
}

export interface MediaItem {
  id: string;
  type: 'photo' | 'video';
  title: LocalizedText;
  eventSlug?: string;
  url: string;
  posterUrl?: string;
  alt: LocalizedText;
  sortOrder: number;
}

export type WebcamSide = 'myto' | 'south' | 'summit' | 'north';

export interface WebcamItem {
  slug: string;
  name: LocalizedText;
  elevationM: number;
  side: WebcamSide;
  streamUrl: string;
  featured: boolean;
  enabled: boolean;
  sortOrder: number;
}

export interface FaqItem {
  question: LocalizedText;
  answer: LocalizedText;
}

export interface SiteSettings {
  email: string;
  phones: string[];
  instagramUrl: string;
  facebookUrl: string;
  legalName: string;
  legalAddress: string;
  legalIco: string;
  legalRegNo: string;
}

export interface EventRegistrationRecord {
  id: string;
  eventSlug: string;
  eventTitle: string;
  firstName: string;
  lastName: string;
  email: string;
  note?: string;
  createdAt: string;
}

export interface CmsSnapshot {
  events: EventItem[];
  listings: ListingItem[];
  news: NewsItem[];
  media: MediaItem[];
  webcams: WebcamItem[];
  settings: SiteSettings;
}
