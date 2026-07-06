export interface TenantColors {
  primary: string;
  primaryHover: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
}

export interface TenantConfig {
  id: string;
  displayName: string;
  tagline: string;
  logoUrl: string;
  heroImageUrl: string;
  colors: TenantColors;
}

export const defaultTenantConfig: TenantConfig = {
  id: 'default-fishmarket',
  displayName: 'Marisquería del Puerto',
  tagline: 'Frescura del mar, directo a tu mesa',
  logoUrl: '/tenants/default/logo.svg',
  heroImageUrl: '/tenants/default/hero.svg',
  colors: {
    primary: '#1e5a8a',
    primaryHover: '#164a72',
    background: '#ffffff',
    surface: '#f4f8fb',
    text: '#1a2b3c',
    textMuted: '#5a6b7c',
    border: '#d8e4ee',
  },
};
