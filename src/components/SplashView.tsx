import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Activity } from 'lucide-react';

interface SplashViewProps {
  onComplete: () => void;
}

export default function SplashView({ onComplete }: SplashViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500); // 2.5 seconds to feel premium

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = 300);
    let height = (canvas.height = 300);
    let pulse = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      pulse += 0.05;
      const scale = 1 + Math.sin(pulse) * 0.08;

      // Draw elegant medical pelvic model center abstractly
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(scale, scale);

      // Spine & Hip outline
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      // Hip bone arcs
      ctx.arc(-35, -15, 25, Math.PI, 0, false);
      ctx.arc(35, -15, 25, Math.PI, 0, false);
      ctx.stroke();

      // Lower tail bone
      ctx.beginPath();
      ctx.moveTo(0, -35);
      ctx.lineTo(0, 30);
      ctx.stroke();

      // Core pelvic floor target (BC & PC Muscle) glowing beautifully in Mint/Red hybrid
      ctx.shadowColor = 'rgba(16, 185, 129, 0.4)';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#10b981'; // Mint
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.bezierCurveTo(-25, 0, -25, 15, 0, 30);
      ctx.bezierCurveTo(25, 15, 25, 0, 0, -10);
      ctx.fill();

      // Spine column dots
      ctx.fillStyle = '#cbd5e1';
      for (let y = -70; y < -35; y += 12) {
        ctx.beginPath();
        ctx.arc(0, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(animId);
    };
  }, [onComplete]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-between bg-white text-neutral-900 p-8 select-none">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        {/* Pulsing visual core */}
        <div className="relative w-72 h-72 flex items-center justify-center">
          <canvas ref={canvasRef} className="w-full h-full" />
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.05 }}
            transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }}
            className="absolute w-48 h-48 rounded-full bg-emerald-500"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="space-y-3 mt-6"
        >
          <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase">
            <Activity className="w-3.5 h-3.5" />
            ৩ডি অ্যানাটমি ভিত্তিক থেরাপি
          </div>
          
          <h1 id="splash-title" className="text-3xl font-extrabold tracking-tight text-neutral-900">
            আমার ডেইলি কেগেল
          </h1>
          
          <p id="splash-subtitle" className="text-sm text-neutral-500 max-w-xs mx-auto">
            রক্ত সঞ্চালন বৃদ্ধি এবং শ্রোণীচক্রের পেশী নিয়ন্ত্রণের ব্যক্তিগত বৈজ্ঞানিক গাইড
          </p>
        </motion.div>
      </div>

      <div className="w-full max-w-xs mt-auto space-y-4">
        {/* Linear Loading bar */}
        <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.2, ease: "easeInOut" }}
            className="bg-emerald-500 h-full rounded-full"
          />
        </div>
        
        <p className="text-[11px] text-neutral-400 font-mono tracking-widest uppercase text-center">
          সম্পূর্ণ অফলাইন ও ১০০% নিরাপদ সেশন
        </p>
      </div>
    </div>
  );
}
