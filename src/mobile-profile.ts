// Keep the device profile stable across orientation changes. A narrow desktop
// window can opt in with ?mobile=1; ?desktop=1 is useful for regression checks.
const query = new URLSearchParams(location.search);
export const MOBILE_DEVICE = query.get('mobile') === '1' || (query.get('desktop') !== '1' &&
  (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900 || innerWidth < 700));
export type MobileQuality = 'balanced' | 'low';
export const MOBILE_QUALITY = {
  balanced: {dpr: 1.2, movingDpr: .85, pixels: 850000},
  low: {dpr: .85, movingDpr: .65, pixels: 450000},
} as const;
