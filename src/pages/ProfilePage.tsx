import { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/Card';
import Toggle from '../components/Toggle';
import { useAppState, type UserConfig } from '../context/AppStateContext';
import { requestGyroscopePermission } from '../utils/nativeBridge';

export default function ProfilePage() {
  const {
    device,
    gamerTag,
    playerId,
    sessions,
    config,
    updateProfile,
    toggleConfig,
    notify,
  } = useAppState();

  const [editing, setEditing] = useState(false);
  const [draftTag, setDraftTag] = useState(gamerTag);
  const [draftId, setDraftId] = useState(playerId);

  const stats = [
    { label: 'SESSIONS', value: String(sessions), color: '#00ff66', icon: '🎮' },
    { label: 'BOOST HRS', value: '186', color: '#00f0ff', icon: '⚡' },
    { label: 'FPS GAIN', value: '+42%', color: '#fcee0a', icon: '📈' },
  ];

  const deviceInfo = [
    { label: 'DEVICE', value: device.platform === 'web' ? 'IPHONE 16' : device.model },
    { label: 'CHIP', value: device.platform === 'web' ? 'A18 BIONIC' : device.chip },
    { label: 'RAM', value: device.ram },
    { label: 'GPU', value: device.platform === 'web' ? '5-CORE METAL' : device.gpu },
    { label: 'DISP', value: device.platform === 'web' ? '60HZ OLED' : device.display },
    { label: 'IOS', value: device.platform === 'web' ? '18.2' : device.osVersion },
  ];

  const achievements = [
    { icon: '🏆', name: 'FPS MASTER', desc: '1000 HRS OPTIMIZED', progress: 75, color: '#fcee0a' },
    { icon: '🎯', name: 'HEADSHOT PRO', desc: '500 AIM SESSIONS', progress: 60, color: '#ff003c' },
    { icon: '❄', name: 'COOL RUNNER', desc: 'NEVER THROTTLED', progress: 90, color: '#00f0ff' },
    { icon: '⚡', name: 'SPEED DEMON', desc: '120 FPS UNLOCKED', progress: 45, color: '#00ff66' },
  ];

  const settings: { key: keyof UserConfig; name: string; color: 'neon' | 'cyan' | 'red' }[] = [
    { key: 'tilt3D', name: '3D HUD TILT', color: 'cyan' },
    { key: 'gyroTilt', name: 'IOS GYROSCOPE', color: 'cyan' },
    { key: 'haptics', name: 'TAPTIC HAPTICS', color: 'neon' },
    { key: 'scanlines', name: 'CRT SCANLINES', color: 'red' },
  ];

  const handleToggle = async (key: keyof UserConfig) => {
    if (key === 'gyroTilt' && !config.gyroTilt) {
      const ok = await requestGyroscopePermission();
      if (!ok) {
        notify('GYRO DENIED', 'ENABLE MOTION ACCESS IN IOS SETTINGS', 'red');
        return;
      }
      notify('IOS GYRO ON', 'TILT DEVICE FOR 3D HUD DEPTH', 'cyan');
    }
    toggleConfig(key);
  };

  return (
    <div className="overflow-y-auto h-full pb-4 px-1" style={{ scrollbarWidth: 'none' }}>
      {/* Profile Hero */}
      <Card delay={0}>
        <div className="flex items-center gap-4 mb-5">
          <div className="relative">
            <div className="w-[60px] h-[60px] clip-chamfer bg-hud-red/20 border border-hud-red flex items-center justify-center shadow-[0_0_20px_rgba(255,0,60,0.3)]">
              <span className="text-2xl text-hud-red">{gamerTag.charAt(0) || 'P'}</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-hud-neon clip-chamfer flex items-center justify-center border border-hud-bg">
              <svg
                width="8"
                height="8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#010103"
                strokeWidth="3"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-hud-text text-[16px] font-bold font-display tracking-[0.2em] truncate">
                {gamerTag}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[9px] font-mono bg-hud-neon/20 text-hud-neon border border-hud-neon px-1">
                PRO
              </span>
              <span className="text-[9px] font-mono text-hud-text-dim">LVL 42</span>
            </div>
            <p className="text-hud-red text-[8px] font-mono tracking-widest uppercase">
              ID: {playerId}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftTag(gamerTag);
              setDraftId(playerId);
              setEditing((v) => !v);
            }}
            className="clip-button px-3 py-2 bg-hud-surface border border-hud-border text-hud-text-dim hover:text-hud-text text-[9px] font-mono transition-colors cursor-pointer"
          >
            {editing ? 'CLOSE' : 'EDIT'}
          </button>
        </div>

        {editing && (
          <div className="mb-4 p-2.5 bg-hud-bg border border-hud-border clip-chamfer space-y-2">
            <input
              type="text"
              value={draftTag}
              onChange={(e) => setDraftTag(e.target.value)}
              placeholder="GAMER TAG"
              className="w-full px-2 py-1.5 bg-hud-surface border border-hud-border text-hud-text font-mono text-[10px] outline-none focus:border-hud-red"
            />
            <input
              type="text"
              value={draftId}
              onChange={(e) => setDraftId(e.target.value)}
              placeholder="OPERATOR ID"
              className="w-full px-2 py-1.5 bg-hud-surface border border-hud-border text-hud-text font-mono text-[10px] outline-none focus:border-hud-red"
            />
            <button
              type="button"
              onClick={() => {
                updateProfile(draftTag, draftId);
                setEditing(false);
              }}
              className="w-full clip-button py-1.5 bg-hud-neon/20 border border-hud-neon text-hud-neon font-mono text-[10px] font-bold tracking-widest cursor-pointer"
            >
              [ SAVE ]
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-hud-surface border border-hud-border p-2 text-center clip-chamfer relative overflow-hidden"
            >
              <span className="text-[10px] mb-1 block opacity-50">{stat.icon}</span>
              <p
                className="text-[14px] font-bold font-mono drop-shadow-[0_0_5px_currentColor]"
                style={{ color: stat.color }}
              >
                {stat.value}
              </p>
              <p className="text-hud-text-dim text-[8px] font-mono tracking-widest mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Device Info */}
      <Card
        title="SYS.HARDWARE"
        badge="DETECTED"
        badgeColor="text-hud-neon border-hud-neon"
        delay={1}
      >
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {deviceInfo.map((info) => (
            <div key={info.label} className="border-b border-hud-border/50 pb-1">
              <span className="text-hud-text-dim text-[8px] font-mono block mb-0.5">
                {info.label}
              </span>
              <span className="text-hud-text text-[10px] font-mono font-bold tracking-wider">
                {info.value}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Achievements */}
      <Card
        title="ACHIEVEMENTS"
        badge="4/12"
        badgeColor="text-hud-gold border-hud-gold"
        delay={2}
      >
        <div className="space-y-2">
          {achievements.map((ach, i) => (
            <div
              key={ach.name}
              className="flex items-center gap-3 bg-hud-surface border border-hud-border p-2 clip-chamfer"
            >
              <div className="text-[14px] w-6 text-center">{ach.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-hud-text text-[10px] font-bold font-mono tracking-wider">
                    {ach.name}
                  </span>
                  <span className="text-hud-text-dim text-[8px] font-mono">{ach.progress}%</span>
                </div>
                <div className="w-full h-1 bg-hud-border">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${ach.progress}%` }}
                    transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                    className="h-full"
                    style={{ backgroundColor: ach.color, boxShadow: `0 0 5px ${ach.color}` }}
                  />
                </div>
                <p className="text-hud-text-dim text-[7px] font-mono mt-1">{ach.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Settings */}
      <Card title="CONFIG" delay={3}>
        <div className="grid grid-cols-2 gap-2">
          {settings.map((setting) => (
            <div
              key={setting.key}
              className="bg-hud-surface border border-hud-border p-2 clip-chamfer flex flex-col gap-2 justify-between"
            >
              <span className="text-hud-text-dim text-[9px] font-mono tracking-widest">
                {setting.name}
              </span>
              <div className="self-end">
                <Toggle
                  checked={config[setting.key]}
                  onChange={() => void handleToggle(setting.key)}
                  color={setting.color}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Footer */}
      <div className="text-center pb-6 pt-2">
        <p className="text-hud-red text-[8px] font-mono tracking-[0.3em]">
          PASIYA // SENSI // V3.2.1
        </p>
      </div>
    </div>
  );
}
