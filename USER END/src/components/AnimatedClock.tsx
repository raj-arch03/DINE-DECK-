// src/components/AnimatedClock.tsx

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AnimatedClockProps {
  durationMinutes: number;
  progress: number; // A value from 0 to 1, representing elapsed progress
}

export const AnimatedClock: React.FC<AnimatedClockProps> = ({ durationMinutes, progress }) => {
  const timeRemainingSeconds = (1 - progress) * durationMinutes * 60;

  // Ensure we don't display negative time if progress overshoots
  const minutes = String(Math.max(0, Math.floor(timeRemainingSeconds / 60))).padStart(2, '0');
  const seconds = String(Math.max(0, Math.floor(timeRemainingSeconds % 60))).padStart(2, '0');

  const size = 128; // Corresponds to w-32 and h-32
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // progress is elapsed time (0 -> 1). We want the circle to deplete.
  // strokeDashoffset: 0 is a full circle.
  // strokeDashoffset: circumference is an empty circle.
  const strokeDashoffset = progress * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255, 193, 7, 0.15)" // amber-400/15
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#countdown-gradient)"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        />
        <defs>
          <linearGradient id="countdown-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" /> {/* amber-500 */}
            <stop offset="100%" stopColor="#d97706" /> {/* orange-600 */}
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-white font-mono text-4xl tracking-tighter flex items-center">
          <AnimatePresence mode="popLayout">
            <motion.span key={minutes} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.2 }}>{minutes}</motion.span>
          </AnimatePresence>
          <span className="animate-pulse mx-0.5">:</span>
          <AnimatePresence mode="popLayout">
            <motion.span key={seconds} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.2 }}>{seconds}</motion.span>
          </AnimatePresence>
        </div>
        <div className="text-amber-200/50 text-xs uppercase tracking-widest mt-1">
          Mins Left
        </div>
      </div>
    </div>
  );
};