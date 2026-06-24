// Meditation Timer Component - Core meditation session UI
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BreathingCircle from './BreathingCircle';
import { audioEngine } from '../lib/audioEngine';
import { calculateMeditationReward } from '../lib/gameState';
import { GameState, Player } from '../lib/gameState';

interface MeditationTimerProps {
  onComplete: (minutes: number, rewards: { xp: number; coins: number }) => void;
  gameState: GameState;
}

const DURATION_OPTIONS = [3, 5, 10, 15, 20, 30];

export default function MeditationTimer({ onComplete, gameState }: MeditationTimerProps) {
  const [selectedDuration, setSelectedDuration] = useState(5);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'idle'>('idle');
  const [showComplete, setShowComplete] = useState(false);
  const [rewards, setRewards] = useState<{ xp: number; coins: number } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);

  // Calculate active boost multipliers
  const getMultipliers = () => {
    let xpMult = 1;
    let coinMult = 1;
    
    gameState.inventory.forEach(item => {
      if (item.equipped && item.owned) {
        if (item.id === 'crystal-amulet') xpMult += 0.1;
        if (item.id === 'ancient-tome') coinMult += 0.15;
      }
    });
    
    return { xpMultiplier: xpMult, coinMultiplier: coinMult };
  };

  const startSession = useCallback(() => {
    const totalSeconds = selectedDuration * 60;
    setTimeRemaining(totalSeconds);
    setIsRunning(true);
    setIsPaused(false);
    setShowComplete(false);
    startTimeRef.current = Date.now();
    pausedTimeRef.current = 0;
    
    // Start audio
    if (gameState.settings.soundEnabled) {
      audioEngine.playMeditationBackground();
      audioEngine.playBreathingGuide(8);
    }
  }, [selectedDuration, gameState.settings.soundEnabled]);

  const pauseSession = useCallback(() => {
    setIsPaused(true);
    pausedTimeRef.current = Date.now();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    audioEngine.stopAll();
  }, []);

  const resumeSession = useCallback(() => {
    setIsPaused(false);
    const pauseDuration = Date.now() - pausedTimeRef.current;
    startTimeRef.current += pauseDuration;
    
    if (gameState.settings.soundEnabled) {
      audioEngine.playMeditationBackground();
      audioEngine.playBreathingGuide(8);
    }
  }, [gameState.settings.soundEnabled]);

  const endSessionEarly = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    audioEngine.stopAll();
    
    const elapsed = selectedDuration * 60 - timeRemaining;
    const minutes = Math.ceil(elapsed / 60);
    const calculatedRewards = calculateMeditationReward(Math.max(1, minutes), getMultipliers());
    
    setRewards(calculatedRewards);
    setShowComplete(true);
    setIsRunning(false);
    
    if (gameState.settings.soundEnabled) {
      audioEngine.playSessionComplete();
    }
  }, [timeRemaining, selectedDuration, getMultipliers, gameState.settings.soundEnabled]);

  useEffect(() => {
    if (isRunning && !isPaused && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Session complete!
            if (intervalRef.current) clearInterval(intervalRef.current);
            audioEngine.stopAll();
            
            const minutes = selectedDuration;
            const calculatedRewards = calculateMeditationReward(minutes, getMultipliers());
            
            setRewards(calculatedRewards);
            setShowComplete(true);
            setIsRunning(false);
            
            if (gameState.settings.soundEnabled) {
              audioEngine.playSessionComplete();
            }
            
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isPaused, selectedDuration, getMultipliers, gameState.settings.soundEnabled]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isRunning ? ((selectedDuration * 60 - timeRemaining) / (selectedDuration * 60)) * 100 : 0;

  const claimRewards = () => {
    if (rewards) {
      const minutes = selectedDuration;
      onComplete(minutes, rewards);
      setShowComplete(false);
      setRewards(null);
      setIsRunning(false);
      setTimeRemaining(0);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      {!isRunning ? (
        /* Duration Selection */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-8"
        >
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Choose Your Session</h2>
            <p className="text-purple-300/70">Select meditation duration</p>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            {DURATION_OPTIONS.map((duration) => (
              <motion.button
                key={duration}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedDuration(duration)}
                className={`py-4 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  selectedDuration === duration
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-white/5 text-purple-200 hover:bg-white/10 border border-purple-500/20'
                }`}
              >
                {duration} min
              </motion.button>
            ))}
          </div>
          
          {/* Boost indicators */}
          {(getMultipliers().xpMultiplier > 1 || getMultipliers().coinMultiplier > 1) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex justify-center gap-4 text-sm"
            >
              {getMultipliers().xpMultiplier > 1 && (
                <span className="text-yellow-400">+{Math.round((getMultipliers().xpMultiplier - 1) * 100)}% XP</span>
              )}
              {getMultipliers().coinMultiplier > 1 && (
                <span className="text-emerald-400">+{Math.round((getMultipliers().coinMultiplier - 1) * 100)}% Coins</span>
              )}
            </motion.div>
          )}
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startSession}
            className="px-12 py-4 bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 text-white font-bold text-lg rounded-2xl shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-300"
          >
            ✨ Begin Journey
          </motion.button>
        </motion.div>
      ) : (
        /* Active Session */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-6"
        >
          {/* Timer Display */}
          <motion.div
            key={timeRemaining}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            className="text-6xl md:text-7xl font-bold text-white tracking-wider font-mono"
          >
            {formatTime(timeRemaining)}
          </motion.div>
          
          {/* Progress bar */}
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-indigo-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          
          {/* Breathing Circle */}
          <BreathingCircle isActive={!isPaused} phase={phase} onPhaseChange={setPhase} />
          
          {/* Controls */}
          <div className="flex justify-center gap-4 pt-4">
            {!isPaused ? (
              <>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={pauseSession}
                  className="px-8 py-3 bg-white/10 text-white rounded-xl border border-white/20 hover:bg-white/20 transition-all"
                >
                  ⏸ Pause
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={endSessionEarly}
                  className="px-8 py-3 bg-red-500/20 text-red-300 rounded-xl border border-red-500/30 hover:bg-red-500/30 transition-all"
                >
                  ✓ Complete Early
                </motion.button>
              </>
            ) : (
              <>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resumeSession}
                  className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl shadow-lg"
                >
                  ▶ Resume
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={endSessionEarly}
                  className="px-8 py-3 bg-white/10 text-white rounded-xl border border-white/20 hover:bg-white/20 transition-all"
                >
                  ✓ Finish
                </motion.button>
              </>
            )}
          </div>
        </motion.div>
      )}
      
      {/* Completion Modal */}
      <AnimatePresence>
        {showComplete && rewards && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-3xl p-8 max-w-sm w-full border border-purple-500/30 shadow-2xl shadow-purple-500/20 text-center space-y-6"
            >
              <div className="text-6xl">🌟</div>
              <h3 className="text-2xl font-bold text-white">Journey Complete!</h3>
              <p className="text-purple-300">You've gathered spiritual energy from your meditation.</p>
              
              <div className="flex justify-center gap-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-400">+{rewards.xp}</div>
                  <div className="text-sm text-purple-300">Experience</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-emerald-400">+{rewards.coins}</div>
                  <div className="text-sm text-purple-300">Coins</div>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={claimRewards}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-purple-500/30"
              >
                Claim Rewards
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
