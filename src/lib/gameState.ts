// MindQuest Game State Management

export interface Player {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  coins: number;
  totalMeditationMinutes: number;
  streak: number;
  lastMeditationDate: string | null;
  avatar: string;
  title: string;
}

export interface WorldZone {
  id: string;
  name: string;
  description: string;
  healed: boolean;
  healingProgress: number; // 0-100
  requiredLevel: number;
  requiredMeditations: number;
  icon: string;
  reward: { coins: number; xp: number };
  storyUnlocked: boolean;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'story' | 'achievement';
  completed: boolean;
  progress: number;
  target: number;
  reward: { coins: number; xp: number; item?: string };
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  type: 'cosmetic' | 'boost' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  equipped: boolean;
  owned: boolean;
}

export interface StoryChapter {
  id: number;
  title: string;
  content: string;
  unlocked: boolean;
  read: boolean;
  requiredZoneId: string;
}

export interface GameState {
  player: Player;
  worldZones: WorldZone[];
  quests: Quest[];
  inventory: InventoryItem[];
  storyChapters: StoryChapter[];
  settings: {
    soundEnabled: boolean;
    musicVolume: number;
    notificationsEnabled: boolean;
  };
  totalSessions: number;
  createdAt: string;
}

const DEFAULT_PLAYER: Player = {
  name: 'Seeker',
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  coins: 0,
  totalMeditationMinutes: 0,
  streak: 0,
  lastMeditationDate: null,
  avatar: '🧘',
  title: 'Awakened One',
};

const DEFAULT_WORLD_ZONES: WorldZone[] = [
  {
    id: 'crystal-garden',
    name: 'Crystal Garden',
    description: 'A once-beautiful garden where crystals grew naturally. Now shrouded in shadow.',
    healed: false,
    healingProgress: 0,
    requiredLevel: 1,
    requiredMeditations: 3,
    icon: '💎',
    reward: { coins: 50, xp: 75 },
    storyUnlocked: false,
  },
  {
    id: 'whispering-forest',
    name: 'Whispering Forest',
    description: 'Ancient trees that hold memories of the old world. Their whispers have gone silent.',
    healed: false,
    healingProgress: 0,
    requiredLevel: 3,
    requiredMeditations: 8,
    icon: '🌲',
    reward: { coins: 100, xp: 150 },
    storyUnlocked: false,
  },
  {
    id: 'starfall-springs',
    name: 'Starfall Springs',
    description: 'Magical waters that reflect the cosmos. Now polluted by darkness.',
    healed: false,
    healingProgress: 0,
    requiredLevel: 5,
    requiredMeditations: 15,
    icon: '✨',
    reward: { coins: 200, xp: 300 },
    storyUnlocked: false,
  },
  {
    id: 'shadow-peak',
    name: 'Shadow Peak',
    description: 'The highest mountain in the realm, where sages once meditated under starlight.',
    healed: false,
    healingProgress: 0,
    requiredLevel: 8,
    requiredMeditations: 25,
    icon: '🏔️',
    reward: { coins: 350, xp: 500 },
    storyUnlocked: false,
  },
  {
    id: 'eternal-sanctuary',
    name: 'Eternal Sanctuary',
    description: 'The heart of the realm. Heal this place to restore balance to all worlds.',
    healed: false,
    healingProgress: 0,
    requiredLevel: 12,
    requiredMeditations: 40,
    icon: '🌟',
    reward: { coins: 1000, xp: 2000 },
    storyUnlocked: false,
  },
];

const DEFAULT_QUESTS: Quest[] = [
  {
    id: 'first-meditation',
    title: 'First Steps',
    description: 'Complete your first meditation session',
    type: 'achievement',
    completed: false,
    progress: 0,
    target: 1,
    reward: { coins: 25, xp: 50 },
  },
  {
    id: 'daily-practice',
    title: 'Daily Devotion',
    description: 'Meditate for 10 minutes today',
    type: 'daily',
    completed: false,
    progress: 0,
    target: 10,
    reward: { coins: 20, xp: 40 },
  },
  {
    id: 'streak-warrior',
    title: 'Streak Warrior',
    description: 'Maintain a 7-day meditation streak',
    type: 'achievement',
    completed: false,
    progress: 0,
    target: 7,
    reward: { coins: 150, xp: 250, item: 'golden-lotus' },
  },
  {
    id: 'hour-of-power',
    title: 'Hour of Power',
    description: 'Accumulate 60 total minutes of meditation',
    type: 'achievement',
    completed: false,
    progress: 0,
    target: 60,
    reward: { coins: 100, xp: 200 },
  },
  {
    id: 'healer-path',
    title: 'Path of the Healer',
    description: 'Heal your first zone completely',
    type: 'story',
    completed: false,
    progress: 0,
    target: 1,
    reward: { coins: 75, xp: 125 },
  },
];

