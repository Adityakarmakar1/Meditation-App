// Breathing Circle Component - Animated guide for meditation
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BreathingCircleProps {
  isActive: boolean;
  phase: 'inhale' | 'hold' | 'exhale' | 'idle';
  onPhaseChange?: (phase: 'inhale' | 'hold' | 'exhale' | 'idle') => void;
}

export default function BreathingCircle({ isActive, phase, onPhaseChange }: BreathingCircleProps) {
  const [currentPhase, setCurrentPhase] = useState<'inhale' | 'hold' | 'exhale' | 'idle'>('idle');
  const [phaseText, setPhaseText] = useState('Ready');

  const phases: Array<{ name: 'inhale' | 'hold' | 'exhale'; text: string; duration: number }> = [
    { name: 'inhale', text: 'Breathe In', duration: 4000 },
    { name: 'hold', text: 'Hold', duration: 4000 },
    { name: 'exhale', text: 'Breathe Out', duration: 4000 },
  ];

  const runBreathingCycle = useCallback(() => {
    let phaseIndex = 0;
    
    const runPhase = () => {
      if (!isActive) {
        setCurrentPhase('idle');
        setPhaseText('Pause');
        onPhaseChange?.('idle');
        return;
      }

      const current = phases[phaseIndex % phases.length];
      setCurrentPhase(current.name);
      setPhaseText(current.text);
      onPhaseChange?.(current.name);
      
      phaseIndex++;
      setTimeout(runPhase, current.duration);
    };

    runPhase();
  }, [isActive, onPhaseChange]);

  useEffect(() => {
    if (isActive) {
      runBreathingCycle();
    } else {
      setCurrentPhase('idle');
      setPhaseText(isActive ? 'Breathe In' : 'Ready');
    }
  }, [isActive, runBreathingCycle]);

  const getScale = () => {
    switch (currentPhase) {
      case 'inhale': return 1.5;
      case 'hold': return 1.5;
      case 'exhale': return 1;
      case 'idle': return 1;
      default: return 1;
    }
  };

  const getColor = () => {
    switch (currentPhase) {
      case 'inhale': return { main: '#a78bfa', glow: 'rgba(167, 139, 250, 0.4)' };
      case 'hold': return { main: '#c4b5fd', glow: 'rgba(196, 181, 253, 0.5)' };
      case 'exhale': return { main: '#818cf8', glow: 'rgba(129, 140, 248, 0.4)' };
      default: return { main: '#6366f1', glow: 'rgba(99, 102, 241, 0.3)' };
    }
  };

  const colors = getColor();

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer rings */}
      <div className="absolute w-64 h-64 md:w-80 md:h-80 rounded-full border border-purple-500/20" />
      <div className="absolute w-56 h-56 md:w-72 md:h-72 rounded-full border border-purple-400/15" />
      <div className="absolute w-48 h-48 md:w-64 md:h-64 rounded-full border border-indigo-500/10" />
      
      {/* Main breathing circle */}
      <motion.div
        className="relative flex items-center justify-center"
        animate={{ scale: getScale() }}
        transition={{
          duration: 4,
          ease: 'easeInOut',
        }}
      >
        {/* Glow effect */}
        <motion.div
          className="absolute w-32 h-32 md:w-44 md:h-44 rounded-full blur-xl"
          style={{ backgroundColor: colors.glow }}
          animate={{ scale: getScale() }}
          transition={{ duration: 4, ease: 'easeInOut' }}
        />
        
        {/* Main circle */}
        <motion.div
          className="relative w-28 h-28 md:w-40 md:h-40 rounded-full flex items-center justify-center"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${colors.main}, #4c1d95)`,
            boxShadow: `0 0 60px ${colors.glow}, inset 0 0 30px rgba(255,255,255,0.1)`,
          }}
          animate={{ scale: getScale() }}
          transition={{ duration: 4, ease: 'easeInOut' }}
        >
          {/* Inner highlight */}
          <div className="absolute w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-white/20 to-transparent" />
          
          {/* Center icon/text */}
          <AnimatePresence mode="wait">
            <motion.span
              key={phaseText}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-white font-medium text-sm md:text-base z-10 text-center px-2"
            >
              {phaseText}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Orbiting particles */}
      {isActive && (
        <>
          {[0, 90, 180, 270].map((angle) => (
            <motion.div
              key={angle}
              className="absolute w-2 h-2 rounded-full bg-purple-400"
              style={{
                boxShadow: '0 0 10px #a78bfa',
              }}
              animate={{
                rotate: angle,
                x: Math.cos((angle * Math.PI) / 180) * (getScale() * 100),
                y: Math.sin((angle * Math.PI) / 180) * (getScale() * 100),
              }}
              transition={{
                rotate: { duration: 0 },
                x: { duration: 4, ease: 'easeInOut', repeat: Infinity },
                y: { duration: 4, ease: 'easeInOut', repeat: Infinity },
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}
