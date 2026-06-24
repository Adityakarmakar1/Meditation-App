// Zone Detail Component - Shows selected zone info
import { motion, AnimatePresence } from 'framer-motion';
import { WorldZone } from '../lib/gameState';

interface ZoneDetailProps {
  zone: WorldZone | null;
  onClose: () => void;
}

export default function ZoneDetail({ zone, onClose }: ZoneDetailProps) {
  if (!zone) return null;

  const isHealed = zone.healed;
  const progressPercent = zone.healingProgress;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -20, height: 0 }}
        className="mt-6 p-6 bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl rounded-2xl border border-purple-500/20"
      >
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{zone.icon}</span>
            <div>
              <h3 className="text-xl font-bold text-white">{zone.name}</h3>
              {!isHealed && (
                <p className="text-sm text-purple-300">Requires Level {zone.requiredLevel}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors text-xl"
          >
            ✕
          </button>
        </div>
        
        <p className="text-slate-300 mb-4 leading-relaxed">{zone.description}</p>
        
        {/* Progress section */}
        {!isHealed ? (
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-purple-300">Healing Progress</span>
              <span className="text-white font-medium">{progressPercent}%</span>
            </div>
            <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            <p className="text-xs text-slate-400">
              Meditate {zone.requiredMeditations} times to fully heal this zone
            </p>
            
            {/* Rewards preview */}
            <div className="flex gap-4 pt-2 mt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5 text-yellow-400">
                <span>⭐</span>
                <span className="text-sm font-medium">+{zone.reward.xp} XP</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <span>🪙</span>
                <span className="text-sm font-medium">+{zone.reward.coins} Coins</span>
              </div>
            </div>
          </div>
        ) : (
          /* Healed state */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl p-4 border border-emerald-500/30"
          >
            <div className="flex items-center gap-2 text-emerald-300 mb-2">
              <span className="text-xl">✨</span>
              <span className="font-semibold">Zone Healed!</span>
            </div>
            <p className="text-sm text-emerald-200/80">
              This area has been restored to its former glory. The light of your meditation shines here eternally.
            </p>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
