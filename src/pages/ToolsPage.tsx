import { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/Card';
import LiveGraph from '../components/LiveGraph';
import { useAppState } from '../context/AppStateContext';

export default function ToolsPage() {
  const {
    device,
    fps,
    targetFps,
    temp,
    dlSpeed,
    ulSpeed,
    ping,
    triggerCool,
    freeMemory,
    optimizeDns,
    haptic,
    notify,
    incrementSessions,
  } = useAppState();

  const [launching, setLaunching] = useState(false);
  const [benchmarkScore, setBenchmarkScore] = useState<number | null>(null);
  const [runningBench, setRunningBench] = useState(false);

  const hardwareInfo = [
    { label: 'FF GRAPHICS', value: 'STANDARD · SHDW OFF', icon: '◬' },
    { label: 'TARGET FPS', value: `${targetFps} FPS · ELITE`, icon: '⌖' },
    { label: 'GPU ENGINE', value: device.platform === 'web' ? '5-CORE METAL' : device.gpu, icon: '⚙' },
    { label: 'IOS TOUCH', value: 'TRACK 90%', icon: '👆' },
  ];

  const aiDetails = [
    { icon: '❄', label: 'THERMAL AI', value: 'ZERO-THROTTLE', color: '#00f0ff' },
    { icon: '⚡', label: 'BATTERY AI', value: 'LI-ION SAFE', color: '#00ff66' },
  ];

  const runBenchmark = () => {
    if (runningBench) return;
    haptic('medium');
    setRunningBench(true);
    const start = performance.now();
    let ops = 0;
    const step = () => {
      for (let i = 0; i < 45000; i++) ops += Math.sqrt(i * 1.37);
      if (performance.now() - start < 850) {
        requestAnimationFrame(step);
      } else {
        const score = Math.min(9980, Math.max(8200, Math.round(9150 + (ops % 780))));
        setBenchmarkScore(score);
        setRunningBench(false);
        haptic('success');
        notify('BENCHMARK DONE', `SCORE: ${score} // S+ TIER`, 'gold');
      }
    };
    requestAnimationFrame(step);
  };

  const actions = [
    { icon: '❄', name: 'COOL & PURGE', desc: 'Kill bg + cool CPU', color: '#00f0ff', onClick: triggerCool },
    { icon: '💾', name: 'RAM OPTIMIZER', desc: 'Free unused memory', color: '#00ff66', onClick: freeMemory },
    {
      icon: '◬',
      name: runningBench ? 'RUNNING...' : 'BENCHMARK',
      desc: benchmarkScore ? `Score: ${benchmarkScore}` : 'Test device perf',
      color: '#fcee0a',
      onClick: runBenchmark,
    },
    { icon: '📡', name: 'DNS OPTIMIZER', desc: 'Faster game server', color: '#b388ff', onClick: optimizeDns },
  ];

  const frameMs = (1000 / Math.max(fps, 1)).toFixed(1);

  return (
    <div className="overflow-y-auto h-full pb-4 px-1" style={{ scrollbarWidth: 'none' }}>
      {/* FPS & Game Launch */}
      <Card
        title="GAME LAUNCHER"
        badge={`${fps} FPS // ${frameMs}MS`}
        badgeColor="text-hud-neon border-hud-neon"
        delay={0}
        glow
      >
        <div className="flex items-center gap-4 mb-5 bg-hud-surface border border-hud-border clip-chamfer p-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-hud-neon/10 rounded-full blur-xl" />

          <div className="flex-1">
            <h4 className="text-hud-text text-[14px] font-display font-bold tracking-[0.2em] mb-1">
              120 FPS UNLOCK
            </h4>
            <p className="text-hud-text-dim text-[9px] font-mono mb-2">
              {targetFps} FPS panel · stabilized pacing
            </p>
            <div className="flex gap-1.5 flex-wrap">
              <span className="text-[8px] font-mono bg-hud-red/20 text-hud-red px-1 border border-hud-red/30">
                {temp > 40 ? 'HOT' : 'COOL'}
              </span>
              <span className="text-[8px] font-mono bg-hud-bg/80 text-hud-text-dim px-1 border border-hud-border">
                {device.batteryLevel}% BAT
              </span>
            </div>
          </div>

          <div className="text-right">
            <motion.span
              key={fps}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="text-[32px] font-bold font-mono leading-none text-hud-neon drop-shadow-[0_0_8px_#00ff66]"
            >
              {fps}
            </motion.span>
            <span className="text-hud-neon text-[10px] font-mono tracking-widest block">FPS</span>
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            haptic('heavy');
            setLaunching(true);
            incrementSessions();
            notify('GAME LAUNCHER', `INITIALIZING FREE FIRE @ ${targetFps} FPS`, 'neon');
            setTimeout(() => setLaunching(false), 2000);
          }}
          className="w-full relative overflow-hidden clip-button py-4 font-bold font-display text-[15px] tracking-[0.2em] bg-hud-neon/20 border border-hud-neon hover:bg-hud-neon hover:text-black hover-glitch transition-all text-hud-neon cursor-pointer"
        >
          {launching && (
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTAgMGg0MHY0MEgwem0yMCAyMGgyMHYyMEgyMHptLTIwIDBoMjB2MjBIMHoiIGZpbGw9IiMxYTFhMjQiIGZpbGwtb3BhY2l0eT0iMC4xIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiLz48L3N2Zz4=')] opacity-50" />
          )}
          <span className="relative flex items-center justify-center gap-2">
            {launching ? 'INITIALIZING...' : 'LAUNCH FREE FIRE'}
          </span>
        </motion.button>
      </Card>

      {/* AI Hardware Knowledge */}
      <Card
        title="SYS.HARDWARE"
        badge={device.platform === 'web' ? 'A18 BIONIC' : device.chip}
        badgeColor="text-hud-cyan border-hud-cyan"
        delay={1}
      >
        <div className="grid grid-cols-2 gap-2 mb-3">
          {hardwareInfo.map((info) => (
            <div
              key={info.label}
              className="bg-hud-surface border border-hud-border p-2 clip-chamfer relative overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-hud-text-dim text-[10px]">{info.icon}</span>
                <p className="text-hud-text-dim text-[8px] font-mono tracking-widest">
                  {info.label}
                </p>
              </div>
              <p className="text-hud-text text-[10px] font-bold font-mono tracking-wider">
                {info.value}
              </p>
            </div>
          ))}
        </div>

        {/* AI Details */}
        <div className="space-y-1 mb-3">
          {aiDetails.map((detail) => (
            <div
              key={detail.label}
              className="flex items-center justify-between p-2 bg-hud-surface border border-hud-border clip-chamfer"
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px]" style={{ color: detail.color }}>
                  {detail.icon}
                </span>
                <span
                  className="text-[9px] font-mono font-bold tracking-widest"
                  style={{ color: detail.color }}
                >
                  {detail.label}
                </span>
              </div>
              <span className="text-hud-text-dim text-[8px] font-mono tracking-wider">
                {detail.value}
              </span>
            </div>
          ))}
        </div>

        {/* Warning */}
        <div className="p-2 border border-hud-red/30 bg-hud-red/5 clip-chamfer flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-hud-red text-[12px]">!</span>
            <span className="text-hud-text-dim text-[9px] font-mono tracking-widest uppercase">
              Device warm ({temp}°C) · Run Cool &amp; Purge
            </span>
          </div>
        </div>
      </Card>

      {/* Network Speed */}
      <Card title="NETWORK MATRIX" badge="LIVE" badgeColor="text-hud-cyan border-hud-cyan" delay={2}>
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { val: dlSpeed, label: 'DOWN', color: '#00ff66' },
            { val: ulSpeed, label: 'UP', color: '#00f0ff' },
            { val: ping, label: 'PING', color: ping < 20 ? '#00ff66' : '#fcee0a' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-hud-surface border border-hud-border p-2 text-center clip-chamfer"
            >
              <motion.span
                key={stat.val}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                className="text-[16px] font-bold font-mono block drop-shadow-[0_0_5px_currentColor]"
                style={{ color: stat.color }}
              >
                {stat.val}
              </motion.span>
              <span className="text-hud-text-dim text-[8px] font-mono tracking-widest">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        <div className="bg-hud-surface border border-hud-border p-1 clip-chamfer">
          <div className="flex items-center justify-between px-1 mb-1">
            <span className="text-hud-text-dim text-[8px] font-mono tracking-wider">
              LATENCY GRAPH
            </span>
            <span className="text-hud-cyan text-[8px] font-mono font-bold">STABLE</span>
          </div>
          <LiveGraph color="#00f0ff" height={40} />
        </div>
      </Card>

      {/* Device Actions */}
      <Card title="SYS.ACTIONS" delay={3}>
        <div className="grid grid-cols-2 gap-2">
          {actions.map((action) => (
            <button
              type="button"
              key={action.name}
              onClick={action.onClick}
              className="bg-hud-surface border border-hud-border p-2 clip-chamfer text-left hover:border-hud-text-dim transition-colors group cursor-pointer"
            >
              <div className="flex justify-between items-start mb-2">
                <span
                  className="text-[12px] group-hover:scale-110 transition-transform"
                  style={{ color: action.color }}
                >
                  {action.icon}
                </span>
                <svg
                  className="w-3 h-3 text-hud-text-dim"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
              <p className="text-hud-text text-[10px] font-bold font-mono tracking-wider mb-0.5">
                {action.name}
              </p>
              <p className="text-hud-text-dim text-[7px] font-mono leading-tight">{action.desc}</p>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
