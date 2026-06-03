import React, { useEffect, useRef } from 'react';

interface AnatomyViewerProps {
  poseName: 'quick_flicks' | 'deep_hold' | 'elevator' | 'glute_bridge' | 'clamshell' | 'bird_dog' | 'dead_bug' | 'cat_cow' | 'butterfly' | 'deep_squat' | 'child_pose';
  isResting: boolean;
  timeLeft: number; // For sync logic
}

export default function AnatomyViewer({ poseName, isResting, timeLeft }: AnatomyViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  // Determine active action state based on timeframe
  const getActionState = (pose: string, time: number): { action: 'SQUEEZE' | 'RELAX' | 'STRETCH'; intensity: number } => {
    if (isResting) {
      return { action: 'RELAX', intensity: 0.1 };
    }

    // Exercises 9 to 11 are purely relaxing/stretching
    if (['butterfly', 'deep_squat', 'child_pose'].includes(pose)) {
      // Breathing pulse: 4-second cycle
      const cycle = (Date.now() / 1000) % 4;
      const breathingPhase = Math.sin((cycle / 4) * Math.PI * 2); // -1 to 1
      const intensity = 0.3 + (breathingPhase + 1) * 0.35; // 0.3 to 1.0
      return { action: 'STRETCH', intensity };
    }

    // Dynamic Squeeze & Relax cycles
    if (pose === 'quick_flicks') {
      const cycle = (Date.now() / 1000) % 1.0;
      const isSqueeze = cycle < 0.5;
      return {
        action: isSqueeze ? 'SQUEEZE' : 'RELAX',
        intensity: isSqueeze ? 1.0 : 0.1,
      };
    }

    if (pose === 'deep_hold') {
      const cycle = time % 10;
      const isSqueeze = cycle > 2;
      return {
        action: isSqueeze ? 'SQUEEZE' : 'RELAX',
        intensity: isSqueeze ? 1.0 : 0.1,
      };
    }

    if (pose === 'elevator') {
      const sec = 30 - time;
      const phase = sec % 10;
      if (phase < 2) return { action: 'RELAX', intensity: 0.1 };
      if (phase < 4) return { action: 'SQUEEZE', intensity: 0.35 };
      if (phase < 6) return { action: 'SQUEEZE', intensity: 0.6 };
      if (phase < 8) return { action: 'SQUEEZE', intensity: 0.85 };
      return { action: 'SQUEEZE', intensity: 1.0 };
    }

    // Kinetic poses with actual physical movement cycles
    const cycleTime = (Date.now() / 1000) % 4.0;
    const isSqueezing = cycleTime < 2.0;
    const movementCoeff = isSqueezing 
      ? Math.sin((cycleTime / 2.0) * Math.PI / 2) // smooth rise 0 -> 1
      : Math.sin(((4.0 - cycleTime) / 2.0) * Math.PI / 2); // smooth return 1 -> 0

    return {
      action: isSqueezing ? 'SQUEEZE' : 'RELAX',
      intensity: movementCoeff,
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;

    // Handle high DPI screens
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width * 2;
      height = rect.height * 2;
      canvas.width = width;
      canvas.height = height;
    };
    resizeCanvas();

    window.addEventListener('resize', resizeCanvas);

    // High-end medical 3D rendering color scheme
    const colors = {
      bgGradStart: '#f8fafc',  // Crisp slate-white center
      bgGradEnd: '#e2e8f0',    // Subtle soft silver border
      skeletalLine: '#dae1e7', // Faint premium silver bone outline
      labelColor: '#1e293b',   // Dark charcoal
      shadowColor: 'rgba(15, 23, 42, 0.08)',
    };

    // Helper to draw realistic 3D muscle groups with high-density striated fiber stripes
    const drawMuscularPart = (
      c: CanvasRenderingContext2D,
      points: { x: number; y: number }[],
      isActive: boolean,
      intensity: number,
      fiberAngle: number,
      isStretch: boolean = false
    ) => {
      if (points.length < 3) return;
      c.save();

      const xs = points.map(p => p.x);
      const ys = points.map(p => p.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);

      const grad = c.createLinearGradient(minX, minY, maxX, maxY);
      const pulse = 0.95 + Math.sin(Date.now() / 100) * 0.05 * intensity;

      if (isActive) {
        // Glorious glowing orange-red premium medical active muscle
        grad.addColorStop(0, '#f97316'); // Bright hot orange
        grad.addColorStop(0.4, '#ff3131'); // Neon scarlet red
        grad.addColorStop(1, '#dc2626'); // Deep crimson shadow
        c.shadowColor = 'rgba(239, 68, 68, 0.45)';
        c.shadowBlur = 18 * pulse;
      } else if (isStretch) {
        // Deep calming ocean-blue/teal stretch indicator
        grad.addColorStop(0, '#0ea5e9'); // Sky blue
        grad.addColorStop(0.5, '#06b6d4'); // Cyan
        grad.addColorStop(1, '#0284c7'); // Dark slate-blue
        c.shadowColor = 'rgba(14, 165, 233, 0.3)';
        c.shadowBlur = 12 * pulse;
      } else {
        // High-end medical grey-scale shaded silent muscles
        grad.addColorStop(0, '#d1d5db'); // Light ash chrome
        grad.addColorStop(0.35, '#9ca3af'); // Sleek mid silver
        grad.addColorStop(0.7, '#6b7280'); // Shadow steel
        grad.addColorStop(1, '#4b5563'); // Dark charcoal bone-shadow
        c.shadowBlur = 3;
        c.shadowColor = 'rgba(0,0,0,0.06)';
      }

      // Draw primary muscle polygon profile
      c.fillStyle = grad;
      c.beginPath();
      c.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        c.lineTo(points[i].x, points[i].y);
      }
      c.closePath();
      c.fill();

      // Highlight stroke
      c.strokeStyle = isActive ? '#ffffff' : (isStretch ? '#e0f2fe' : '#e5e7eb');
      c.lineWidth = isActive ? 1.5 : 0.8;
      c.stroke();

      // Clip inside muscle boundary to draw 3D parallel fibers nicely
      c.clip();

      // Render dense parallel lines representing muscle fiber striations
      c.strokeStyle = isActive 
        ? 'rgba(255, 255, 255, 0.35)' 
        : (isStretch ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.18)');
      c.lineWidth = isActive ? 1.0 : 0.7;

      const step = isActive ? 4 : 6;
      const cos = Math.cos(fiberAngle);
      const sin = Math.sin(fiberAngle);
      
      const widthD = maxX - minX;
      const heightD = maxY - minY;
      const dist = Math.max(widthD, heightD) * 1.5;
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;

      for (let offset = -dist; offset < dist; offset += step) {
        const p1x = midX + offset * cos - dist * sin;
        const p1y = midY + offset * sin + dist * cos;
        const p2x = midX + offset * cos + dist * sin;
        const p2y = midY + offset * sin - dist * cos;

        c.beginPath();
        c.moveTo(p1x, p1y);
        c.lineTo(p2x, p2y);
        c.stroke();
      }

      c.restore();
    };

    // Draw beautiful medical profile skull & face contour
    const drawMedicalHead = (c: CanvasRenderingContext2D, h: { x: number; y: number }, dirX: number = -1) => {
      c.save();
      const r = 22;
      
      c.beginPath();
      // Spherical back of skull
      c.arc(h.x, h.y, r, 0.25 * Math.PI, 1.7 * Math.PI);
      // Profile contours (Nose, lips, chin, jawline)
      c.lineTo(h.x + dirX * r * 0.95, h.y - r * 0.3); // Brow
      c.lineTo(h.x + dirX * r * 1.25, h.y + r * 0.05); // Nose tip
      c.lineTo(h.x + dirX * r * 0.9, h.y + r * 0.22); // Lip crevice
      c.lineTo(h.x + dirX * r * 1.15, h.y + r * 0.45); // Chin
      c.lineTo(h.x + dirX * r * 0.65, h.y + r * 0.82); // Jaw
      c.closePath();

      const grad = c.createRadialGradient(h.x, h.y - 4, 3, h.x, h.y, r * 1.4);
      grad.addColorStop(0, '#e5e7eb');
      grad.addColorStop(0.5, '#9ca3af');
      grad.addColorStop(1, '#4b5563');
      
      c.fillStyle = grad;
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.4)';
      c.lineWidth = 1;
      c.stroke();
      c.restore();
    };

    const drawAnatomyDiagram = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Studio light radial gradient background
      const bgGrad = ctx.createRadialGradient(
        width / 2, height / 2 - 40, 50,
        width / 2, height / 2, Math.max(width, height) / 1.5
      );
      bgGrad.addColorStop(0, colors.bgGradStart);
      bgGrad.addColorStop(1, colors.bgGradEnd);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const state = getActionState(poseName, timeLeft);
      const intensity = state.intensity;
      const action = state.action;

      const isSqueeze = action === 'SQUEEZE';
      const isStretch = action === 'STRETCH';

      // Studio gridlines (minimalist elegant engineering blueprint lines)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      for (let i = 40; i < width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let j = 40; j < height; j += 40) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(width, j);
        ctx.stroke();
      }

      const centerX = width / 2;
      const centerY = height / 2;

      // 1. Draw beautiful studio floor drop shadow to ground the athlete realism
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
      ctx.shadowBlur = 40;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 115, 250, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Define standard biomechanical 2D skeletal joint coordinates based on current active Pose & contraction Intensity
      const J = {
        head: { x: centerX, y: centerY },
        shoulder: { x: centerX, y: centerY },
        elbow: { x: centerX, y: centerY },
        hand: { x: centerX, y: centerY },
        hips: { x: centerX, y: centerY },
        knee: { x: centerX, y: centerY },
        ankle: { x: centerX, y: centerY },
        foot: { x: centerX, y: centerY },
        waist: { x: centerX, y: centerY },
        pelvicFloor: { x: centerX, y: centerY }
      };

      let flipDirection = -1; // -1: facing left, 1: facing right

      // Calculate stateful joints
      switch (poseName) {
        case 'glute_bridge': {
          // Supine Glute bridge: raise hips off the floor, arms extended overhead behind
          flipDirection = -1;
          const currentHipY = centerY + 85 - (intensity * 68);
          J.shoulder = { x: centerX - 120, y: centerY + 90 };
          J.head = { x: centerX - 180, y: centerY + 90 };
          J.elbow = { x: centerX - 240, y: centerY + 40 };
          J.hand = { x: centerX - 290, y: centerY + 15 };
          J.hips = { x: centerX + 10, y: currentHipY };
          J.pelvicFloor = { x: centerX - 5, y: currentHipY - 15 };
          J.knee = { x: centerX + 120, y: centerY + 10 };
          J.ankle = { x: centerX + 155, y: centerY + 95 };
          J.foot = { x: centerX + 195, y: centerY + 95 };
          J.waist = { x: centerX - 50, y: centerY + 90 - (intensity * 32) };
          break;
        }

        case 'quick_flicks':
        case 'deep_hold':
        case 'elevator': {
          // Standard supine pelvic floor training pose
          flipDirection = -1;
          J.shoulder = { x: centerX - 130, y: centerY + 70 };
          J.head = { x: centerX - 190, y: centerY + 65 };
          J.elbow = { x: centerX - 110, y: centerY + 90 };
          J.hand = { x: centerX - 60, y: centerY + 90 };
          J.hips = { x: centerX + 15, y: centerY + 70 };
          J.pelvicFloor = { x: centerX, y: centerY + 55 };
          J.knee = { x: centerX + 100, y: centerY + 5 };
          J.ankle = { x: centerX + 140, y: centerY + 75 };
          J.foot = { x: centerX + 180, y: centerY + 75 };
          J.waist = { x: centerX - 55, y: centerY + 70 };
          break;
        }

        case 'clamshell': {
          // Lying on side opening thighs
          flipDirection = -1;
          J.shoulder = { x: centerX - 120, y: centerY + 75 };
          J.head = { x: centerX - 180, y: centerY + 55 };
          J.elbow = { x: centerX - 110, y: centerY + 100 };
          J.hand = { x: centerX - 60, y: centerY + 100 };
          J.hips = { x: centerX + 10, y: centerY + 75 };
          J.pelvicFloor = { x: centerX, y: centerY + 60 };
          // Active knee raises
          J.knee = { x: centerX + 100, y: centerY + 45 - (intensity * 40) };
          J.ankle = { x: centerX + 130, y: centerY + 95 };
          J.foot = { x: centerX + 170, y: centerY + 95 };
          J.waist = { x: centerX - 60, y: centerY + 75 };
          break;
        }

        case 'bird_dog': {
          // On hands and knees, extending straight opposite arm and leg
          flipDirection = -1;
          J.shoulder = { x: centerX - 70, y: centerY + 20 };
          J.head = { x: centerX - 120, y: centerY + 5 };
          J.hips = { x: centerX + 70, y: centerY + 20 };
          J.pelvicFloor = { x: centerX + 50, y: centerY + 25 };
          J.waist = { x: centerX, y: centerY + 20 };
          
          // Extending arm forward
          J.elbow = {
            x: centerX - 130 * intensity - 70 * (1 - intensity),
            y: centerY + 10 - 15 * intensity + 60 * (1 - intensity)
          };
          J.hand = {
            x: centerX - 180 * intensity - 70 * (1 - intensity),
            y: centerY + 10 - 15 * intensity + 95 * (1 - intensity)
          };

          // Extending knee backward
          J.knee = {
            x: centerX + 140 * intensity + 70 * (1 - intensity),
            y: centerY + 15 + 10 * intensity + 65 * (1 - intensity)
          };
          J.ankle = {
            x: centerX + 195 * intensity + 60 * (1 - intensity),
            y: centerY + 15 + 10 * intensity + 95 * (1 - intensity)
          };
          J.foot = {
            x: centerX + 225 * intensity + 75 * (1 - intensity),
            y: centerY + 15 + 10 * intensity + 95 * (1 - intensity)
          };
          break;
        }

        case 'dead_bug': {
          // Supine lying down, limbs upright, alternate limbs extend towards floor
          flipDirection = -1;
          J.shoulder = { x: centerX - 90, y: centerY + 70 };
          J.head = { x: centerX - 150, y: centerY + 65 };
          J.hips = { x: centerX + 40, y: centerY + 75 };
          J.pelvicFloor = { x: centerX + 20, y: centerY + 63 };
          J.waist = { x: centerX - 30, y: centerY + 70 };
          
          // Dynamic arm extension
          J.elbow = {
            x: centerX - 100 - (30 * intensity),
            y: centerY + 15 + (45 * intensity)
          };
          J.hand = {
            x: centerX - 110 - (65 * intensity),
            y: centerY - 25 + (85 * intensity)
          };

          // Dynamic leg extension
          J.knee = {
            x: centerX + 30 + (80 * intensity),
            y: centerY + 10 + (55 * intensity)
          };
          J.ankle = {
            x: centerX + 20 + (130 * intensity),
            y: centerY + 15 + (68 * intensity)
          };
          J.foot = {
            x: centerX + 40 + (150 * intensity),
            y: centerY + 15 + (68 * intensity)
          };
          break;
        }

        case 'cat_cow': {
          // Spine flexion-extension
          flipDirection = -1;
          const isCat = action === 'SQUEEZE';
          const spineArchY = isCat ? -35 * intensity : 25 * intensity;

          J.shoulder = { x: centerX - 75, y: centerY + 30 };
          J.head = { x: centerX - 120, y: centerY + 35 + (isCat ? 18 * intensity : -18 * intensity) };
          J.hips = { x: centerX + 75, y: centerY + 30 };
          J.pelvicFloor = { x: centerX + 55, y: centerY + 32 };
          J.waist = { x: centerX, y: centerY + 28 + spineArchY };

          // Pillars supporting body (arms/legs down)
          J.elbow = { x: centerX - 75, y: centerY + 65 };
          J.hand = { x: centerX - 75, y: centerY + 100 };
          J.knee = { x: centerX + 75, y: centerY + 70 };
          J.ankle = { x: centerX + 75, y: centerY + 100 };
          J.foot = { x: centerX + 95, y: centerY + 100 };
          break;
        }

        case 'butterfly': {
          // Seated, thighs drop out
          flipDirection = -1;
          J.head = { x: centerX - 15, y: centerY - 55 };
          J.shoulder = { x: centerX - 15, y: centerY - 10 };
          J.waist = { x: centerX - 10, y: centerY + 35 };
          J.hips = { x: centerX - 12, y: centerY + 70 };
          J.pelvicFloor = { x: centerX - 12, y: centerY + 78 };
          J.knee = { x: centerX + 60, y: centerY + 58 + (intensity * 25) };
          J.ankle = { x: centerX + 40, y: centerY + 95 };
          J.foot = { x: centerX + 65, y: centerY + 95 };
          
          J.elbow = { x: centerX - 35, y: centerY + 20 };
          J.hand = { x: centerX + 15, y: centerY + 60 };
          break;
        }

        case 'deep_squat': {
          flipDirection = -1;
          J.head = { x: centerX - 25, y: centerY - 35 };
          J.shoulder = { x: centerX - 25, y: centerY };
          J.waist = { x: centerX - 8, y: centerY + 35 };
          J.hips = { x: centerX - 8, y: centerY + 72 };
          J.pelvicFloor = { x: centerX - 8, y: centerY + 82 };
          J.knee = { x: centerX + 55, y: centerY + 45 };
          J.ankle = { x: centerX + 35, y: centerY + 98 };
          J.foot = { x: centerX + 68, y: centerY + 98 };
          
          J.elbow = { x: centerX - 45, y: centerY + 35 };
          J.hand = { x: centerX + 15, y: centerY + 45 };
          break;
        }

        case 'child_pose': {
          flipDirection = -1;
          J.hips = { x: centerX + 100, y: centerY + 85 };
          J.pelvicFloor = { x: centerX + 85, y: centerY + 80 };
          J.waist = { x: centerX + 40, y: centerY + 70 };
          J.shoulder = { x: centerX - 35, y: centerY + 58 };
          J.head = { x: centerX - 90, y: centerY + 72 };
          
          J.elbow = { x: centerX - 95, y: centerY + 60 };
          J.hand = { x: centerX - 150, y: centerY + 60 };
          
          J.knee = { x: centerX + 45, y: centerY + 95 };
          J.ankle = { x: centerX + 115, y: centerY + 95 };
          J.foot = { x: centerX + 135, y: centerY + 95 };
          break;
        }

        default:
          break;
      }

      // 3. Render 3D skeletal bones faintly beneath the musculature for X-Ray feeling style
      ctx.save();
      ctx.strokeStyle = colors.skeletalLine;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowBlur = 0;

      // Spine
      ctx.beginPath();
      ctx.moveTo(J.shoulder.x, J.shoulder.y);
      ctx.lineTo(J.waist.x, J.waist.y);
      ctx.lineTo(J.hips.x, J.hips.y);
      ctx.stroke();

      // Thigh bone
      ctx.beginPath();
      ctx.moveTo(J.hips.x, J.hips.y);
      ctx.lineTo(J.knee.x, J.knee.y);
      ctx.stroke();

      // Shin bone
      ctx.beginPath();
      ctx.moveTo(J.knee.x, J.knee.y);
      ctx.lineTo(J.ankle.x, J.ankle.y);
      ctx.stroke();

      // Arm bones
      ctx.beginPath();
      ctx.moveTo(J.shoulder.x, J.shoulder.y);
      ctx.lineTo(J.elbow.x, J.elbow.y);
      ctx.lineTo(J.hand.x, J.hand.y);
      ctx.stroke();

      ctx.restore();

      // 4. Biomechanical calculations to draw beautiful thick sculpted muscle paths
      // Thigh Normal Vectors (Quadriceps - front, Hamstring - back)
      const dxThigh = J.knee.x - J.hips.x;
      const dyThigh = J.knee.y - J.hips.y;
      const dThigh = Math.sqrt(dxThigh * dxThigh + dyThigh * dyThigh) || 1;
      const nxThigh = -dyThigh / dThigh;
      const nyThigh = dxThigh / dThigh;

      // Calf Normal Vectors (Gastrocnemius - back, Tibialis - front)
      const dxShin = J.ankle.x - J.knee.x;
      const dyShin = J.ankle.y - J.knee.y;
      const dShin = Math.sqrt(dxShin * dxShin + dyShin * dyShin) || 1;
      const nxShin = -dyShin / dShin;
      const nyShin = dxShin / dShin;

      // Upper body Core Normal Vectors (Abdominals - front, Lats - back)
      const dxCore = J.hips.x - J.shoulder.x;
      const dyCore = J.hips.y - J.shoulder.y;
      const dCore = Math.sqrt(dxCore * dxCore + dyCore * dyCore) || 1;
      const nxCore = -dyCore / dCore;
      const nyCore = dxCore / dCore;

      // Upper arm normal vectors
      const dxArm = J.elbow.x - J.shoulder.x;
      const dyArm = J.elbow.y - J.shoulder.y;
      const dArm = Math.sqrt(dxArm * dxArm + dyArm * dyArm) || 1;
      const nxArm = -dyArm / dArm;
      const nyArm = dxArm / dArm;

      // 5. Build dynamic muscular points lists for each group based on these calculations
      
      // A. Gluteus Maximus (Buttocks) - critical driver for Kegels!
      const glutePoints = [
        { x: J.hips.x - nxCore * 8, y: J.hips.y - nyCore * 8 },
        { x: J.hips.x - nxCore * 38 - nxThigh * 10, y: J.hips.y - nyCore * 38 - nyThigh * 10 },
        { x: J.hips.x - nxCore * 32 - nxThigh * 32, y: J.hips.y - nyCore * 32 - nyThigh * 32 },
        { x: J.hips.x - nxThigh * 28, y: J.hips.y - nyThigh * 28 },
        J.hips
      ];

      // B. Quadriceps (Thigh Front)
      const quadPoints = [
        J.hips,
        { x: J.hips.x + nxThigh * 14, y: J.hips.y + nyThigh * 14 },
        { x: (J.hips.x + J.knee.x) / 2 + nxThigh * 32, y: (J.hips.y + J.knee.y) / 2 + nyThigh * 32 },
        { x: J.knee.x + nxThigh * 14, y: J.knee.y + nyThigh * 14 },
        J.knee,
        { x: (J.hips.x + J.knee.x) / 2, y: (J.hips.y + J.knee.y) / 2 }
      ];

      // C. Hamstrings (Thigh Back)
      const hamstringPoints = [
        { x: J.hips.x - nxThigh * 10, y: J.hips.y - nyThigh * 10 },
        { x: (J.hips.x + J.knee.x) / 2 - nxThigh * 26, y: (J.hips.y + J.knee.y) / 2 - nyThigh * 26 },
        { x: J.knee.x - nxThigh * 8, y: J.knee.y - nyThigh * 8 },
        J.knee,
        { x: (J.hips.x + J.knee.x) / 2, y: (J.hips.y + J.knee.y) / 2 }
      ];

      // D. Gastrocnemius (Calf Back)
      const calfPoints = [
        J.knee,
        { x: (J.knee.x + J.ankle.x) / 2 - nxShin * 25, y: (J.knee.y + J.ankle.y) / 2 - nyShin * 25 },
        { x: J.ankle.x - nxShin * 6, y: J.ankle.y - nyShin * 6 },
        J.ankle,
        { x: (J.knee.x + J.ankle.x) / 2, y: (J.knee.y + J.ankle.y) / 2 }
      ];

      // E. Tibialis Anterior (Calf Front/Shin)
      const tibiaPoints = [
        J.knee,
        { x: (J.knee.x + J.ankle.x) / 2 + nxShin * 10, y: (J.knee.y + J.ankle.y) / 2 + nyShin * 10 },
        J.ankle
      ];

      // F. Rectus Abdominis & Obliques (Core Belly)
      const coreMid1 = { x: J.shoulder.x + dxCore * 0.45, y: J.shoulder.y + dyCore * 0.45 };
      const coreMid2 = { x: J.shoulder.x + dxCore * 0.78, y: J.shoulder.y + dyCore * 0.78 };
      
      const absPoints = [
        coreMid1,
        { x: coreMid1.x + nxCore * 16, y: coreMid1.y + nyCore * 16 },
        { x: coreMid2.x + nxCore * 23, y: coreMid2.y + nyCore * 23 },
        coreMid2,
        { x: J.hips.x + nxCore * 8, y: J.hips.y + nyCore * 8 },
        J.hips,
        { x: (coreMid1.x + coreMid2.x) / 2, y: (coreMid1.y + coreMid2.y) / 2 }
      ];

      // G. Latissimus Dorsi (Spine Wall/Lower Back) - highlighted in bridges!
      const latPoints = [
        J.shoulder,
        { x: coreMid1.x - nxCore * 24, y: coreMid1.y - nyCore * 24 },
        { x: coreMid2.x - nxCore * 18, y: coreMid2.y - nyCore * 18 },
        J.hips,
        J.waist
      ];

      // H. Pectoralis Major (Chest) and Deltoids (Shoulders)
      const pecPoints = [
        J.shoulder,
        { x: J.shoulder.x + nxCore * 22, y: J.shoulder.y + nyCore * 22 },
        { x: coreMid1.x + nxCore * 18, y: coreMid1.y + nyCore * 18 },
        coreMid1
      ];

      const deltoidPoints = [
        { x: J.shoulder.x - nxCore * 12, y: J.shoulder.y - nyCore * 12 },
        { x: J.shoulder.x + nxCore * 15 - nxArm * 10, y: J.shoulder.y + nyCore * 15 - nyArm * 10 },
        { x: J.shoulder.x + dxArm * 0.35, y: J.shoulder.y + dyArm * 0.35 },
        { x: J.shoulder.x + dxArm * 0.35 - nxArm * 12, y: J.shoulder.y + dyArm * 0.35 - nyArm * 12 }
      ];

      // I. Upper Arm (Biceps / Triceps)
      const armPoints = [
        J.shoulder,
        { x: (J.shoulder.x + J.elbow.x) / 2 + nxArm * 14, y: (J.shoulder.y + J.elbow.y) / 2 + nyArm * 14 },
        J.elbow,
        { x: (J.shoulder.x + J.elbow.x) / 2 - nxArm * 12, y: (J.shoulder.y + J.elbow.y) / 2 - nyArm * 12 }
      ];

      // J. Forearm
      const dxFore = J.hand.x - J.elbow.x;
      const dyFore = J.hand.y - J.elbow.y;
      const dFore = Math.sqrt(dxFore * dxFore + dyFore * dyFore) || 1;
      const nxFore = -dyFore / dFore;
      const nyFore = dxFore / dFore;

      const forearmPoints = [
        J.elbow,
        { x: (J.elbow.x + J.hand.x) / 2 + nxFore * 11, y: (J.elbow.y + J.hand.y) / 2 + nyFore * 11 },
        J.hand,
        { x: (J.elbow.x + J.hand.x) / 2 - nxFore * 8, y: (J.elbow.y + J.hand.y) / 2 - nyFore * 8 }
      ];

      // K. Hand / Wrist
      const handPoints = [
        J.hand,
        { x: J.hand.x + nxFore * 4, y: J.hand.y + nyFore * 4 },
        { x: J.hand.x + (J.hand.x - J.elbow.x) * 0.28, y: J.hand.y + (J.hand.y - J.elbow.y) * 0.28 },
        { x: J.hand.x - nxFore * 4, y: J.hand.y - nyFore * 4 }
      ];

      // L. Foot
      const footPoints = [
        J.ankle,
        { x: J.foot.x, y: J.foot.y - 4 },
        { x: J.foot.x + 8, y: J.foot.y + 4 },
        { x: J.ankle.x, y: J.ankle.y + 6 }
      ];

      // 6. Map which muscle groups highlight in bright orange-red SQUEEZE or calming blue-mint STRETCH for current exercise!
      const activeGroups = {
        glutes: false,
        quads: false,
        hamstrings: false,
        abs: false,
        lats: false,
        pecs: false,
        calves: false,
      };

      const stretchGroups = {
        glutes: false,
        quads: false,
        hamstrings: false,
        abs: false,
        lats: false,
        pecs: false,
        calves: false,
      };

      if (isSqueeze) {
        if (poseName === 'glute_bridge') {
          // Exactly matches user reference picture - Glutes, Lats, and Hamstrings are firing!
          activeGroups.glutes = true;
          activeGroups.hamstrings = true;
          activeGroups.lats = true;
          activeGroups.abs = true;
        } else if (['quick_flicks', 'deep_hold', 'elevator'].includes(poseName)) {
          // Pelvic floor isolation squeeze
          activeGroups.glutes = true;
          activeGroups.abs = true;
        } else if (poseName === 'clamshell') {
          activeGroups.glutes = true;
        } else if (poseName === 'bird_dog') {
          activeGroups.lats = true;
          activeGroups.glutes = true;
        } else if (poseName === 'dead_bug') {
          activeGroups.abs = true;
        } else if (poseName === 'cat_cow') {
          activeGroups.abs = true;
          activeGroups.lats = true;
        }
      } else if (isStretch) {
        if (poseName === 'butterfly') {
          stretchGroups.glutes = true;
          stretchGroups.hamstrings = true;
        } else if (poseName === 'deep_squat') {
          stretchGroups.glutes = true;
          stretchGroups.quads = true;
        } else if (poseName === 'child_pose') {
          stretchGroups.lats = true;
          stretchGroups.glutes = true;
          stretchGroups.quads = true;
        }
      }

      // 7. Draw all muscular parts with premium anatomical gradient finishes
      drawMuscularPart(ctx, deltoidPoints, false, intensity, 0.45);
      drawMuscularPart(ctx, armPoints, false, intensity, 0.6);
      drawMuscularPart(ctx, forearmPoints, false, intensity, 0.8 * flipDirection);
      drawMuscularPart(ctx, handPoints, false, intensity, 0.8 * flipDirection);

      drawMuscularPart(ctx, pecPoints, activeGroups.pecs, intensity, 0.1, stretchGroups.pecs);
      drawMuscularPart(ctx, latPoints, activeGroups.lats, intensity, -0.4 * flipDirection, stretchGroups.lats);
      drawMuscularPart(ctx, absPoints, activeGroups.abs, intensity, 0.5 * flipDirection, stretchGroups.abs);
      drawMuscularPart(ctx, glutePoints, activeGroups.glutes, intensity, 0.2 * flipDirection, stretchGroups.glutes);
      
      drawMuscularPart(ctx, quadPoints, activeGroups.quads, intensity, -0.3, stretchGroups.quads);
      drawMuscularPart(ctx, hamstringPoints, activeGroups.hamstrings, intensity, 0.3 * flipDirection, stretchGroups.hamstrings);
      
      drawMuscularPart(ctx, tibiaPoints, false, intensity, -0.4);
      drawMuscularPart(ctx, calfPoints, activeGroups.calves, intensity, 0.4 * flipDirection, stretchGroups.calves);
      drawMuscularPart(ctx, footPoints, false, intensity, 0.1);

      // Draw the highly professional head profile
      drawMedicalHead(ctx, J.head, flipDirection);

      // 8. Draw high-energy biological radiant rings around deep PELVIC FLOOR center to represent active Kegel squeeze!
      if (isSqueeze && intensity > 0.05) {
        ctx.save();
        const pulseRatio = 0.95 + Math.sin(Date.now() / 80) * 0.15 * intensity;
        ctx.shadowColor = 'rgba(239, 68, 68, 0.7)';
        ctx.shadowBlur = 30 * pulseRatio;
        ctx.strokeStyle = '#ff3131';
        ctx.lineWidth = 4;
        
        ctx.beginPath();
        ctx.arc(J.pelvicFloor.x, J.pelvicFloor.y, 14 + (intensity * 12), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(249, 115, 22, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(J.pelvicFloor.x, J.pelvicFloor.y, 25 + (intensity * 18 * pulseRatio), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 9. Comforting biological ripples for calming STRETCH poses
      if (isStretch) {
        ctx.save();
        const pulseRatio = 1.0 + Math.sin(Date.now() / 150) * 0.1 * intensity;
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.45)';
        ctx.lineWidth = 3;
        ctx.shadowColor = 'rgba(14, 165, 233, 0.35)';
        ctx.shadowBlur = 15;
        
        ctx.beginPath();
        ctx.arc(J.pelvicFloor.x, J.pelvicFloor.y, 18 + (intensity * 10 * pulseRatio), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };

    const renderLoop = () => {
      drawAnatomyDiagram();
      animationRef.current = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [poseName, isResting, timeLeft]);

  return (
    <div className="relative w-full h-full bg-[#f8fafc] select-none rounded-xl overflow-hidden shadow-sm border border-slate-100">
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-crosshair"
        id="anatomy-canvas"
      />
    </div>
  );
}
