// Character Stats Component - Player progression display
import { motion } from 'framer-motion';
import { Player } from '../lib/gameState';
import { calculateXPForLevel } from '../lib/gameState';

interface CharacterStatsProps {
  player: Player;
}

const TITLES = [
  { level: 1, title: 'Awakened One', icon: '🌱' },
  { level: 3, title: 'Mind Wanderer', icon: '🍃' },
  { level: 5, title: 'Inner Seeker', icon: '🔮' },
  { level: 8, title: 'Sage Apprentice', icon: '⭐' },
  { level: 12, title: 'Spirit Healer', icon: '💫' },
  { level: 15, title: 'Enlightened One', icon: '🌟' },
  { level: 20, title: 'Cosmic Meditator', icon: '🌌' },
];

export default function CharacterStats({ player }: CharacterStatsProps) {
  const currentTitle = [...TITLES].reverse().find(t => player.level >= t.level) || TITLES[0];
  const xpProgress = (player.xp / player.xpToNextLevel) * 100;
  const totalXPForNextLevel = calculateXPForLevel(player.level + 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6 space-y-5"
    >
      {/* Header with avatar and name */}
      <div className="flex items-center gap-4">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 5 }}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-3xl shadow-lg shadow-purple-500/30"
        >
          {player.avatar}
        </motion.div>
        <div>
          <h3 className="text-lg font-bold text-white">{player.name}</h3>
          <div className="flex items-center gap-2">
            <span>{currentTitle.icon}</span>
            <span className="text-sm text-purple-300">{currentTitle.title}</span>
          </div>
        </div>
      </div>
      
      {/* Level and XP Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-yellow-400 font-bold text-lg">Lv.{player.level}</span>
            <span className="text-xs text-slate-400">Seeker</span>
          </div>
          <span className="text-sm text-purple-300">
            {player.xp} / {player.xpToNextLevel} XP
          </span>
        </div>
        
        <div className="w-full h-3 bg-slate-700/80 rounded-full overflow-hidden relative">
          <motion.div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${xpProgress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
          {/* Shine effect */}
          <motion.div
            className="absolute inset-y-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            style={{ width: '50%' }}
          />
        </div>
        <p className="text-xs text-slate-500 text-right">
          Next level: {totalXPForNextLevel} total XP needed
        </p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard icon="🪙" value={player.coins.toString()} label="Coins" color="emerald" />
        <StatCard icon="⏱️" value={`${player.totalMeditationMinutes}`} label="Minutes" color="blue" />
        <StatCard icon="🔥" value={`${player.streak}`} label="Day Streak" color="orange" />
      </div>
      
      {/* Quick achievements */}
      <div className="pt-3 border-t border-white/10">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Total Sessions</span>
          <span className="text-white font-medium">{player.totalMeditationMinutes > 0 ? Math.floor(player.totalMeditationMinutes / 5) : 0} completed</span>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon, value, label, color }: { icon: string; value: string; label: string; color: 'emerald' | 'blue' | 'orange' }) {
  const colorClasses = {
    emerald: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/20 text-emerald-300',
    blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/20 text-blue-300',
    orange: 'from-orange-500/20 to-orange-600/10 border-orange-500/20 text-orange-300',
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} rounded-xl p-3 text-center border`}>
      <div className="text-xl mb-1">{icon}</div>
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="text-xs opacity-70">{label}</div>
    </div>
  );
}
