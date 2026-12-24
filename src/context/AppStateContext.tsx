import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  detectDeviceProfile,
  initNativeChrome,
  triggerHaptic,
  type NativeDeviceProfile,
} from '../utils/nativeBridge';

export type QuickModeId = '120fps' | 'cool' | 'battery' | 'lowend';
export type AimHeightName = 'HEAD' | 'NECK' | 'CHEST' | 'WAIST' | 'LEGS';
export type SensiPresetId = '1-TAP' | 'SMG' | 'BAL' | '60 FPS' | '✦ AI';

export interface ShieldsState {
  fpsLock: boolean;
  coolShield: boolean;
  batteryMax: boolean;
  lowEndOpt: boolean;
}

export interface TargetZonesState {
  headshotLock: boolean;
  chestZone: boolean;
  handsGrip: boolean;
}

export interface DragEngineState {
  autoDrag: boolean;
  aimAssist: boolean;
  fastTouch: boolean;
  instantLock: boolean;
}

export interface SensiSliders {
  general: number;
  redDot: number;
  twoX: number;
  fourX: number;
}

export interface UserConfig {
  haptics: boolean;
  tilt3D: boolean;
  scanlines: boolean;
  autoOptimize: boolean;
  gyroTilt: boolean;
  phoneFramePreview: boolean;
}

export interface ToastNotice {
  id: number;
  title: string;
  subtitle: string;
  accent: 'red' | 'cyan' | 'neon' | 'gold';
}

interface PersistedData {
  activeMode: QuickModeId;
  shields: ShieldsState;
  sensiTab: SensiPresetId;
  sliders: SensiSliders;
  aimHeight: AimHeightName;
  targetZones: TargetZonesState;
  dragEngine: DragEngineState;
  gamerTag: string;
  playerId: string;
  config: UserConfig;
  sessions: number;
}

const STORAGE_KEY = 'pasiya_sensi_3d_state_v4';

const SENSI_PRESETS: Record<SensiPresetId, SensiSliders> = {
  '1-TAP': { general: 196, redDot: 188, twoX: 172, fourX: 158 },
  SMG: { general: 182, redDot: 178, twoX: 165, fourX: 145 },
  BAL: { general: 155, redDot: 148, twoX: 138, fourX: 124 },
  '60 FPS': { general: 168, redDot: 160, twoX: 148, fourX: 132 },
  '✦ AI': { general: 192, redDot: 185, twoX: 176, fourX: 162 },
};

const DEFAULT_PERSISTED: PersistedData = {
  activeMode: 'cool',
  shields: {
    fpsLock: true,
    coolShield: true,
    batteryMax: false,
    lowEndOpt: false,
  },
  sensiTab: '✦ AI',
  sliders: SENSI_PRESETS['✦ AI'],
  aimHeight: 'HEAD',
  targetZones: {
    headshotLock: true,
    chestZone: false,
    handsGrip: false,
  },
  dragEngine: {
    autoDrag: true,
    aimAssist: false,
    fastTouch: true,
    instantLock: true,
  },
  gamerTag: 'PASIYA_SENSI',
  playerId: '0x8F92A1B',
  config: {
    haptics: true,
    tilt3D: true,
    scanlines: true,
    autoOptimize: true,
    gyroTilt: false,
    phoneFramePreview: true,
  },
  sessions: 247,
};

