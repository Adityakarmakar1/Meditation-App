// MindQuest - Meditation RPG App
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ParticleField from './components/ParticleField';
import CharacterStats from './components/CharacterStats';
import MeditationTimer from './components/MeditationTimer';
import WorldMap from './components/WorldMap';
import ZoneDetail from './components/ZoneDetail';
import StoryView from './components/StoryView';
import ShopView from './components/ShopView';
import { audioEngine } from './lib/audioEngine';
import {
  GameState,
  loadGameState,
  saveGameState,
  calculateXPForLevel,
  WorldZone,
} from './lib/gameState';

type Page = 'home' | 'meditate' | 'world' | 'story' | 'shop';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(loadGameState);
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedZone, setSelectedZone] = useState<WorldZone | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState(0);
  const [showRewards, setShowRewards] = useState(false);
  const [lastRewards, setLastRewards] = useState<{ xp: number; coins: number } | null>(null);
  const [isFirstVisit, setIsFirstVisit] = useState(() => !localStorage.getItem('mindquest-visited'));

  // Save game state whenever it changes
  useEffect(() => {
    saveGameState(gameState);
  }, [gameState]);

  // Mark as visited
  useEffect(() => {
    if (isFirstVisit) {
      localStorage.setItem('mindquest-visited', 'true');
    }
  }, [isFirstVisit]);

  // Handle meditation completion
  const handleMeditationComplete = useCallback((minutes: number, rewards: { xp: number; coins: number }) => {
    setGameState(prev => {
      const newState = { ...prev };
      let newPlayer = { ...newState.player };
      
      // Update streak
      const today = new Date().toDateString();
      if (newPlayer.lastMeditationDate !== today) {
        if (newPlayer.lastMeditationDate === new Date(Date.now() - 86400000).toDateString()) {
          newPlayer.streak += 1;
        } else {
          newPlayer.streak = 1;
        }
        newPlayer.lastMeditationDate = today;
      }
      
      // Add XP and check for level up
      const oldLevel = newPlayer.level;
      newPlayer.xp += rewards.xp;
      newPlayer.coins += rewards.coins;
      newPlayer.totalMeditationMinutes += minutes;
      newState.totalSessions += 1;
      
      // Level up logic
      while (newPlayer.xp >= newPlayer.xpToNextLevel) {
        newPlayer.xp -= newPlayer.xpToNextLevel;
        newPlayer.level += 1;
        newPlayer.xpToNextLevel = calculateXPForLevel(newPlayer.level + 1);
      }
      
      // Check for level up
      if (newPlayer.level > oldLevel) {
        setNewLevel(newPlayer.level);
        setShowLevelUp(true);
        setTimeout(() => setShowLevelUp(false), 3000);
        
        if (prev.settings.soundEnabled) {
          audioEngine.playLevelUp();
        }
      }
      
      newState.player = newPlayer;

      // Update zone healing progress
      const updatedZones = [...newState.worldZones];
      updatedZones.forEach(zone => {
        if (!zone.healed && newPlayer.level >= zone.requiredLevel) {
          zone.healingProgress = Math.min(100, zone.healingProgress + Math.floor(100 / zone.requiredMeditations));
          
          if (zone.healingProgress >= 100) {
            zone.healed = true;
            zone.healingProgress = 100;
            
            // Unlock story chapter
            const chapterIndex = newState.storyChapters.findIndex(c => c.requiredZoneId === zone.id);
            if (chapterIndex !== -1) {
              newState.storyChapters[chapterIndex].unlocked = true;
            }
            
            if (prev.settings.soundEnabled) {
              audioEngine.playZoneHeal();
            }
          }
        }
      });
      
      newState.worldZones = updatedZones;

      // Update quests
      const updatedQuests = [...newState.quests];
      updatedQuests.forEach(quest => {
        if (!quest.completed) {
          switch (quest.id) {
            case 'first-meditation':
              quest.progress = Math.min(quest.target, quest.progress + 1);
              break;
            case 'daily-practice':
              quest.progress = Math.min(quest.target, quest.progress + minutes);
              break;
            case 'streak-warrior':
              quest.progress = Math.min(quest.target, newPlayer.streak);
              break;
            case 'hour-of-power':
              quest.progress = Math.min(quest.target, newPlayer.totalMeditationMinutes);
              break;
            case 'healer-path':
              quest.progress = updatedZones.filter(z => z.healed).length;
              break;
          }
          
          if (quest.progress >= quest.target) {
            quest.completed = true;
            newPlayer.coins += quest.reward.coins;
            newPlayer.xp += quest.reward.xp;
            
            if (quest.reward.item) {
              const itemIndex = newState.inventory.findIndex(i => i.id === quest.reward.item);
              if (itemIndex !== -1) {
                newState.inventory[itemIndex].owned = true;
              }
            }
          }
        }
      });
      
      newState.quests = updatedQuests;
      
      return newState;
    });
    
    setLastRewards(rewards);
    setShowRewards(true);
    setTimeout(() => setShowRewards(false), 2000);
    
    setCurrentPage('home');
  }, []);

  // Handle buying items
  const handleBuyItem = useCallback((itemId: string) => {
    setGameState(prev => {
      const shopItems = [
        { id: 'crystal-amulet', price: 150 },
        { id: 'moonlight-cloak', price: 200 },
        { id: 'ancient-tome', price: 350 },
        { id: 'golden-lotus', price: 750 },
      ];
      const shopItem = shopItems.find(i => i.id === itemId);
      
      if (!shopItem || prev.player.coins < shopItem.price) return prev;
      
      const newState = { ...prev };
      newState.player = { ...newState.player, coins: newState.player.coins - shopItem.price };
      
      const itemIndex = newState.inventory.findIndex(i => i.id === itemId);
      if (itemIndex !== -1) {
        newState.inventory[itemIndex].owned = true;
      }
      
      return newState;
    });
  }, []);

  // Handle equipping items
  const handleEquipItem = useCallback((itemId: string) => {
    setGameState(prev => {
      const newState = { ...prev };
      const itemType = newState.inventory.find(i => i.id === itemId)?.type;
      
      // Unequip same type items
      newState.inventory = newState.inventory.map(item => {
        if (item.type === itemType && item.id !== itemId) {
          return { ...item, equipped: false };
        }
        if (item.id === itemId) {
          return { ...item, equipped: true };
        }
        return item;
      });
      
      return newState;
    });
  }, []);

  // Handle marking story as read
  const handleMarkRead = useCallback((chapterId: number) => {
    setGameState(prev => {
      const newState = { ...prev };
      const chapterIndex = newState.storyChapters.findIndex(c => c.id === chapterId);
      if (chapterIndex !== -1) {
        newState.storyChapters[chapterIndex].read = true;
        // Bonus XP for reading
        newState.player = {
          ...newState.player,
          xp: newState.player.xp + 25,
        };
      }
      return newState;
    });
  }, []);

  // Navigation items
  const navItems: Array<{ page: Page; icon: string; label: string }> = [
    { page: 'home', icon: '🏠', label: 'Home' },
    { page: 'meditate', icon: '🧘', label: 'Meditate' },
    { page: 'world', icon: '🗺️', label: 'World' },
    { page: 'story', icon: '📖', label: 'Story' },
    { page: 'shop', icon: '🏪', label: 'Shop' },
  ];

  // First visit intro overlay
  if (isFirstVisit) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
        <ParticleField count={60} colors={['#a78bfa', '#818cf8', '#c4b5fd']} />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-lg w-full text-center space-y-8"
        >
          {/* Logo */}
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="text-7xl mb-4">⚔️</div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-violet-300 to-indigo-400 bg-clip-text text-transparent">
              MindQuest
            </h1>
            <p className="text-lg text-purple-300 mt-2">A Meditation Adventure</p>
          </motion.div>
          
          {/* Intro text */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20 text-left space-y-4"
          >
            <p className="text-slate-300 leading-relaxed">
              Welcome, <span className="text-purple-300 font-semibold">Seeker</span>.
            </p>
            <p className="text-slate-300 leading-relaxed">
              You have entered a world consumed by darkness. The only way to restore light is through the ancient practice of meditation.
            </p>
            <p className="text-slate-300 leading-relaxed">
              Each session will earn you <span className="text-yellow-400">experience</span>,{' '}
              <span className="text-emerald-400">coins</span>, and heal parts of this broken realm.
            </p>
            <div className="flex gap-3 pt-2 flex-wrap">
              <span className="px-3 py-1 bg-purple-500/20 rounded-full text-sm text-purple-300">✨ Level Up</span>
              <span className="px-3 py-1 bg-emerald-500/20 rounded-full text-sm text-emerald-300">🗺️ Heal Zones</span>
              <span className="px-3 py-1 bg-yellow-500/20 rounded-full text-sm text-yellow-300">📖 Unlock Story</span>
            </div>
          </motion.div>
          
          {/* Start button */}
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsFirstVisit(false)}
            className="px-12 py-4 bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 text-white font-bold text-xl rounded-2xl shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-300"
          >
            Begin Your Journey ✨
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-purple-950 to-slate-950 relative overflow-hidden">
      {/* Background particles */}
      <ParticleField 
        count={currentPage === 'meditate' ? 40 : 70} 
        colors={
          currentPage === 'meditate' 
            ? ['#a78bfa', '#818cf8', '#c4b5fd']
            : ['#a78bfa', '#818cf8', '#c4b5fd', '#f0abfc']
        }
        speed={{ min: 0.15, max: 0.5 }}
      />
      
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-900/5 rounded-full blur-[150px]" />
      </div>
      
      {/* Main content */}
      <div className="relative z-10 pb-24 md:pb-8">
        {/* Header */}
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/70 border-b border-purple-500/10">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
            <motion.div 
              whileHover={{ rotate: 10 }}
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => setCurrentPage('home')}
            >
              <span className="text-2xl">⚔️</span>
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
                MindQuest
              </h1>
            </motion.div>
            
            {/* Quick stats */}
            <div className="hidden sm:flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 text-yellow-400">
                <span>⭐</span>
                <span className="font-medium">Lv.{gameState.player.level}</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <span>🪙</span>
                <span className="font-medium">{gameState.player.coins}</span>
              </div>
              <div className="flex items-center gap-1.5 text-orange-400">
                <span>🔥</span>
                <span className="font-medium">{gameState.player.streak}</span>
              </div>
            </div>
          </div>
        </header>
        
        {/* Page content */}
        <main className="max-w-4xl mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
            {currentPage === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                {/* Hero section */}
                <div className="text-center py-8 space-y-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.2 }}
                    className="inline-block"
                  >
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-5xl shadow-2xl shadow-purple-500/30 mx-auto">
                      {gameState.player.avatar}
                    </div>
                  </motion.div>
                  <h2 className="text-3xl font-bold text-white">
                    Welcome back, {gameState.player.name}
                  </h2>
                  <p className="text-purple-300/70">
                    The world awaits your inner peace
                  </p>
                  
                  {/* Quick meditate CTA */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCurrentPage('meditate')}
                    className="mt-4 px-10 py-4 bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 text-white font-bold text-lg rounded-2xl shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-300 inline-flex items-center gap-2"
                  >
                    <span className="text-xl">🧘</span>
                    Begin Meditation
                  </motion.button>
                </div>
                
                {/* Character stats card */}
                <CharacterStats player={gameState.player} />
                
                {/* World progress summary */}
                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <span>🌍</span> World Progress
                  </h3>
                  <div className="space-y-3">
                    {gameState.worldZones.map(zone => (
                      <div key={zone.id} className="flex items-center gap-3">
                        <span className="text-xl">{zone.icon}</span>
                        <div className="flex-1">
                          <div className="flex justify-between text-sm mb-1">
                            <span className={zone.healed ? 'text-emerald-300' : gameState.player.level >= zone.requiredLevel ? 'text-purple-200' : 'text-slate-500'}>
                              {zone.name}
                            </span>
                            <span className={`text-xs ${zone.healed ? 'text-emerald-400' : 'text-slate-500'}`}>
                              {zone.healed ? 'Healed ✓' : `${zone.healingProgress}%`}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-700/60 rounded-full overflow-hidden">
                            <motion.div
                              className={`h-full rounded-full ${zone.healed ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-purple-500 to-indigo-500'}`}
                              style={{ width: `${zone.healingProgress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => setCurrentPage('world')}
                    className="mt-4 w-full py-2 text-sm text-purple-300 hover:text-white border border-purple-500/20 hover:border-purple-500/40 rounded-xl transition-all"
                  >
                    View Full World Map →
                  </button>
                </div>
                
                {/* Active quests preview */}
                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <span>⚡</span> Active Quests
                  </h3>
                  <div className="space-y-3">
                    {gameState.quests.filter(q => !q.completed).slice(0, 3).map(quest => (
                      <div key={quest.id} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-white">{quest.title}</p>
                          <p className="text-xs text-slate-400">{quest.description}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm text-purple-300">{quest.progress}/{quest.target}</span>
                          <div className="w-16 h-1.5 bg-slate-600 rounded-full mt-1 overflow-hidden">
                            <div 
                              className="h-full bg-purple-500 rounded-full" 
                              style={{ width: `${(quest.progress / quest.target) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            
            {currentPage === 'meditate' && (
              <motion.div
                key="meditate"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="py-8"
              >
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-white mb-2">🧘 Meditation Chamber</h2>
                  <p className="text-purple-300/70">Find stillness, gain power</p>
                </div>
                
                <MeditationTimer 
                  onComplete={handleMeditationComplete} 
                  gameState={gameState}
                />
              </motion.div>
            )}
            
            {currentPage === 'world' && (
              <motion.div
                key="world"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="text-center py-4">
                  <h2 className="text-3xl font-bold text-white mb-2">🗺️ The Broken Realm</h2>
                  <p className="text-purple-300/70">Heal zones through meditation</p>
                </div>
                
                <WorldMap
                  zones={gameState.worldZones}
                  playerLevel={gameState.player.level}
                  onZoneSelect={setSelectedZone}
                  selectedZone={selectedZone}
                />
                
                <ZoneDetail zone={selectedZone} onClose={() => setSelectedZone(null)} />
              </motion.div>
            )}
            
            {currentPage === 'story' && (
              <motion.div
                key="story"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="py-4"
              >
                <StoryView
                  chapters={gameState.storyChapters}
                  onMarkRead={handleMarkRead}
                />
              </motion.div>
            )}
            
            {currentPage === 'shop' && (
              <motion.div
                key="shop"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="py-4"
              >
                <ShopView
                  inventory={gameState.inventory}
                  player={gameState.player}
                  onBuyItem={handleBuyItem}
                  onEquipItem={handleEquipItem}
                  soundEnabled={gameState.settings.soundEnabled}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
      
      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:relative md:mt-auto">
        <div className="backdrop-blur-xl bg-slate-950/90 border-t border-purple-500/10 md:border-t-0 md:bg-transparent md:backdrop-blur-none">
          <div className="max-w-lg mx-auto flex justify-around py-2 md:py-4">
            {navItems.map(item => (
              <motion.button
                key={item.page}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(item.page)}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
                  currentPage === item.page
                    ? 'bg-purple-500/20 text-purple-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-xs font-medium hidden sm:block">{item.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </nav>
      
      {/* Level Up Modal */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', damping: 15 }}
              className="bg-gradient-to-b from-yellow-900/90 to-amber-900/90 rounded-3xl p-8 max-w-sm w-full border border-yellow-500/40 shadow-2xl shadow-yellow-500/30 text-center space-y-4"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 1 }}
                className="text-7xl"
              >
                🎉
              </motion.div>
              <h3 className="text-3xl font-bold text-yellow-300">LEVEL UP!</h3>
              <p className="text-yellow-100/80">You have reached level</p>
              <div className="text-6xl font-black text-white">{newLevel}</div>
              <p className="text-sm text-yellow-200/60">New powers await you...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Floating Rewards Toast */}
      <AnimatePresence>
        {showRewards && lastRewards && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 z-[90] bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-4 border border-purple-500/30 shadow-xl min-w-[160px]"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">✨</span>
              <div>
                <div className="text-yellow-400 font-bold">+{lastRewards.xp} XP</div>
                <div className="text-emerald-400 font-bold">+{lastRewards.coins} 🪙</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
