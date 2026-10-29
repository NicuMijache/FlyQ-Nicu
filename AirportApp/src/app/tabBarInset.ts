import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLayout } from '../theme/responsive';

export const TAB_BAR_HEIGHT = 66;
export const TAB_BAR_MARGIN = 12;

/** Spațiul de jos ocupat de bara de tab-uri plutitoare (0 pe tablete landscape, unde e meniu lateral). */
export function useTabBarInset(): number {
  const insets = useSafeAreaInsets();
  const { sideNav } = useLayout();
  if (sideNav) return insets.bottom;
  return TAB_BAR_HEIGHT + TAB_BAR_MARGIN + Math.max(insets.bottom, TAB_BAR_MARGIN);
}
