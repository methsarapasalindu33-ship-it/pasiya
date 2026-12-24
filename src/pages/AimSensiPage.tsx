import Card from '../components/Card';
import HoloBody3D from '../components/HoloBody3D';
import Toggle from '../components/Toggle';
import {
  useAppState,
  type AimHeightName,
  type DragEngineState,
  type SensiPresetId,
  type SensiSliders,
  type TargetZonesState,
} from '../context/AppStateContext';

export default function AimSensiPage() {
  const {
    sensiTab,
    sliders,
    aimHeight,
    targetZones,
    dragEngine,
    selectSensiTab,
    updateSlider,
    setAimHeight,
    toggleTargetZone,
    toggleDragEngine,
    haptic,
    notify,
  } = useAppState();

  const sensitivtyTabs: { id: SensiPresetId; active: boolean }[] = [
    { id: '1-TAP', active: false },
    { id: 'SMG', active: false },
    { id: 'BAL', active: false },
    { id: '60 FPS', active: false },
    { id: '✦ AI', active: true },
  ];

  const presets = [
    { val: 140, label: 'LOW' },
    { val: 175, label: 'MED' },
    { val: 192, label: 'HIGH' },
    { val: 200, label: 'MAX' },
  ];

  const zoneCards: { key: keyof TargetZonesState; name: string; color: 'red' | 'cyan' }[] = [
    { key: 'headshotLock', name: 'HEADSHOT LOCK', color: 'red' },
    { key: 'chestZone', name: 'CHEST ZONE', color: 'cyan' },
    { key: 'handsGrip', name: 'HANDS GRIP', color: 'cyan' },
  ];

  const aimHeights: { name: AimHeightName; percent: number }[] = [
    { name: 'HEAD', percent: 100 },
    { name: 'NECK', percent: 88 },
    { name: 'CHEST', percent: 52 },
    { name: 'WAIST', percent: 30 },
    { name: 'LEGS', percent: 0 },
  ];

  const dragItems: { key: keyof DragEngineState; name: string; sub: string; icon: string }[] = [
    { key: 'autoDrag', name: 'AUTO DRAG', sub: 'HEAD LIFT', icon: '↑' },
    { key: 'aimAssist', name: 'AIM ASSIST', sub: 'RAW CURVE', icon: '⌖' },
    { key: 'fastTouch', name: 'FAST TOUCH', sub: 'LOW DELAY', icon: '⚡' },
    { key: 'instantLock', name: 'INSTANT LOCK', sub: '1ST TOUCH', icon: '◬' },
  ];

  const sliderConfigs: { key: keyof SensiSliders; name: string; accent: boolean }[] = [
    { key: 'general', name: 'GENERAL', accent: true },
    { key: 'redDot', name: 'RED DOT', accent: false },
    { key: 'twoX', name: '2X SCOPE', accent: false },
    { key: 'fourX', name: '4X SCOPE', accent: false },
  ];

  const handleCopyConfig = async () => {
    haptic('success');
    const summary = `PASIYA SENSI [${sensiTab}] | GEN:${sliders.general} RED:${sliders.redDot} 2X:${sliders.twoX} 4X:${sliders.fourX} | ZONE:${aimHeight}`;
    try {
      await navigator.clipboard.writeText(summary);
      notify('SENSI COPIED', summary, 'neon');
    } catch {
      notify('SENSI READY', summary, 'cyan');
    }
  };

  return (
    <div className="overflow-y-auto h-full pb-4 px-1" style={{ scrollbarWidth: 'none' }}>
      {/* Target Zones */}
      <Card
        title="TARGET ZONES"
        badge={`ZONE:${aimHeight}`}
        badgeColor="text-hud-cyan border-hud-cyan"
        delay={0}
      >
        <div className="flex gap-2 mb-2">
          {zoneCards.map((zone) => {
            const isOn = targetZones[zone.key];
            return (
              <div
                key={zone.key}
                className="flex-1 bg-hud-surface border border-hud-border clip-chamfer p-2 relative overflow-hidden group"
              >
                {isOn && (
                  <div
                    className={`absolute top-0 left-0 w-1 h-full ${
                      zone.color === 'red' ? 'bg-hud-red' : 'bg-hud-cyan'
                    }`}
                  />
                )}
                <p className="text-[9px] font-mono text-hud-text-dim mb-2">{zone.name}</p>
                <div className="flex justify-end">
                  <Toggle
                    checked={isOn}
                    onChange={() => toggleTargetZone(zone.key)}
                    color={zone.color}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Sensitivity Matrix */}
      <Card title="SENSITIVITY MATRIX" badge="FIRE: 42%" delay={1}>
        <div className="flex gap-1 mb-5">
          {sensitivtyTabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => selectSensiTab(tab.id)}
              className={`flex-1 py-1.5 clip-chamfer font-mono text-[9px] font-bold tracking-widest transition-all cursor-pointer ${
                sensiTab === tab.id
                  ? tab.active
                    ? 'bg-hud-red text-white shadow-[0_0_10px_#ff003c]'
                    : 'bg-hud-text text-hud-bg'
                  : 'bg-hud-surface border border-hud-border text-hud-text-dim hover:text-hud-text'
              }`}
            >
              {tab.id}
            </button>
          ))}
        </div>

        {sliderConfigs.map((s, i) => (
          <div key={s.key} className="mb-4 bg-hud-surface/50 p-2 border border-hud-border/50">
            <div className="flex items-center justify-between mb-1">
              <span className="text-hud-text text-[11px] font-bold font-mono tracking-widest">
                {s.name}
              </span>
              <span
                className={`text-[16px] font-bold font-mono ${
                  s.accent ? 'text-hud-red drop-shadow-[0_0_5px_#ff003c]' : 'text-hud-text'
                }`}
              >
                {sliders[s.key]}
              </span>
            </div>
            <div className="relative h-4 flex items-center">
              <div className="absolute inset-x-0 h-px bg-[repeating-linear-gradient(90deg,#1a1a24_0px,#1a1a24_4px,transparent_4px,transparent_6px)]" />
              <input
                type="range"
                min="0"
                max="200"
                value={sliders[s.key]}
                onChange={(e) => updateSlider(s.key, Number(e.target.value))}
                className="w-full relative z-10"
              />
            </div>
            {i === 0 && (
              <div className="flex gap-1 mt-3">
                {presets.map((p) => (
                  <button
                    type="button"
                    key={p.val}
                    onClick={() => {
                      haptic('light');
                      updateSlider('general', p.val);
                    }}
                    className={`flex-1 py-1 bg-hud-surface border text-[9px] font-mono transition-colors cursor-pointer ${
                      sliders.general === p.val
                        ? 'border-hud-red text-hud-red'
                        : 'border-hud-border hover:border-hud-red/50 hover:text-hud-red'
                    }`}
                  >
                    {p.val} <span className="text-[7px] text-hud-text-dim block">{p.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={handleCopyConfig}
          className="w-full clip-button py-2 border border-hud-cyan/40 bg-hud-surface text-hud-cyan font-mono text-[10px] font-bold tracking-[0.2em] hover:bg-hud-cyan/10 transition-colors cursor-pointer"
        >
          [ COPY SENSI CONFIG ]
        </button>
      </Card>

      {/* 3D Cybernetic Aim Height Visualizer */}
      <Card title="AIM CALIBRATION" badge="3D SCAN" badgeColor="text-hud-red border-hud-red" delay={2} tiltIntensity={5}>
        <div className="flex gap-4">
          <HoloBody3D aimHeight={aimHeight} autoDrag={dragEngine.autoDrag} />

          <div className="flex flex-col justify-between py-1 w-24">
            {aimHeights.map((h) => (
              <button
                type="button"
                key={h.name}
                onClick={() => setAimHeight(h.name)}
                className="flex flex-col items-end group cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      aimHeight === h.name
                        ? 'text-white'
                        : 'text-hud-text-dim group-hover:text-hud-text'
                    }`}
                  >
                    {h.name}
                  </span>
                  <div
                    className={`w-2 h-2 ${
                      aimHeight === h.name ? 'bg-hud-red' : 'border border-hud-border'
                    }`}
                  />
                </div>
                <span className="font-mono text-[8px] text-hud-text-dim">{h.percent}%</span>
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Auto-Drag Engine */}
      <Card title="DRAG ENGINE" delay={3}>
        <div className="grid grid-cols-2 gap-2">
          {dragItems.map((item) => {
            const isOn = dragEngine[item.key];
            return (
              <div
                key={item.key}
                className="bg-hud-surface border border-hud-border p-2 clip-chamfer relative overflow-hidden"
              >
                {isOn && <div className="absolute top-0 left-0 w-full h-[1px] bg-hud-neon" />}
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[12px] font-mono font-bold ${
                      isOn ? 'text-hud-neon' : 'text-hud-text-dim'
                    }`}
                  >
                    [{item.icon}]
                  </span>
                  <Toggle
                    checked={isOn}
                    onChange={() => toggleDragEngine(item.key)}
                    color="neon"
                  />
                </div>
                <p className="text-hud-text text-[10px] font-bold font-mono tracking-wider">
                  {item.name}
                </p>
                <p className="text-hud-text-dim text-[8px] font-mono tracking-widest">
                  {item.sub}
                </p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
