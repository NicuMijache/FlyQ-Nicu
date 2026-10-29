import type { PressableStateCallbackType, StyleProp, ViewStyle } from 'react-native';

// Același feedback la apăsare pentru toate elementele interactive: o ușoară estompare.
export const PRESSED_OPACITY = 0.85;

export function pressFeedback(base?: StyleProp<ViewStyle>) {
  return ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [base, pressed ? { opacity: PRESSED_OPACITY } : null];
}
