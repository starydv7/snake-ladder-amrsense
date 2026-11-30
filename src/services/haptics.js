// Phone vibration. Uses the native Capacitor plugin in the APK, navigator.vibrate in a browser.
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { embedded, post } from './host.js';

let enabled = true;
export const setHapticsEnabled = (v) => { enabled = !!v; };

const native = Capacitor.isNativePlatform();

function run(nativeCall, pattern) {
  if (!enabled) return;
  if (embedded) { post('haptic', { pattern: Array.isArray(pattern) ? pattern : [pattern] }); return; }
  try {
    if (native) nativeCall().catch(() => {});
    else if (navigator.vibrate) navigator.vibrate(pattern);
  } catch { /* vibration unavailable */ }
}

export const haptic = {
  tap: () => run(() => Haptics.impact({ style: ImpactStyle.Light }), 12),
  step: () => run(() => Haptics.selectionChanged(), 6),
  dice: () => run(() => Haptics.impact({ style: ImpactStyle.Medium }), [20, 40, 20]),
  land: () => run(() => Haptics.impact({ style: ImpactStyle.Heavy }), 35),
  snake: () => run(() => Haptics.notification({ type: NotificationType.Error }), [60, 50, 120]),
  ladder: () => run(() => Haptics.notification({ type: NotificationType.Success }), [30, 40, 30, 40, 30]),
  correct: () => run(() => Haptics.notification({ type: NotificationType.Success }), [25, 40, 25]),
  warn: () => run(() => Haptics.notification({ type: NotificationType.Warning }), [80, 60, 80])
};