const DEFAULT_INVENTORY: InventoryItem[] = [
  {
    id: 'basic-robe',
    name: 'Seeker\'s Robe',
    description: 'The starting robe of all who begin the journey',
    type: 'cosmetic',
    rarity: 'common',
    equipped: true,
    owned: true,
  },
  {
    id: 'crystal-amulet',
    name: 'Crystal Amulet',
    description: 'A small crystal that glows during meditation (+10% XP)',
    type: 'boost',
    rarity: 'rare',
    equipped: false,
    owned: false,
  },
  {
    id: 'golden-lotus',
    name: 'Golden Lotus',
    description: 'A legendary flower that blooms only for true masters',
    type: 'special',
    rarity: 'legendary',
    equipped: false,
    owned: false,
  },
  {
    id: 'moonlight-cloak',
    name: 'Moonlight Cloak',
    description: 'Woven from starlight itself',
    type: 'cosmetic',
    rarity: 'epic',
    equipped: false,
    owned: false,
  },
  {
    id: 'ancient-tome',
    name: 'Ancient Tome of Wisdom',
    description: 'Contains secrets of the old masters (+15% Coins)',
    type: 'boost',
    rarity: 'epic',
    equipped: false,
    owned: false,
  },
];

const DEFAULT_STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 1,
    title: 'The Awakening',
    content: `You open your eyes to find yourself in a world consumed by darkness.

The air is thick with shadows that whisper of forgotten dreams and lost hope.

But within you, you feel it—a spark of light. A power that grows stronger each time you turn inward.

"Welcome, Seeker," a voice echoes from nowhere and everywhere. "This world was broken when its people forgot to look within. Only through stillness can the light return."

You understand now. Your journey of meditation is not just for yourself—it is the key to healing this entire realm.`,
    unlocked: true,
    read: false,
    requiredZoneId: '',
  },
  {
    id: 2,
    title: 'The Crystal Garden Remembers',
    content: `As the Crystal Garden begins to heal, you see something miraculous happening.

The crystals, once dull and gray, start to glow with inner light. Colors you've never seen before dance across their facets.

An ancient spirit materializes before you—a being of pure crystalline light.

"We were the first to fall," the spirit speaks. "When people stopped listening to their inner voice, we began to crack and fade. But you... you remember how to listen."

The spirit bows to you. "Continue your practice, and more of us will awaken. The forest calls to you next, Seeker. It holds older secrets than even we."`,
    unlocked: false,
    read: false,
    requiredZoneId: 'crystal-garden',
  },
  {
    id: 3,
    title: 'Songs of the Ancient Trees',
    content: `The Whispering Forest comes alive around you.

What was silence becomes a symphony—the trees sing songs older than mountains, their leaves shimmering with restored magic.

From the heart of the forest emerges the Elderwood Guardian, a towering entity of bark and ancient wisdom.

"Ten thousand years I have stood here," the Guardian's voice rumbles like distant thunder. "I watched as your kind forgot the art of stillness. I felt my brothers fall one by one, their roots severed from the source."

"But you carry the old way within you. Each breath you take in awareness sends ripples through the roots of existence. The springs await you, young one. They are the eyes of our world—and they have been blind for too long."`,
    unlocked: false,
    read: false,
    requiredZoneId: 'whispering-forest',
  },
  {
    id: 4,
    title: 'Reflections of the Cosmos',
    content: `Starfall Springs transforms before your eyes.

The murky waters clear to reveal perfect reflections—not just of the sky above, but of stars that exist in dimensions beyond sight. The water glows with captured starlight.

A being of pure water and light rises from the springs—the Celestial Reflector.

"I am the mirror that shows truth," it says in a voice like flowing silver. "For ages, I reflected only darkness because that is what filled the hearts of this world's people. But now... now I see light returning."

"Your meditation has power beyond imagination. When you sit in stillness, you don't just find peace—you generate it. This peace radiates outward, healing reality itself. The Peak awaits, brave soul. There, you will face the greatest darkness... and discover your greatest light."`,
    unlocked: false,
    read: false,
    requiredZoneId: 'starfall-springs',
  },
  {
    id: 5,
    title: 'Summit of Shadows and Light',
    content: `Shadow Peak reveals its true nature as you climb toward its summit.

This is no ordinary mountain—it is the place where the boundary between worlds grows thin. Here, the greatest sages of all time came to meditate, and their energy still lingers in sacred grooves carved into the rock.

At the summit, you meet the Shadow Master—an entity of balanced darkness and light.

"I am what you fear," the Shadow Master says, "and also what you seek. True meditation is not about eliminating darkness—it is about embracing it, understanding it, and transmuting it into wisdom."

"You have come far, Seeker. But there is one final test. The Eternal Sanctuary holds the heart of this realm. To heal it, you must heal the part of yourself that you have been running from. Are you ready?"`,
    unlocked: false,
    read: false,
    requiredZoneId: 'shadow-peak',
  },
  {
    id: 6,
    title: 'The Eternal Awakening',
    content: `The Eternal Sanctuary pulses with power as you enter.

This is the center of everything—the place where all consciousness connects. And at its heart, you finally see the source of the darkness: not some external evil, but the accumulated pain, fear, and disconnection of every being who ever forgot their true nature.

And you understand: YOU are the cure. Every moment of meditation, every breath taken in awareness, every instance of choosing presence over distraction—this is what heals the world.

As you settle into your deepest meditation yet, the sanctuary blazes with light. The darkness doesn't fight back—it transforms. Shadow becomes depth. Pain becomes compassion. Fear becomes freedom.

You have done it, Seeker. You have healed the world by healing yourself.

But this is not the end. There are always deeper levels, greater challenges, new worlds to illuminate. Your journey has truly just begun...

**THE END?**

*Or perhaps... the true beginning.*`,
    unlocked: false,
    read: false,
    requiredZoneId: 'eternal-sanctuary',
  },
];

