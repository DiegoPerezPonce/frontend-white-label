import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import {
  defaultTenantConfig,
  type TenantConfig,
} from '../config/tenantConfig';

interface TenantContextValue {
  tenant: TenantConfig;
}

const TenantContext = createContext<TenantContextValue | null>(null);

function applyTenantTheme(tenant: TenantConfig): void {
  const root = document.documentElement;
  const { colors } = tenant;

  root.style.setProperty('--color-primary', colors.primary);
  root.style.setProperty('--color-primary-hover', colors.primaryHover);
  root.style.setProperty('--color-background', colors.background);
  root.style.setProperty('--color-surface', colors.surface);
  root.style.setProperty('--color-text', colors.text);
  root.style.setProperty('--color-text-muted', colors.textMuted);
  root.style.setProperty('--color-border', colors.border);
}

interface TenantProviderProps {
  children: ReactNode;
  tenant?: TenantConfig;
}

export function TenantProvider({
  children,
  tenant = defaultTenantConfig,
}: TenantProviderProps) {
  useEffect(() => {
    applyTenantTheme(tenant);
  }, [tenant]);

  const value = useMemo(() => ({ tenant }), [tenant]);

  return (
    <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
  );
}

export function useTenant(): TenantContextValue {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within TenantProvider');
  }
  return context;
}