function loadPersisted(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      shields: { ...DEFAULT_PERSISTED.shields, ...parsed.shields },
      sliders: { ...DEFAULT_PERSISTED.sliders, ...parsed.sliders },
      targetZones: { ...DEFAULT_PERSISTED.targetZones, ...parsed.targetZones },
      dragEngine: { ...DEFAULT_PERSISTED.dragEngine, ...parsed.dragEngine },
      config: { ...DEFAULT_PERSISTED.config, ...parsed.config },
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

interface AppStateContextValue {
  device: NativeDeviceProfile;
  aiCore: number;
  fps: number;
  targetFps: number;
  temp: number;
  memory: number;
  ping: number;
  dlSpeed: number;
  ulSpeed: number;
  boosting: boolean;
  cooling: boolean;
  activeMode: QuickModeId;
  shields: ShieldsState;
  shieldsOnCount: number;
  sensiTab: SensiPresetId;
  sliders: SensiSliders;
  aimHeight: AimHeightName;
  targetZones: TargetZonesState;
  dragEngine: DragEngineState;
  gamerTag: string;
  playerId: string;
  sessions: number;
  config: UserConfig;
  gyro: { x: number; y: number };
  toast: ToastNotice | null;
  triggerBoost: () => void;
  triggerCool: () => void;
  freeMemory: () => void;
  optimizeDns: () => void;
  setActiveMode: (mode: QuickModeId) => void;
  toggleShield: (key: keyof ShieldsState) => void;
  selectSensiTab: (tab: SensiPresetId) => void;
  updateSlider: (key: keyof SensiSliders, value: number) => void;
  setAimHeight: (height: AimHeightName) => void;
  toggleTargetZone: (key: keyof TargetZonesState) => void;
  toggleDragEngine: (key: keyof DragEngineState) => void;
  updateProfile: (gamerTag: string, playerId: string) => void;
  toggleConfig: (key: keyof UserConfig) => void;
  haptic: (kind?: 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning') => void;
  notify: (title: string, subtitle: string, accent?: ToastNotice['accent']) => void;
  incrementSessions: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedData>(loadPersisted);
  const [device, setDevice] = useState<NativeDeviceProfile>({
    model: 'IPHONE 16 PRO',
    chip: 'A18 PRO BIONIC',
    ram: '8GB LPDDR5X',
    gpu: '6-CORE METAL 3',
    display: '120HZ PRO-MOTION',
    osVersion: 'iOS 18.4',
    platform: 'ios',
    batteryLevel: 76,
    isCharging: true,
  });

  const [aiCore, setAiCore] = useState(0);
  const [fps, setFps] = useState(60);
  const [temp, setTemp] = useState(41);
  const [memory, setMemory] = useState(66);
  const [ping, setPing] = useState(16);
  const [dlSpeed, setDlSpeed] = useState(48.2);
  const [ulSpeed, setUlSpeed] = useState(15.6);
  const [boosting, setBoosting] = useState(false);
  const [cooling, setCooling] = useState(false);
  const [gyro, setGyro] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const targetFps = persisted.activeMode === '120fps' ? 120 : 60;

  const shieldsOnCount = Object.values(persisted.shields).filter(Boolean).length;

  // Persist changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota issues
    }
  }, [persisted]);

  // Initialize Capacitor native plugins & Device detection
  useEffect(() => {
    void initNativeChrome();
    void detectDeviceProfile().then(setDevice);
    const t = setTimeout(() => setAiCore(76), 350);
    return () => clearTimeout(t);
  }, []);

  // Optional iOS/mobile gyroscope listener for 3D tilt parallax
  useEffect(() => {
    if (!persisted.config.gyroTilt) {
      setGyro({ x: 0, y: 0 });
      return;
    }
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const beta = e.beta ?? 45;
      const gamma = e.gamma ?? 0;
      const clampedX = Math.max(-1, Math.min(1, gamma / 35));
      const clampedY = Math.max(-1, Math.min(1, (beta - 45) / 35));
      setGyro({ x: clampedX, y: clampedY });
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [persisted.config.gyroTilt]);

  // Live telemetry loop reacting to active mode & shields
  useEffect(() => {
    const interval = setInterval(() => {
      const baseFps =
        persisted.activeMode === '120fps'
          ? 117
          : 58;
      const jitter = persisted.shields.fpsLock ? 2 : 5;
      setFps(Math.min(targetFps, baseFps + Math.floor(Math.random() * jitter)));

      const baseTemp =
        persisted.activeMode === '120fps'
          ? 41
          : persisted.shields.coolShield
            ? 35
            : 38;
      setTemp((prev) => {
        const target = cooling ? 33 : baseTemp + Math.floor(Math.random() * 3);
        return Math.round(prev + (target - prev) * 0.4);
      });

      setMemory((prev) => {
        const target = boosting ? 42 : 56 + Math.floor(Math.random() * 6);
        return Math.round(prev + (target - prev) * 0.35);
      });

      setDlSpeed(Number((42 + Math.random() * 18).toFixed(1)));
      setUlSpeed(Number((12 + Math.random() * 8).toFixed(1)));
      setPing(11 + Math.floor(Math.random() * 11));
    }, 2200);
    return () => clearInterval(interval);
  }, [persisted.activeMode, persisted.shields.fpsLock, persisted.shields.coolShield, targetFps, boosting, cooling]);

  const haptic = useCallback(
    (kind: 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' = 'light') => {
      void triggerHaptic(kind, persisted.config.haptics);
    },
    [persisted.config.haptics]
  );

  const notify = useCallback(
    (title: string, subtitle: string, accent: ToastNotice['accent'] = 'cyan') => {
      const id = Date.now();
      setToast({ id, title, subtitle, accent });
      setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 2400);
    },
    []
  );

  const triggerBoost = useCallback(() => {
    haptic('heavy');
    setBoosting(true);
    setAiCore(98);
    setMemory((m) => Math.max(36, m - 18));
    setFps(targetFps);
    notify('AI SMART BOOST', `CORE LOCKED AT ${targetFps} FPS // +1.8GB RAM FREED`, 'red');
    setTimeout(() => {
      setBoosting(false);
      haptic('success');
    }, 2200);
  }, [haptic, notify, targetFps]);

  const triggerCool = useCallback(() => {
    haptic('medium');
    setCooling(true);
    setTemp(33);
    notify('THERMAL COOL SHIELD', 'CPU CORE COOLED TO 33°C // THROTTLE OFF', 'cyan');
    setTimeout(() => setCooling(false), 2600);
  }, [haptic, notify]);

  const freeMemory = useCallback(() => {
    haptic('medium');
    setMemory(38);
    setAiCore((c) => Math.min(99, c + 6));
    notify('RAM OPTIMIZER', '2.4GB BACKGROUND CACHE PURGED', 'neon');
  }, [haptic, notify]);

  const optimizeDns = useCallback(() => {
    haptic('medium');
    setPing(9);
    notify('DNS ROUTING LOCKED', 'LOWEST GAME NODE SELECTED (9 MS)', 'cyan');
  }, [haptic, notify]);

  const setActiveMode = useCallback(
    (mode: QuickModeId) => {
      haptic('selection');
      setPersisted((p) => ({ ...p, activeMode: mode }));
      const labelMap: Record<QuickModeId, string> = {
        '120fps': '120 FPS PRO OVERDRIVE',
        cool: 'COOL & SAFE BALANCED',
        battery: 'BATTERY SAVER MATRIX',
        lowend: 'LOW-END 60 STABILITY',
      };
      notify('MODE SWITCHED', labelMap[mode], mode === '120fps' ? 'red' : mode === 'cool' ? 'cyan' : mode === 'battery' ? 'neon' : 'gold');
    },
    [haptic, notify]
  );

  const toggleShield = useCallback(
    (key: keyof ShieldsState) => {
      haptic('light');
      setPersisted((p) => {
        const nextVal = !p.shields[key];
        setAiCore((c) => Math.max(60, Math.min(99, c + (nextVal ? 4 : -4))));
        return { ...p, shields: { ...p.shields, [key]: nextVal } };
      });
    },
    [haptic]
  );

  const selectSensiTab = useCallback(
    (tab: SensiPresetId) => {
      haptic('selection');
      setPersisted((p) => ({
        ...p,
        sensiTab: tab,
        sliders: { ...SENSI_PRESETS[tab] },
      }));
      notify('PRESET LOADED', `${tab} SENSITIVITY CURVE APPLIED`, 'red');
    },
    [haptic, notify]
  );

  const updateSlider = useCallback((key: keyof SensiSliders, value: number) => {
    setPersisted((p) => ({
      ...p,
      sliders: { ...p.sliders, [key]: value },
    }));
  }, []);

  const setAimHeight = useCallback(
    (height: AimHeightName) => {
      haptic('selection');
      setPersisted((p) => ({
        ...p,
        aimHeight: height,
        targetZones: {
          headshotLock: height === 'HEAD' || height === 'NECK',
          chestZone: height === 'CHEST',
          handsGrip: height === 'WAIST' || height === 'LEGS',
        },
      }));
    },
    [haptic]
  );

  const toggleTargetZone = useCallback(
    (key: keyof TargetZonesState) => {
      haptic('light');
      setPersisted((p) => {
        const nextVal = !p.targetZones[key];
        const nextZones = { ...p.targetZones, [key]: nextVal };
        let nextHeight = p.aimHeight;
        if (nextVal) {
          if (key === 'headshotLock') nextHeight = 'HEAD';
          else if (key === 'chestZone') nextHeight = 'CHEST';
          else if (key === 'handsGrip') nextHeight = 'WAIST';
        }
        return { ...p, targetZones: nextZones, aimHeight: nextHeight };
      });
    },
    [haptic]
  );

  const toggleDragEngine = useCallback(
    (key: keyof DragEngineState) => {
      haptic('light');
      setPersisted((p) => ({
        ...p,
        dragEngine: { ...p.dragEngine, [key]: !p.dragEngine[key] },
      }));
    },
    [haptic]
  );

  const updateProfile = useCallback(
    (gamerTag: string, playerId: string) => {
      haptic('success');
      setPersisted((p) => ({
        ...p,
        gamerTag: gamerTag.trim().toUpperCase() || p.gamerTag,
        playerId: playerId.trim().toUpperCase() || p.playerId,
      }));
      notify('PROFILE UPDATED', 'LOCAL OPERATOR CREDENTIALS SAVED', 'neon');
    },
    [haptic, notify]
  );

  const toggleConfig = useCallback(
    (key: keyof UserConfig) => {
      haptic('light');
      setPersisted((p) => ({
        ...p,
        config: { ...p.config, [key]: !p.config[key] },
      }));
    },
    [haptic]
  );

  const incrementSessions = useCallback(() => {
    setPersisted((p) => ({ ...p, sessions: p.sessions + 1 }));
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        device,
        aiCore,
        fps,
        targetFps,
        temp,
        memory,
        ping,
        dlSpeed,
        ulSpeed,
        boosting,
        cooling,
        activeMode: persisted.activeMode,
        shields: persisted.shields,
        shieldsOnCount,
        sensiTab: persisted.sensiTab,
        sliders: persisted.sliders,
        aimHeight: persisted.aimHeight,
        targetZones: persisted.targetZones,
        dragEngine: persisted.dragEngine,
        gamerTag: persisted.gamerTag,
        playerId: persisted.playerId,
        sessions: persisted.sessions,
        config: persisted.config,
        gyro,
        toast,
        triggerBoost,
        triggerCool,
        freeMemory,
        optimizeDns,
        setActiveMode,
        toggleShield,
        selectSensiTab,
        updateSlider,
        setAimHeight,
        toggleTargetZone,
        toggleDragEngine,
        updateProfile,
        toggleConfig,
        haptic,
        notify,
        incrementSessions,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