export const DEFAULT_GAME_STATE: GameState = {
  player: DEFAULT_PLAYER,
  worldZones: DEFAULT_WORLD_ZONES,
  quests: DEFAULT_QUESTS,
  inventory: DEFAULT_INVENTORY,
  storyChapters: DEFAULT_STORY_CHAPTERS,
  settings: {
    soundEnabled: true,
    musicVolume: 0.7,
    notificationsEnabled: true,
  },
  totalSessions: 0,
  createdAt: new Date().toISOString(),
};

// Local Storage helpers
const STORAGE_KEY = 'mindquest-game-state';

export function loadGameState(): GameState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge with defaults to handle any missing fields
      return {
        ...DEFAULT_GAME_STATE,
        ...parsed,
        player: { ...DEFAULT_PLAYER, ...parsed.player },
        settings: { ...DEFAULT_GAME_STATE.settings, ...parsed.settings },
      };
    }
  } catch (e) {
    console.error('Failed to load game state:', e);
  }
  return { ...DEFAULT_GAME_STATE };
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save game state:', e);
  }
}

export function calculateXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1));
}

export function calculateMeditationReward(
  minutes: number,
  multipliers?: { xpMultiplier?: number; coinMultiplier?: number }
): { xp: number; coins: number } {
  const baseXP = Math.floor(minutes * 10);
  const baseCoins = Math.floor(minutes * 5);
  
  // Bonus for longer sessions
  const lengthBonus = minutes >= 10 ? 1.5 : minutes >= 5 ? 1.2 : 1;
  
  return {
    xp: Math.floor(baseXP * lengthBonus * (multipliers?.xpMultiplier || 1)),
    coins: Math.floor(baseCoins * lengthBonus * (multipliers?.coinMultiplier || 1)),
  };
}
