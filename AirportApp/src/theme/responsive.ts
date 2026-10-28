import { useWindowDimensions } from 'react-native';
import { type } from './tokens';

// Breakpoint-urile din schițe, după lățime (pt/dp), nu după tipul de dispozitiv:
// funcționează la rotire, split-screen și pliabile.
export type SizeClass = 'compact' | 'regular' | 'medium' | 'expanded';

export function sizeClassFor(width: number): SizeClass {
  if (width < 360) return 'compact';
  if (width < 600) return 'regular';
  if (width < 840) return 'medium';
  return 'expanded';
}

const compactScale: Partial<Record<keyof typeof type, number>> = {
  display: 42,
  countdown: 28,
  title: 23,
  headline: 15,
  body: 14,
};

export type TypeScale = {
  [K in keyof typeof type]: Omit<(typeof type)[K], 'fontSize'> & { fontSize: number };
};

export function typeFor(sizeClass: SizeClass): TypeScale {
  if (sizeClass !== 'compact') return type;
  const keys = Object.keys(type) as (keyof typeof type)[];
  return Object.fromEntries(
    keys.map(key => [key, { ...type[key], fontSize: compactScale[key] ?? type[key].fontSize }]),
  ) as TypeScale;
}

export function useLayout() {
  const { width, height, fontScale } = useWindowDimensions();
  const sizeClass = sizeClassFor(width);
  return {
    width,
    height,
    fontScale,
    sizeClass,
    isLandscape: width > height,
    // Medium și Expanded folosesc două coloane; Expanded mută tab-urile într-un meniu lateral
    columns: sizeClass === 'medium' || sizeClass === 'expanded' ? 2 : 1,
    sideNav: sizeClass === 'expanded',
    type: typeFor(sizeClass),
  };
}
