// World Map Component - Interactive healing map
import { motion } from 'framer-motion';
import { WorldZone } from '../lib/gameState';

interface WorldMapProps {
  zones: WorldZone[];
  playerLevel: number;
  onZoneSelect: (zone: WorldZone) => void;
  selectedZone: WorldZone | null;
}

export default function WorldMap({ zones, playerLevel, onZoneSelect, selectedZone }: WorldMapProps) {
  const getZoneStatus = (zone: WorldZone) => {
    if (zone.healed) return 'healed';
    if (playerLevel >= zone.requiredLevel) return 'available';
    return 'locked';
  };

  const getZoneColors = (status: string, zoneIcon?: string) => {
    switch (status) {
      case 'healed':
        return {
          bg: 'from-emerald-600/40 to-teal-600/40',
          border: 'border-emerald-400/50',
          glow: 'shadow-emerald-500/30',
          text: 'text-emerald-300',
          icon: '✨',
        };
      case 'available':
        return {
          bg: 'from-purple-600/30 to-indigo-600/30',
          border: 'border-purple-400/50',
          glow: 'shadow-purple-500/30',
          text: 'text-purple-200',
          icon: zoneIcon || '📍',
        };
      default:
        return {
          bg: 'from-slate-700/30 to-slate-800/30',
          border: 'border-slate-600/50',
          glow: '',
          text: 'text-slate-500',
          icon: '🔒',
        };
    }
  };

  // Position zones in a path layout
  const zonePositions = [
    { top: '10%', left: '50%' },   // Crystal Garden
    { top: '35%', left: '20%' },   // Whispering Forest
    { top: '35%', left: '80%' },   // Starfall Springs
    { top: '65%', left: '35%' },   // Shadow Peak
    { top: '85%', left: '65%' },   // Eternal Sanctuary
  ];

  return (
    <div className="relative w-full h-[500px] md:h-[600px]">
      {/* Background gradient representing world state */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900">
        {/* Animated background particles effect */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(139,92,246,0.3),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(99,102,241,0.2),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_90%,rgba(16,185,129,0.15),transparent_40%)]" />
        </div>
        
        {/* Path lines connecting zones */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path 
            d="M50,15 Q35,25 20,38 Q27,52 38,68 Q52,77 68,88" 
            stroke="url(#pathGradient)" 
            strokeWidth="0.5" 
            fill="none"
            strokeDasharray="2,2"
          />
          <path 
            d="M50,15 Q65,25 80,38 Q72,52 65,68 Q67,78 68,88" 
            stroke="url(#pathGradient)" 
            strokeWidth="0.5" 
            fill="none"
            strokeDasharray="2,2"
          />
        </svg>
      </div>
      
      {/* Zone nodes */}
      {zones.map((zone, index) => {
        const status = getZoneStatus(zone);
        const colors = getZoneColors(status, zone.icon);
        const position = zonePositions[index];
        const isSelected = selectedZone?.id === zone.id;
        
        return (
          <motion.div
            key={zone.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.1, type: 'spring' }}
            style={{ position: 'absolute', top: position.top, left: position.left, transform: 'translate(-50%, -50%)' }}
            className="cursor-pointer"
            onClick={() => status !== 'locked' && onZoneSelect(zone)}
            whileHover={{ scale: status !== 'locked' ? 1.1 : 1 }}
            whileTap={{ scale: status !== 'locked' ? 0.95 : 1 }}
          >
            {/* Outer glow for healed/selected */}
            {(status === 'healed' || isSelected) && (
              <motion.div
                className={`absolute inset-0 -m-4 rounded-full ${colors.glow} blur-xl`}
                animate={{ opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
            
            {/* Zone node */}
            <div
              className={`relative w-20 h-20 md:w-24 md:h-24 rounded-full flex flex-col items-center justify-center border-2 transition-all duration-300 ${
                `bg-gradient-to-br ${colors.bg} ${colors.border}`
              } ${isSelected ? 'ring-2 ring-white/50 ring-offset-2 ring-offset-transparent' : ''} ${
                status === 'locked' ? 'opacity-60 cursor-not-allowed' : ''
              }`}
              style={{ boxShadow: status === 'healed' ? '0 0 30px rgba(16, 185, 129, 0.3)' : undefined }}
            >
              <span className="text-2xl md:text-3xl">{colors.icon}</span>
              
              {/* Progress ring for available but not healed */}
              {status === 'available' && zone.healingProgress > 0 && (
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke="rgba(139,92,246,0.3)"
                    strokeWidth="3"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke="#a78bfa"
                    strokeWidth="3"
                    strokeDasharray={`${zone.healingProgress * 2.83} 283`}
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
            
            {/* Zone name label */}
            <div className={`absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs md:text-sm font-medium ${colors.text}`}>
              {zone.name}
            </div>
            
            {/* Level requirement for locked */}
            {status === 'locked' && (
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs text-slate-500 whitespace-nowrap">
                Lv.{zone.requiredLevel}
              </div>
            )}
          </motion.div>
        );
      })}
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 flex gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-emerald-500/50 border border-emerald-400/50" />
          <span className="text-emerald-300">Healed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-purple-500/50 border border-purple-400/50" />
          <span className="text-purple-300">Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-slate-500/50 border border-slate-400/50" />
          <span className="text-slate-400">Locked</span>
        </div>
      </div>
    </div>
  );
}
