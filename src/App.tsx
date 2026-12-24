import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import HomePage from './pages/HomePage';
import AimSensiPage from './pages/AimSensiPage';
import OptimizePage from './pages/OptimizePage';
import ToolsPage from './pages/ToolsPage';
import ProfilePage from './pages/ProfilePage';
import { AppStateProvider, useAppState } from './context/AppStateContext';

const tabTitles: Record<string, string> = {
  home: 'SYS.CORE',
  aimsensi: 'AIM.CALIBRATION',
  optimize: 'SYS.OVERRIDE',
  tools: 'SYS.TOOLS',
  profile: 'USR.PROFILE',
};

const pageVariants = {
  initial: { opacity: 0, scale: 0.95, rotateY: -6, filter: 'blur(8px)' },
  animate: { opacity: 1, scale: 1, rotateY: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, scale: 1.04, rotateY: 6, filter: 'blur(8px)' },
};

const toastColorMap = {
  red: 'border-hud-red text-hud-red',
  cyan: 'border-hud-cyan text-hud-cyan',
  neon: 'border-hud-neon text-hud-neon',
  gold: 'border-hud-gold text-hud-gold',
};

function AppShell() {
  const [activeTab, setActiveTab] = useState('home');
  const { config, toast } = useAppState();

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage />;
      case 'aimsensi':
        return <AimSensiPage />;
      case 'optimize':
        return <OptimizePage />;
      case 'tools':
        return <ToolsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div
      className={`h-screen flex flex-col bg-hud-bg max-w-md mx-auto relative overflow-hidden text-hud-text ${
        config.scanlines ? 'crt-enabled' : ''
      }`}
    >
      {/* Intense ambient lighting */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[150%] h-[40%] bg-hud-red/10 rounded-[100%] blur-[100px] pointer-events-none z-0 mix-blend-screen" />
      <div className="absolute bottom-[-10%] left-[-20%] w-[80%] h-[40%] bg-hud-cyan/5 rounded-[100%] blur-[80px] pointer-events-none z-0 mix-blend-screen" />

      {/* Glitch overlay */}
      <div className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-10 z-0">
        <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')]" />
      </div>

      {/* Scanline animation */}
      {config.scanlines && (
        <div className="absolute left-0 right-0 h-10 bg-gradient-to-b from-transparent via-hud-red/10 to-transparent pointer-events-none z-50 animate-[scanline_8s_linear_infinite]" />
      )}

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-40" />

      {/* Cyberpunk HUD Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            className={`absolute top-16 left-4 right-4 z-50 bg-hud-bg/95 border clip-chamfer px-3 py-2 pointer-events-none backdrop-blur-md ${toastColorMap[toast.accent]}`}
          >
            <p className="text-[10px] font-mono font-bold tracking-[0.2em]">[{toast.title}]</p>
            <p className="text-[8px] font-mono text-hud-text truncate mt-0.5">{toast.subtitle}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="relative z-30">
        <Header title={tabTitles[activeTab]} />
      </div>

      {/* Page Content with 3D AnimatePresence */}
      <div className="flex-1 overflow-hidden relative z-20 mt-2 scene-3d">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="h-full preserve-3d"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
}
