import { motion } from 'framer-motion';
import { useAppState } from '../context/AppStateContext';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const { config, toggleConfig, notify } = useAppState();

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex items-center justify-between px-4 pb-3 safe-top relative z-10 border-b border-hud-border bg-hud-bg/90 backdrop-blur-md"
    >
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-hud-red/0 via-hud-red/50 to-hud-red/0" />

      <div className="flex items-center gap-3">
        {/* Cyberpunk Logo */}
        <div className="w-10 h-10 relative flex items-center justify-center">
          <svg
            viewBox="0 0 50 50"
            className="w-full h-full absolute inset-0 animate-[spin-slow_10s_linear_infinite]"
          >
            <circle
              cx="25"
              cy="25"
              r="23"
              fill="none"
              stroke="#ff003c"
              strokeWidth="1"
              strokeDasharray="4 8"
              opacity="0.5"
            />
          </svg>
          <svg viewBox="0 0 50 50" className="w-8 h-8 absolute">
            <polygon
              points="25,2 45,15 45,35 25,48 5,35 5,15"
              fill="rgba(255,0,60,0.1)"
              stroke="#ff003c"
              strokeWidth="2"
            />
            <text
              x="25"
              y="32"
              textAnchor="middle"
              fill="#fff"
              fontSize="20"
              fontWeight="bold"
              fontFamily="Rajdhani"
              className="drop-shadow-[0_0_5px_#ff003c]"
            >
              P
            </text>
          </svg>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <motion.h1
              key={title}
              initial={{ x: -5, opacity: 0, filter: 'blur(4px)' }}
              animate={{ x: 0, opacity: 1, filter: 'blur(0px)' }}
              className="text-hud-text text-[18px] font-bold tracking-[0.15em] font-display"
            >
              {title}
            </motion.h1>
            <span className="text-[9px] font-mono text-hud-cyan border border-hud-cyan/30 px-1 bg-hud-cyan/10">
              SYS.ON
            </span>
          </div>
          <p className="text-hud-red text-[10px] font-mono tracking-[0.3em]">PASIYA//SENSI</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            toggleConfig('tilt3D');
            notify(
              config.tilt3D ? '3D TILT OFF' : '3D HUD TILT ON',
              config.tilt3D ? 'CLASSIC FLAT HUD MODE' : 'INTERACTIVE 3D TILT + DEPTH ACTIVE',
              'red'
            );
          }}
          title="Toggle 3D HUD Tilt"
          className="w-9 h-9 border border-hud-border bg-hud-surface flex items-center justify-center cyber-btn group clip-chamfer cursor-pointer"
        >
          <svg
            className={`w-4 h-4 transition-colors ${
              config.tilt3D ? 'text-hud-text-dim group-hover:text-hud-red' : 'text-hud-cyan'
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="square"
              strokeLinejoin="miter"
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}
