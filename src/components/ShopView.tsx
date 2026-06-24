// Shop View Component - Buy items with coins
import { motion } from 'framer-motion';
import { InventoryItem, Player } from '../lib/gameState';
import { audioEngine } from '../lib/audioEngine';

interface ShopViewProps {
  inventory: InventoryItem[];
  player: Player;
  onBuyItem: (itemId: string) => void;
  onEquipItem: (itemId: string) => void;
  soundEnabled: boolean;
}

const SHOP_ITEMS: Array<{ id: string; name: string; description: string; price: number; rarity: 'common' | 'rare' | 'epic' | 'legendary'; type: 'cosmetic' | 'boost' | 'special'; icon: string }> = [
  {
    id: 'crystal-amulet',
    name: 'Crystal Amulet',
    description: '+10% XP from all meditation sessions',
    price: 150,
    rarity: 'rare',
    type: 'boost',
    icon: '💎',
  },
  {
    id: 'moonlight-cloak',
    name: 'Moonlight Cloak',
    description: 'A beautiful cosmetic cloak woven from starlight',
    price: 200,
    rarity: 'epic',
    type: 'cosmetic',
    icon: '🌙',
  },
  {
    id: 'ancient-tome',
    name: 'Ancient Tome of Wisdom',
    description: '+15% Coins from all meditation sessions',
    price: 350,
    rarity: 'epic',
    type: 'boost',
    icon: '📚',
  },
  {
    id: 'golden-lotus',
    name: 'Golden Lotus',
    description: 'A legendary flower that blooms only for true masters',
    price: 750,
    rarity: 'legendary',
    type: 'special',
    icon: '🪷',
  },
];

const RARITY_COLORS = {
  common: { border: 'border-slate-400/40', bg: 'bg-slate-500/20', text: 'text-slate-300', glow: '' },
  rare: { border: 'border-blue-400/40', bg: 'bg-blue-500/20', text: 'text-blue-300', glow: 'shadow-blue-500/20' },
  epic: { border: 'border-purple-400/40', bg: 'bg-purple-500/20', text: 'text-purple-300', glow: 'shadow-purple-500/20' },
  legendary: { border: 'border-yellow-400/40', bg: 'bg-yellow-500/20', text: 'text-yellow-300', glow: 'shadow-yellow-500/30' },
};

const RARITY_LABELS = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export default function ShopView({ inventory, player, onBuyItem, onEquipItem, soundEnabled }: ShopViewProps) {
  const handleBuy = (itemId: string, price: number) => {
    if (player.coins >= price) {
      onBuyItem(itemId);
      if (soundEnabled) audioEngine.playCoinSound();
    }
  };

  const handleEquip = (itemId: string) => {
    onEquipItem(itemId);
    if (soundEnabled) audioEngine.playXPSound();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">🏪 Mystic Shop</h2>
          <p className="text-purple-300/70">Spend coins to enhance your journey</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
          <span className="text-lg">🪙</span>
          <span className="text-emerald-300 font-bold">{player.coins}</span>
        </div>
      </div>
      
      {/* Shop Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
        {SHOP_ITEMS.map((item, index) => {
          const inventoryItem = inventory.find(i => i.id === item.id);
          const isOwned = inventoryItem?.owned || false;
          const isEquipped = inventoryItem?.equipped || false;
          const canAfford = player.coins >= item.price;
          const colors = RARITY_COLORS[item.rarity];
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`relative p-5 rounded-2xl border ${colors.border} bg-gradient-to-br from-slate-800/90 to-slate-900/90 ${colors.glow} transition-all`}
            >
              {/* Rarity badge */}
              <div className={`absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
                {RARITY_LABELS[item.rarity]}
              </div>
              
              <div className="flex items-start gap-4">
                <div className="text-4xl">{item.icon}</div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold ${isOwned ? 'text-white' : colors.text}`}>
                    {item.name}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">{item.description}</p>
                  
                  <div className="mt-3">
                    {!isOwned ? (
                      <motion.button
                        whileHover={{ scale: canAfford ? 1.02 : 1 }}
                        whileTap={{ scale: canAfford ? 0.98 : 1 }}
                        onClick={() => handleBuy(item.id, item.price)}
                        disabled={!canAfford}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          canAfford
                            ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-white hover:from-emerald-500 hover:to-green-500'
                            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        🪙 {item.price} coins
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleEquip(item.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          isEquipped
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                      >
                        {isEquipped ? '✓ Equipped' : 'Equip'}
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      
      {/* Owned Items Section */}
      <div className="max-w-3xl mx-auto mt-8">
        <h3 className="text-lg font-semibold text-white mb-4">🎒 Your Inventory</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {inventory.filter(i => i.owned).map(item => {
            const colors = RARITY_COLORS[item.rarity];
            return (
              <div
                key={item.id}
                className={`p-3 rounded-xl border ${colors.border} bg-slate-800/50 text-center ${item.equipped ? 'ring-2 ring-purple-500' : ''}`}
              >
                <div className="text-2xl mb-1">
                  {item.type === 'cosmetic' ? '👘' : item.type === 'boost' ? '⬆️' : '🏆'}
                </div>
                <div className={`text-xs font-medium ${colors.text} truncate`}>
                  {item.name}
                </div>
                {item.equipped && (
                  <div className="text-xs text-purple-400 mt-1">Equipped</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
