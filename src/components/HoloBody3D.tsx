import React, { useEffect, useRef } from 'react';
import type { AimHeightName } from '../context/AppStateContext';

interface HoloBody3DProps {
  aimHeight: AimHeightName;
  autoDrag: boolean;
  onSelectHeight?: (height: AimHeightName) => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const HEIGHT_Y: Record<AimHeightName, { y: number; color: string }> = {
  HEAD: { y: -1.32, color: '#ff003c' },
  NECK: { y: -1.04, color: '#ff3366' },
  CHEST: { y: -0.58, color: '#fcee0a' },
  WAIST: { y: -0.02, color: '#00f0ff' },
  LEGS: { y: 0.78, color: '#00ff66' },
};

// Build a clean 3D cylindrical/faceted tactical mannequin
const RINGS: { y: number; rx: number; rz: number; segs: number }[] = [
  { y: -1.52, rx: 0.14, rz: 0.14, segs: 8 }, // Top head
  { y: -1.32, rx: 0.22, rz: 0.23, segs: 8 }, // Head center
  { y: -1.12, rx: 0.15, rz: 0.16, segs: 8 }, // Jaw
  { y: -0.96, rx: 0.12, rz: 0.12, segs: 6 }, // Neck
  { y: -0.82, rx: 0.56, rz: 0.24, segs: 10 }, // Shoulders
  { y: -0.45, rx: 0.44, rz: 0.22, segs: 10 }, // Chest
  { y: -0.08, rx: 0.34, rz: 0.19, segs: 8 }, // Waist
  { y: 0.16, rx: 0.40, rz: 0.21, segs: 8 }, // Pelvis
];

const SKELETON_BONES: [Vec3, Vec3][] = [
  // Spine
  [{ x: 0, y: -1.32, z: 0 }, { x: 0, y: -0.82, z: 0 }],
  [{ x: 0, y: -0.82, z: 0 }, { x: 0, y: -0.05, z: 0 }],
  // Arms
  [{ x: -0.56, y: -0.80, z: 0 }, { x: -0.78, y: -0.28, z: 0.08 }],
  [{ x: -0.78, y: -0.28, z: 0.08 }, { x: -0.66, y: 0.25, z: 0.18 }],
  [{ x: 0.56, y: -0.80, z: 0 }, { x: 0.78, y: -0.28, z: 0.08 }],
  [{ x: 0.78, y: -0.28, z: 0.08 }, { x: 0.66, y: 0.25, z: 0.18 }],
  // Legs
  [{ x: -0.22, y: 0.16, z: 0 }, { x: -0.28, y: 0.80, z: 0.05 }],
  [{ x: -0.28, y: 0.80, z: 0.05 }, { x: -0.24, y: 1.44, z: -0.02 }],
  [{ x: 0.22, y: 0.16, z: 0 }, { x: 0.28, y: 0.80, z: 0.05 }],
  [{ x: 0.28, y: 0.80, z: 0.05 }, { x: 0.24, y: 1.44, z: -0.02 }],
];

const JOINTS: Vec3[] = [
  { x: 0, y: -1.32, z: 0 },
  { x: 0, y: -0.96, z: 0 },
  { x: -0.56, y: -0.80, z: 0 },
  { x: 0.56, y: -0.80, z: 0 },
  { x: -0.78, y: -0.28, z: 0.08 },
  { x: 0.78, y: -0.28, z: 0.08 },
  { x: 0, y: -0.45, z: 0 },
  { x: 0, y: -0.02, z: 0 },
  { x: -0.28, y: 0.80, z: 0.05 },
  { x: 0.28, y: 0.80, z: 0.05 },
  { x: -0.24, y: 1.44, z: -0.02 },
  { x: 0.24, y: 1.44, z: -0.02 },
];

export default function HoloBody3D({ aimHeight, autoDrag }: HoloBody3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ aimHeight, autoDrag });
  stateRef.current = { aimHeight, autoDrag };

  const orbitRef = useRef({
    dragging: false,
    lastX: 0,
    rotY: 0.35,
    velY: 0.012,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 210;
    const H = 250;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    let rafId = 0;
    let t = 0;

    const rotateY = (p: Vec3, angle: number): Vec3 => {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      return {
        x: p.x * c - p.z * s,
        y: p.y,
        z: p.x * s + p.z * c,
      };
    };

    const project = (p: Vec3) => {
      const dist = 4.6;
      const fov = 300;
      const scale = fov / (dist + p.z);
      return {
        x: W / 2 + p.x * scale,
        y: H / 2 + 6 + p.y * scale,
        z: p.z,
        scale,
      };
    };

    const render = () => {
      t += 0.03;
      const { aimHeight: currHeight, autoDrag: showDrag } = stateRef.current;
      const targetInfo = HEIGHT_Y[currHeight];
      const o = orbitRef.current;

      if (!o.dragging) {
        o.rotY += o.velY;
        o.velY += (0.011 - o.velY) * 0.04;
      }

      ctx.clearRect(0, 0, W, H);

      // 3D Floor Holo Platform Ring
      for (const r of [0.95, 0.62]) {
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const a = (i / 36) * Math.PI * 2 + t * 0.3;
          const pt = project(rotateY({ x: Math.cos(a) * r, y: 1.52, z: Math.sin(a) * r }, o.rotY));
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = r > 0.7 ? 'rgba(0, 240, 255, 0.25)' : 'rgba(255, 0, 60, 0.32)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Vertical Holographic Scan Plane
      const scanY = Math.sin(t * 1.1) * 1.45;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const pt = project(rotateY({ x: Math.cos(a) * 0.72, y: scanY, z: Math.sin(a) * 0.45 }, o.rotY));
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw 3D Wireframe Rings of Body
      const ringProjections = RINGS.map((ring) => {
        const pts = [];
        for (let i = 0; i < ring.segs; i++) {
          const a = (i / ring.segs) * Math.PI * 2;
          const p = rotateY(
            { x: Math.cos(a) * ring.rx, y: ring.y, z: Math.sin(a) * ring.rz },
            o.rotY
          );
          pts.push(project(p));
        }
        return { ring, pts };
      });

      // Connect adjacent horizontal rings vertically for a true 3D mesh
      for (let r = 0; r < ringProjections.length; r++) {
        const { ring, pts } = ringProjections[r];
        const nearTarget = Math.abs(ring.y - targetInfo.y) < 0.25;

        ctx.beginPath();
        pts.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.strokeStyle = nearTarget ? targetInfo.color : 'rgba(130, 165, 220, 0.42)';
        ctx.lineWidth = nearTarget ? 1.5 : 1;
        ctx.stroke();

        // Vertical mesh struts
        if (r < ringProjections.length - 1 && ring.segs === ringProjections[r + 1].ring.segs) {
          const nextPts = ringProjections[r + 1].pts;
          for (let i = 0; i < pts.length; i += 2) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(nextPts[i].x, nextPts[i].y);
            ctx.strokeStyle = nearTarget ? `${targetInfo.color}88` : 'rgba(100, 130, 190, 0.25)';
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // Draw 3D Skeleton Bones (Arms + Legs + Spine)
      for (const [a, b] of SKELETON_BONES) {
        const pa = project(rotateY(a, o.rotY));
        const pb = project(rotateY(b, o.rotY));
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Draw 3D Glowing Joint Nodes
      for (const j of JOINTS) {
        const pj = project(rotateY(j, o.rotY));
        ctx.beginPath();
        ctx.arc(pj.x, pj.y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#00f0ff';
        ctx.fill();
      }

      // Auto-Drag 3D Lift Curve (from chest up to target head lock)
      if (showDrag && currHeight !== 'LEGS') {
        const start = project(rotateY({ x: 0.45, y: -0.25, z: 0.45 }, o.rotY));
        const ctrl = project(rotateY({ x: 0.62, y: -0.85, z: 0.35 }, o.rotY));
        const end = project(rotateY({ x: 0, y: targetInfo.y, z: 0.22 }, o.rotY));
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, end.x, end.y);
        ctx.strokeStyle = '#00ff66';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = -t * 20;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 3D Orbital Lock-on Reticle around selected aim height
      const reticleCenter = project({ x: 0, y: targetInfo.y, z: 0 });
      const pulseR = 17 + Math.sin(t * 4) * 2.5;

      // 3D tilted orbit ring at target height
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2 + t * 2;
        const p = project(
          rotateY({ x: Math.cos(a) * 0.52, y: targetInfo.y, z: Math.sin(a) * 0.52 }, o.rotY)
        );
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = targetInfo.color;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Crosshair HUD lock
      ctx.save();
      ctx.translate(reticleCenter.x, reticleCenter.y);
      ctx.rotate(t * 1.1);
      ctx.beginPath();
      ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = targetInfo.color;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.strokeStyle = targetInfo.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(reticleCenter.x - 22, reticleCenter.y);
      ctx.lineTo(reticleCenter.x - 10, reticleCenter.y);
      ctx.moveTo(reticleCenter.x + 10, reticleCenter.y);
      ctx.lineTo(reticleCenter.x + 22, reticleCenter.y);
      ctx.moveTo(reticleCenter.x, reticleCenter.y - 22);
      ctx.lineTo(reticleCenter.x, reticleCenter.y - 10);
      ctx.moveTo(reticleCenter.x, reticleCenter.y + 10);
      ctx.lineTo(reticleCenter.x, reticleCenter.y + 22);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(reticleCenter.x, reticleCenter.y, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    orbitRef.current.rotY += dx * 0.018;
    orbitRef.current.velY = dx * 0.004;
    orbitRef.current.lastX = e.clientX;
  };

  const handlePointerUp = () => {
    orbitRef.current.dragging = false;
  };

  return (
    <div
      className="relative flex-1 flex flex-col items-center justify-center border border-hud-border bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEwIDB2MjBNSDIwaDFNMCAxMGgyME0xMCAwaDF2MUgxMHonIGZpbGw9IiMxYTFhMjQiIGZpbGwtb3BhY2l0eT0iMC41IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiLz48L3N2Zz4=')] overflow-hidden cursor-grab active:cursor-grabbing touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className="absolute top-1 left-1 text-[8px] font-mono text-hud-red pointer-events-none">
        SYS.SCAN // 3D
      </div>
      <div className="absolute bottom-1 right-1.5 text-[7px] font-mono text-hud-text-dim tracking-widest pointer-events-none">
        DRAG 360°
      </div>
      <canvas ref={canvasRef} style={{ width: 210, height: 250 }} className="block" />
    </div>
  );
}
