import { motion } from 'framer-motion';
import { useAppState } from '../context/AppStateContext';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: 'optimize', label: 'OPT' },
  { id: 'aimsensi', label: 'AIM' },
  { id: 'home', label: 'SYS' },
  { id: 'tools', label: 'TLS' },
  { id: 'profile', label: 'PRF' },
];

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const { haptic } = useAppState();

  return (
    <div className="bg-hud-surface/90 border-t border-hud-border backdrop-blur-md px-2 pt-2 safe-bottom relative z-20">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-hud-red/0 via-hud-red/30 to-hud-red/0" />

      <div className="flex items-center justify-around relative">
        {/* HUD decorative line */}
        <div className="absolute top-1/2 left-4 right-4 h-px bg-hud-border -z-10" />

        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const isHome = tab.id === 'home';

          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => {
                haptic('selection');
                onTabChange(tab.id);
              }}
              className="relative group cursor-pointer"
            >
              <div className="flex flex-col items-center">
                <div
                  className={`relative flex items-center justify-center transition-all ${
                    isHome ? 'w-12 h-10 -mt-4 clip-chamfer' : 'w-10 h-8 clip-chamfer'
                  } ${
                    isActive
                      ? 'bg-hud-red/20 border border-hud-red'
                      : 'bg-hud-bg border border-hud-border group-hover:border-hud-text-dim'
                  }`}
                >
                  {isActive && <div className="absolute inset-0 bg-hud-red/10 animate-pulse" />}
                  <span
                    className={`font-display font-bold tracking-widest ${
                      isHome ? 'text-[14px]' : 'text-[12px]'
                    } ${
                      isActive ? 'text-hud-red drop-shadow-[0_0_5px_#ff003c]' : 'text-hud-text-dim'
                    }`}
                  >
                    {tab.label}
                  </span>

                  {/* Decorative corner ticks */}
                  {isActive && (
                    <>
                      <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-hud-red" />
                      <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-hud-red" />
                    </>
                  )}
                </div>

                {/* Active indicator dot */}
                <div className="h-1 flex items-center justify-center mt-1">
                  {isActive && (
                    <motion.div
                      layoutId="navDot"
                      className="w-1.5 h-1.5 bg-hud-red rounded-full shadow-[0_0_5px_#ff003c]"
                    />
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
