export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Url {
  id: string;
  shortCode: string;
  originalUrl: string;
  title?: string;
  clicks: number;
  maxClicks?: number;
  expiresAt?: string;
  isActive: boolean;
  isCustomCode: boolean;
  qrCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UrlAnalytics {
  totalClicks: number;
  uniqueClicks: number;
  botClicks: number;
  mobileClicks: number;
  desktopClicks: number;
  clicksByDate: { date: string; clicks: number }[];
  clicksByCountry: { country: string; clicks: number }[];
  clicksByBrowser: { browser: string; clicks: number }[];
  clicksByDevice: { device: string; clicks: number }[];
  recentClicks: RecentClick[];
}

export interface RecentClick {
  id: string;
  country?: string;
  browser?: string;
  device?: string;
  createdAt: string;
}

export interface CreateUrlDto {
  originalUrl: string;
  customCode?: string;
  title?: string;
  password?: string;
  maxClicks?: number;
  expiresAt?: string;
  generateQrCode?: boolean;
}
