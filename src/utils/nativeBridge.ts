import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Device } from '@capacitor/device';
import { StatusBar, Style } from '@capacitor/status-bar';

export interface NativeDeviceProfile {
  model: string;
  chip: string;
  ram: string;
  gpu: string;
  display: string;
  osVersion: string;
  platform: 'ios' | 'android' | 'web';
  batteryLevel: number;
  isCharging: boolean;
}

export const isNativePlatform = (): boolean => Capacitor.isNativePlatform();

export async function initNativeChrome(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setOverlaysWebView({ overlay: true });
  } catch {
    // Fallback gracefully on platforms that do not support StatusBar overlay
  }
}

export async function triggerHaptic(
  kind: 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' = 'light',
  enabled = true
): Promise<void> {
  if (!enabled) return;

  if (isNativePlatform()) {
    try {
      if (kind === 'selection') {
        await Haptics.selectionChanged();
      } else if (kind === 'success') {
        await Haptics.notification({ type: NotificationType.Success });
      } else if (kind === 'warning') {
        await Haptics.notification({ type: NotificationType.Warning });
      } else {
        const styleMap: Record<'light' | 'medium' | 'heavy', ImpactStyle> = {
          light: ImpactStyle.Light,
          medium: ImpactStyle.Medium,
          heavy: ImpactStyle.Heavy,
        };
        await Haptics.impact({ style: styleMap[kind] });
      }
      return;
    } catch {
      // Ignore if haptics plugin unavailable
    }
  }

  // Subtle web vibration fallback for Android mobile browsers
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    const duration = kind === 'heavy' || kind === 'success' ? 24 : kind === 'medium' ? 14 : 7;
    try {
      navigator.vibrate(duration);
    } catch {
      // Ignore browser gesture restrictions
    }
  }
}

export async function detectDeviceProfile(): Promise<NativeDeviceProfile> {
  const fallback: NativeDeviceProfile = {
    model: 'IPHONE 16 PRO',
    chip: 'A18 PRO BIONIC',
    ram: '8GB LPDDR5X',
    gpu: '6-CORE METAL 3',
    display: '120HZ PRO-MOTION',
    osVersion: 'iOS 18.4',
    platform: 'ios',
    batteryLevel: 76,
    isCharging: true,
  };

  try {
    const [info, battery] = await Promise.all([
      Device.getInfo(),
      Device.getBatteryInfo().catch(() => ({ batteryLevel: 0.76, isCharging: true })),
    ]);

    const platform = (info.platform as 'ios' | 'android' | 'web') || 'web';
    const pct = typeof battery.batteryLevel === 'number' && battery.batteryLevel > 0
      ? Math.round(battery.batteryLevel * 100)
      : fallback.batteryLevel;

    if (platform === 'ios') {
      return {
        model: (info.model || 'IPHONE 16 PRO').toUpperCase(),
        chip: 'APPLE SILICON',
        ram: '8GB UNIFIED',
        gpu: 'METAL 3 ENGINE',
        display: 'PRO-MOTION OLED',
        osVersion: `iOS ${info.osVersion || '18.4'}`,
        platform: 'ios',
        batteryLevel: pct,
        isCharging: Boolean(battery.isCharging),
      };
    }

    if (platform === 'android') {
      return {
        model: (info.model || 'ANDROID PRO').toUpperCase(),
        chip: (info.manufacturer || 'SNAPDRAGON').toUpperCase(),
        ram: '12GB LPDDR5X',
        gpu: 'VULKAN / ADRENO',
        display: '120HZ AMOLED',
        osVersion: `ANDROID ${info.osVersion || '15'}`,
        platform: 'android',
        batteryLevel: pct,
        isCharging: Boolean(battery.isCharging),
      };
    }

    return {
      ...fallback,
      batteryLevel: pct,
      isCharging: Boolean(battery.isCharging),
      platform: 'web',
    };
  } catch {
    return fallback;
  }
}

export async function requestGyroscopePermission(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const DeviceOrientationEvt = window.DeviceOrientationEvent as unknown as {
    requestPermission?: () => Promise<'granted' | 'denied'>;
  };
  if (DeviceOrientationEvt && typeof DeviceOrientationEvt.requestPermission === 'function') {
    try {
      const res = await DeviceOrientationEvt.requestPermission();
      return res === 'granted';
    } catch {
      return false;
    }
  }
  return true;
}
