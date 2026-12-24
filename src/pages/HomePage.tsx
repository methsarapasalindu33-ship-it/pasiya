import { motion } from 'framer-motion';
import Card from '../components/Card';
import CircularGauge from '../components/CircularGauge';
import Toggle from '../components/Toggle';
import LiveGraph from '../components/LiveGraph';
import { useAppState, type QuickModeId, type ShieldsState } from '../context/AppStateContext';

export default function HomePage() {
  const {
    device,
    aiCore,
    fps,
    targetFps,
    temp,
    memory,
    boosting,
    cooling,
    activeMode,
    shields,
    shieldsOnCount,
    triggerBoost,
    triggerCool,
    setActiveMode,
    toggleShield,
  } = useAppState();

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

  const frameMs = (1000 / Math.max(fps, 1)).toFixed(1);

  return (
    <div className="overflow-y-auto h-full pb-4 px-1" style={{ scrollbarWidth: 'none' }}>
      {/* Hero Core Device Card */}
      <Card delay={0} glow={boosting || cooling}>
        <div className="flex items-center gap-4 mb-4">
          <div className="relative w-28 h-28 flex-shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full absolute inset-0 rotate-180">
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="#1a1a24"
                strokeWidth="2"
                strokeDasharray="2 6"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke={cooling ? '#00f0ff' : '#ff003c'}
                strokeWidth="1"
                strokeDasharray="10 5"
                className={
                  boosting
                    ? 'animate-[spin-reverse_3s_linear_infinite]'
                    : 'animate-[spin-reverse_20s_linear_infinite]'
                }
                opacity="0.55"
              />
            </svg>
            <CircularGauge
              value={aiCore}
              max={100}
              label="AI CORE"
              color={cooling ? '#00f0ff' : '#ff003c'}
              size={112}
              unit="%"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-end justify-between border-b border-hud-border pb-1 mb-2">
              <span className="text-hud-text text-[18px] font-bold font-display tracking-[0.1em] truncate">
                {device.platform === 'web' ? 'IPHONE 16' : device.model}
              </span>
              <span className="text-[10px] font-mono text-hud-neon">ONLINE</span>
            </div>

            <div className="grid grid-cols-2 gap-1 mb-3">
              {[
                { l: 'CPU', v: device.platform === 'web' ? 'A18 BIONIC' : device.chip.split(' ')[0] },
                { l: 'TGT', v: `${targetFps} FPS` },
                { l: 'RAM', v: device.ram.split(' ')[0] },
                { l: 'PWR', v: activeMode === '120fps' ? 'MAX' : 'ELITE' },
              ].map((tag) => (
                <div
                  key={tag.l}
                  className="bg-hud-bg/80 border border-hud-border px-1.5 py-0.5 flex justify-between"
                >
                  <span className="text-hud-text-dim text-[8px] font-mono">{tag.l}</span>
                  <span className="text-hud-text text-[8px] font-mono font-bold truncate ml-1">
                    {tag.v}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`w-1.5 h-1.5 animate-pulse ${
                  cooling
                    ? 'bg-hud-cyan shadow-[0_0_5px_#00f0ff]'
                    : boosting
                      ? 'bg-hud-neon shadow-[0_0_5px_#00ff66]'
                      : 'bg-hud-red shadow-[0_0_5px_#ff003c]'
                }`}
              />
              <span
                className={`text-[8px] font-mono tracking-widest ${
                  cooling ? 'text-hud-cyan' : boosting ? 'text-hud-neon' : 'text-hud-red'
                }`}
              >
                {boosting ? 'SYS.BOOSTING' : cooling ? 'SYS.COOLING' : 'SYS.STANDBY'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={triggerBoost}
            className="flex-1 relative overflow-hidden clip-button py-3 border border-hud-red/30 bg-hud-red/10 hover:bg-hud-red/20 transition-colors cursor-pointer"
          >
            <div className={`absolute inset-0 bg-hud-red/20 ${boosting ? 'animate-pulse' : ''}`} />
            <span className="relative text-hud-red font-display text-[14px] font-bold tracking-[0.2em] flex items-center justify-center gap-2">
              [ {boosting ? 'BOOSTING...' : 'AI SMART BOOST'} ]
            </span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={triggerCool}
            className="w-1/3 clip-button py-3 border border-hud-cyan/30 bg-hud-surface text-hud-cyan font-display text-[14px] font-bold tracking-widest hover:bg-hud-cyan/10 transition-colors cursor-pointer"
          >
            {cooling ? 'COOLING' : 'COOL'}
          </motion.button>
        </div>
      </Card>

      {/* Vitals Grid */}
      <Card title="SYS.VITALS" badge="LIVE" badgeColor="text-hud-red border-hud-red" delay={1}>
        <div className="grid grid-cols-2 gap-2">
          {[
            { val: fps, max: 120, label: 'FPS', sub: `${targetFps} MAX`, color: '#00f0ff', unit: '' },
            {
              val: temp,
              max: 80,
              label: 'THERM',
              sub: temp > 40 ? 'HOT' : 'STABLE',
              color: temp > 40 ? '#ff003c' : '#00ff66',
              unit: '°C',
            },
            {
              val: device.batteryLevel,
              max: 100,
              label: 'BATT',
              sub: device.isCharging ? 'CHARGING' : 'ACTIVE',
              color: '#00ff66',
              unit: '%',
            },
            {
              val: memory,
              max: 100,
              label: 'MEM',
              sub: `${((100 - memory) * 0.08).toFixed(1)}GB FREE`,
              color: '#fcee0a',
              unit: '%',
            },
          ].map((v, i) => (
            <div
              key={v.label}
              className="bg-hud-surface border border-hud-border clip-chamfer flex items-center justify-center py-2 relative"
            >
              <div className="absolute top-1 left-1 text-[7px] font-mono text-hud-text-dim">{`0${i + 1}`}</div>
              <CircularGauge
                value={v.val}
                max={v.max}
                label={v.label}
                sublabel={v.sub}
                color={v.color}
                size={80}
                unit={v.unit}
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Core Shields */}
      <Card
        title="CORE SHIELDS"
        badge={`${shieldsOnCount}/4 ON`}
        badgeColor="text-hud-cyan border-hud-cyan"
        delay={2}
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
      <Card title="STABILITY MATRIX" badge={`${frameMs} MS`} delay={3}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-hud-neon text-[10px] font-mono font-bold tracking-widest">
              LIVE {fps} FPS
            </span>
          </div>
          <span className="text-hud-text-dim text-[9px] font-mono tracking-widest">
            {temp > 40 ? 'HOT' : 'COOL'} // {device.batteryLevel}% BATT
          </span>
        </div>
        <div className="border border-hud-border bg-hud-surface clip-chamfer p-1">
          <LiveGraph color="#00ff66" height={50} volatility={shields.fpsLock ? 0.2 : 0.4} />
        </div>
      </Card>

      {/* Quick Modes */}
      <Card title="QUICK MODES" badge={modes.find((m) => m.id === activeMode)?.label} delay={4}>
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
    </div>
  );
}
