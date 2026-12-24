import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useAppState } from '../context/AppStateContext';

interface CardProps {
  title?: string;
  badge?: string;
  badgeColor?: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  glow?: boolean;
  tiltIntensity?: number;
}

export default function Card({
  title,
  badge,
  badgeColor = 'text-hud-text-dim border-hud-text-dim',
  children,
  className = '',
  delay = 0,
  glow = false,
  tiltIntensity = 7,
}: CardProps) {
  const { config, gyro } = useAppState();
  const cardRef = useRef<HTMLDivElement>(null);
  const [glare, setGlare] = useState({ x: 50, y: 20, active: false });

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const spring = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateX = useSpring(
    useTransform(rawY, [-0.5, 0.5], [tiltIntensity, -tiltIntensity]),
    spring
  );
  const rotateY = useSpring(
    useTransform(rawX, [-0.5, 0.5], [-tiltIntensity, tiltIntensity]),
    spring
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!config.tilt3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawX.set(px - 0.5);
    rawY.set(py - 0.5);
    setGlare({ x: px * 100, y: py * 100, active: true });
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setGlare((prev) => ({ ...prev, active: false }));
  };

  const tiltStyle =
    config.tilt3D && config.gyroTilt && !glare.active
      ? {
          rotateX: -gyro.y * (tiltIntensity * 0.7),
          rotateY: gyro.x * (tiltIntensity * 0.7),
        }
      : {
          rotateX: config.tilt3D ? rotateX : 0,
          rotateY: config.tilt3D ? rotateY : 0,
        };

  return (
    <div className={`mx-3 mb-4 scene-3d ${className}`}>
      <motion.div
        ref={cardRef}
        initial={{ y: 20, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ delay: delay * 0.1, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{
          ...tiltStyle,
          transformStyle: 'preserve-3d',
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="hud-panel clip-chamfer p-[1px] relative group will-change-transform"
      >
        {glow && (
          <div className="absolute inset-0 bg-hud-red/20 blur-xl z-0 animate-pulse pointer-events-none" />
        )}

        <div
          className={`bg-hud-surface/90 clip-chamfer p-4 relative z-10 w-full h-full preserve-3d ${
            glow ? 'border-t-2 border-hud-red' : ''
          }`}
        >
          {/* Subtle 3D specular HUD reflection on pointer tilt */}
          {config.tilt3D && (
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-20"
              style={{
                opacity: glare.active ? 0.45 : 0,
                background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,0,60,0.22) 0%, rgba(0,240,255,0.08) 32%, transparent 65%)`,
              }}
            />
          )}

          {/* Subtle grid bg inside card */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTAgMGg0MHY0MEgwem0yMCAyMGgyMHYyMEgyMHptLTIwIDBoMjB2MjBIMHoiIGZpbGw9IiMxYTFhMjQiIGZpbGwtb3BhY2l0eT0iMC4wNSIgZmlsbC1ydWxlPSJldmVub2RkIi8+PC9zdmc+')] opacity-20 pointer-events-none" />

          {(title || badge) && (
            <div
              className="flex items-center justify-between mb-4 border-b border-hud-border pb-2 relative z-10"
              style={{ transform: config.tilt3D ? 'translateZ(12px)' : undefined }}
            >
              {title && (
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-hud-red shadow-[0_0_8px_#ff003c]" />
                  <h3 className="text-hud-text text-[15px] font-bold tracking-[0.2em] uppercase font-display">
                    {title}
                  </h3>
                </div>
              )}
              {badge && (
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 border bg-hud-bg/80 tracking-widest ${badgeColor}`}
                >
                  [{badge}]
                </span>
              )}
            </div>
          )}

          <div
            className="relative z-10"
            style={{ transform: config.tilt3D ? 'translateZ(18px)' : undefined }}
          >
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
