// Story View Component - Narrative progression
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StoryChapter } from '../lib/gameState';

interface StoryViewProps {
  chapters: StoryChapter[];
  onMarkRead: (chapterId: number) => void;
}

export default function StoryView({ chapters, onMarkRead }: StoryViewProps) {
  const [selectedChapter, setSelectedChapter] = useState<StoryChapter | null>(null);
  const unlockedChapters = chapters.filter(c => c.unlocked);

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">📖 The Chronicle of Light</h2>
        <p className="text-purple-300/70">Your journey through the broken world</p>
      </div>
      
      {/* Chapter list or detail view */}
      <AnimatePresence mode="wait">
        {!selectedChapter ? (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4 max-w-2xl mx-auto"
          >
            {chapters.map((chapter, index) => (
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => chapter.unlocked && setSelectedChapter(chapter)}
                className={`relative p-5 rounded-xl border transition-all cursor-pointer ${
                  chapter.unlocked
                    ? chapter.read
                      ? 'bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20'
                      : 'bg-purple-500/10 border-purple-500/30 hover:bg-purple-500/20'
                    : 'bg-slate-800/30 border-slate-700/30 cursor-not-allowed opacity-60'
                }`}
              >
                {/* Chapter number badge */}
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                    chapter.unlocked
                      ? chapter.read
                        ? 'bg-emerald-500/30 text-emerald-300'
                        : 'bg-purple-500/30 text-purple-300'
                      : 'bg-slate-700/50 text-slate-500'
                  }`}>
                    {chapter.unlocked ? (chapter.read ? '✓' : chapter.id) : '🔒'}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold ${
                      chapter.unlocked ? 'text-white' : 'text-slate-500'
                    }`}>
                      Chapter {chapter.id}: {chapter.title}
                    </h3>
                    <p className={`text-sm mt-1 ${
                      chapter.unlocked ? 'text-purple-300/70' : 'text-slate-600'
                    }`}>
                      {chapter.unlocked
                        ? chapter.read
                          ? 'Already read ✓'
                          : 'Tap to read... New!'
                        : `Complete a quest to unlock`
                      }
                    </p>
                  </div>
                  
                  {/* Connector line */}
                  {index < chapters.length - 1 && (
                    <div className="absolute left-[29px] top-full w-0.5 h-4 bg-gradient-to-b from-purple-500/30 to-transparent" />
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="detail"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl mx-auto"
          >
            {/* Back button */}
            <button
              onClick={() => setSelectedChapter(null)}
              className="flex items-center gap-2 text-purple-300 hover:text-white mb-6 transition-colors"
            >
              ← Back to Chapters
            </button>
            
            {/* Chapter content */}
            <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-purple-500/20">
                <span className="text-2xl">📜</span>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Chapter {selectedChapter.id}: {selectedChapter.title}
                  </h2>
                  <p className="text-sm text-purple-300">Part of your journey</p>
                </div>
              </div>
              
              <div className="prose prose-invert prose-purple max-w-none">
                {selectedChapter.content.split('\n\n').map((paragraph, i) => (
                  <p key={i} className="text-slate-300 leading-relaxed mb-4 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </div>
              
              {!selectedChapter.read && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onMarkRead(selectedChapter.id)}
                  className="mt-6 w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/20"
                >
                  ✨ Mark as Read & Claim Reward
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
