export type HapticType = 'move' | 'success' | 'error';

export function vibrate(type: HapticType): void {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  const pattern = type === 'move' ? 18 : type === 'success' ? [18, 40, 24] : [35, 30, 35];
  navigator.vibrate(pattern);
}
