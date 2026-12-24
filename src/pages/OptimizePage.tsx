import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/Card';
import Toggle from '../components/Toggle';
import LiveGraph from '../components/LiveGraph';
import { useAppState, type QuickModeId, type ShieldsState } from '../context/AppStateContext';

export default function OptimizePage() {
  const {
    shields,
    shieldsOnCount,
    activeMode,
    temp,
    toggleShield,
    setActiveMode,
    triggerBoost,
    triggerCool,
    haptic,
    notify,
  } = useAppState();

  const [liveMs, setLiveMs] = useState(16.7);
  const [optimizing, setOptimizing] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveMs(Number((15 + Math.random() * 3).toFixed(1)));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleOptimize = () => {
    if (optimizing) return;
    haptic('heavy');
    setOptimizing(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setOptimizing(false);
            triggerBoost();
            triggerCool();
            notify('SYS.OVERRIDE COMPLETE', 'ALL SYSTEMS MAXIMIZED', 'neon');
          }, 500);
          return 100;
        }
        return p + 2;
      });
    }, 40);
  };

  const shieldItems: {
    key: keyof ShieldsState;
    name: string;
    sub: string;
    icon: string;
    color: 'cyan' | 'red' | 'neon';
  }[] = [
    { key: 'fpsLock', name: '60 FPS LOCK', sub: 'ZERO DROP', icon: '◬', color: 'cyan' },
    { key: 'coolShield', name: 'COOL SHIELD', sub: 'ANTI-HEAT', icon: '❄', color: 'cyan' },
    { key: 'batteryMax', name: 'BATTERY MAX', sub: 'LONG LIFE', icon: '⚡', color: 'red' },
    { key: 'lowEndOpt', name: 'LOW-END OPT', sub: 'ANTI-LAG', icon: '⚙', color: 'neon' },
  ];

  const modes: { id: QuickModeId; label: string; desc: string; color: string }[] = [
    { id: '120fps', label: '120 FPS PRO', desc: 'MAXIMUM', color: 'text-hud-red' },
    { id: 'cool', label: 'COOL & SAFE', desc: 'BALANCED', color: 'text-hud-cyan' },
    { id: 'battery', label: 'BATTERY', desc: 'SAVER', color: 'text-hud-neon' },
    { id: 'lowend', label: 'LOW-END 60', desc: 'STABILITY', color: 'text-hud-gold' },
  ];

  const optimizations = [
    { name: 'GPU TURBO', sub: 'METAL API', value: 'ON', color: 'text-hud-neon', icon: '🎮' },
    { name: 'RAM BOOST', sub: '2GB FREED', value: 'ACTIVE', color: 'text-hud-neon', icon: '💾' },
    { name: 'THERMAL CAP', sub: 'MAX 42°C', value: `${temp}°C`, color: 'text-hud-gold', icon: '🌡️' },
    { name: 'TOUCH RATE', sub: 'IOS OPTIMIZED', value: '120Hz', color: 'text-hud-cyan', icon: '👆' },
    { name: 'NETWORK', sub: 'WIFI PRIORITY', value: 'LOW', color: 'text-hud-neon', icon: '📡' },
    { name: 'BG KILL', sub: 'APPS CLEARED', value: '12', color: 'text-hud-red', icon: '🗑️' },
  ];

  return (
    <div className="overflow-y-auto h-full pb-4 px-1" style={{ scrollbarWidth: 'none' }}>
      {/* One-Tap Optimizer */}
      <Card delay={0} glow={optimizing}>
        <div className="text-center mb-4">
          <h3 className="text-hud-text text-[15px] font-bold tracking-[0.2em] mb-1 font-display">
            SYSTEM OVERRIDE
          </h3>
          <p className="text-hud-text-dim text-[9px] font-mono tracking-widest">
            INITIATE FULL PERFORMANCE BOOST
          </p>
        </div>

        {optimizing ? (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-hud-red text-[11px] font-mono font-bold tracking-widest">
                EXECUTING...
              </span>
              <span className="text-hud-text text-[13px] font-mono font-bold">{progress}%</span>
            </div>
            {/* Cyberpunk Progress Bar */}
            <div className="w-full h-2 border border-hud-border p-[1px]">
              <motion.div className="h-full bg-hud-red" style={{ width: `${progress}%` }} />
            </div>

            <div className="mt-3 bg-hud-surface border border-hud-border p-2 font-mono text-[8px] text-hud-text-dim h-[60px] overflow-hidden">
              <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="space-y-1">
                {progress > 10 && <p className="text-hud-cyan">&gt; Purging RAM cache... OK</p>}
                {progress > 30 && <p className="text-hud-neon">&gt; Overriding GPU limits... OK</p>}
                {progress > 50 && <p className="text-hud-gold">&gt; Stabilizing thermals... OK</p>}
                {progress > 70 && (
                  <p className="text-hud-red">&gt; Network routing optimized... OK</p>
                )}
                {progress > 90 && <p className="text-hud-text">&gt; ALL SYSTEMS MAXIMIZED</p>}
              </motion.div>
            </div>
          </div>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={handleOptimize}
            className="w-full relative overflow-hidden clip-button py-4 font-bold font-display text-[15px] tracking-[0.2em] mb-4 bg-hud-red/20 border border-hud-red hover:bg-hud-red hover:text-black hover-glitch transition-all text-hud-red cursor-pointer"
          >
            <span className="relative flex items-center justify-center gap-2">
              INITIATE OVERRIDE
            </span>
          </motion.button>
        )}
      </Card>

      {/* Core Shields */}
      <Card
        title="CORE SHIELDS"
        badge={`${shieldsOnCount}/4 ON`}
        badgeColor="text-hud-cyan border-hud-cyan"
        delay={1}
      >
        <div className="grid grid-cols-2 gap-2">
          {shieldItems.map((shield) => (
            <div
              key={shield.key}
              className="bg-hud-surface border border-hud-border p-2 clip-chamfer relative"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[12px] font-mono font-bold text-hud-${shield.color}`}>
                  [{shield.icon}]
                </span>
                <Toggle
                  checked={shields[shield.key]}
                  onChange={() => toggleShield(shield.key)}
                  color={shield.color}
                />
              </div>
              <p className="text-hud-text text-[11px] font-bold font-mono tracking-wider">
                {shield.name}
              </p>
              <p className="text-hud-text-dim text-[8px] font-mono tracking-widest">
                {shield.sub}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Live Stability */}
      <Card
        title="STABILITY MATRIX"
        badge={`${liveMs} MS`}
        badgeColor="text-hud-red border-hud-red"
        delay={2}
      >
        <div className="border border-hud-border bg-hud-surface clip-chamfer p-1 relative">
          <div className="absolute top-1 left-1 text-[8px] font-mono text-hud-text-dim z-10 bg-hud-bg/50 px-1">
            SYS.LATENCY
          </div>
          <LiveGraph color="#ff003c" height={50} />
        </div>
      </Card>

      {/* Quick Modes */}
      <Card title="QUICK MODES" badge={modes.find((m) => m.id === activeMode)?.label} delay={3}>
        <div className="grid grid-cols-2 gap-2">
          {modes.map((mode) => (
            <button
              type="button"
              key={mode.id}
              onClick={() => setActiveMode(mode.id)}
              className={`clip-button py-2 px-3 text-left transition-all cursor-pointer ${
                activeMode === mode.id
                  ? 'bg-hud-red/20 border border-hud-red/50 shadow-[inset_0_0_10px_rgba(255,0,60,0.2)]'
                  : 'bg-hud-surface border border-hud-border hover:border-hud-text-dim'
              }`}
            >
              <span
                className={`font-mono text-[10px] font-bold tracking-wider block ${
                  activeMode === mode.id ? mode.color : 'text-hud-text-dim'
                }`}
              >
                {mode.label}
              </span>
              <span className="text-hud-text-dim text-[8px] font-mono">{mode.desc}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* System Optimizations */}
      <Card
        title="SYS.STATUS"
        badge="6 ACTIVE"
        badgeColor="text-hud-neon border-hud-neon"
        delay={4}
      >
        <div className="space-y-1">
          {optimizations.map((opt) => (
            <div
              key={opt.name}
              className="flex items-center justify-between p-2 bg-hud-surface border border-hud-border clip-chamfer"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs grayscale opacity-50">{opt.icon}</span>
                <div>
                  <p className="text-hud-text text-[10px] font-bold font-mono tracking-wider">
                    {opt.name}
                  </p>
                  <p className="text-hud-text-dim text-[8px] font-mono">{opt.sub}</p>
                </div>
              </div>
              <span className={`font-mono text-[10px] font-bold tracking-widest ${opt.color}`}>
                {opt.value}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
