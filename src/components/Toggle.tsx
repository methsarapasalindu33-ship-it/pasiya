import { useState } from 'react';
import { motion } from 'framer-motion';

interface ToggleProps {
  checked?: boolean;
  defaultOn?: boolean;
  color?: 'red' | 'neon' | 'cyan';
  onChange?: (value: boolean) => void;
}

const colorMap = {
  red: { active: 'bg-hud-red shadow-[0_0_10px_rgba(255,0,60,0.5)]', border: 'border-hud-red' },
  neon: { active: 'bg-hud-neon shadow-[0_0_10px_rgba(0,255,102,0.5)]', border: 'border-hud-neon' },
  cyan: { active: 'bg-hud-cyan shadow-[0_0_10px_rgba(0,240,255,0.5)]', border: 'border-hud-cyan' },
};

export default function Toggle({
  checked,
  defaultOn = false,
  color = 'red',
  onChange,
}: ToggleProps) {
  const [internalOn, setInternalOn] = useState(defaultOn);
  const isControlled = typeof checked === 'boolean';
  const isOn = isControlled ? checked : internalOn;
  const c = colorMap[color];

  const handleToggle = () => {
    const next = !isOn;
    if (!isControlled) setInternalOn(next);
    onChange?.(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      onClick={handleToggle}
      className={`w-[40px] h-[16px] relative flex items-center bg-hud-surface border transition-colors duration-300 clip-chamfer cursor-pointer ${
        isOn ? c.border : 'border-hud-border'
      }`}
    >
      <div className={`absolute inset-0 opacity-20 ${isOn ? c.active : ''}`} />

      <motion.div
        animate={{ x: isOn ? 24 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={`w-[14px] h-[14px] absolute left-[1px] clip-chamfer ${
          isOn ? c.active : 'bg-hud-text-dim'
        }`}
      >
        <div className="w-[2px] h-[6px] bg-hud-bg absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </motion.div>
    </button>
  );
}
