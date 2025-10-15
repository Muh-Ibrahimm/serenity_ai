import React from 'react';
import { motion } from 'framer-motion';
import { useMood } from '../contexts/MoodContext';
import { Mood } from '../types';

const moods: { type: Mood; emoji: string; label: string }[] = [
  { type: 'happy', emoji: '😊', label: 'Happy' },
  { type: 'content', emoji: '😌', label: 'Content' },
  { type: 'calm', emoji: '😇', label: 'Calm' },
  { type: 'neutral', emoji: '😐', label: 'Neutral' },
  { type: 'sad', emoji: '😔', label: 'Sad' },
  { type: 'stressed', emoji: '😩', label: 'Stressed' },
  { type: 'angry', emoji: '😠', label: 'Angry' }
];

const MoodSelector: React.FC = () => {
  const { currentMood, setMood, isTrackingPaused } = useMood();

  const handleSelect = (mood: Mood) => {
    if (!isTrackingPaused) {
      setMood(mood);
    }
  };

  return (
    <div className={`grid grid-cols-7 gap-2 ${isTrackingPaused ? 'opacity-50 pointer-events-none' : ''}`}>
      {moods.map((mood, index) => (
        <motion.div
          key={mood.type}
          className="flex flex-col items-center gap-1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: 1, 
            y: 0,
            transition: { 
              delay: index * 0.05,
              duration: 0.3,
              ease: "easeOut"
            }
          }}
        >
          <motion.button
            whileHover={{ 
              scale: 1.15,
              y: -5,
              transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSelect(mood.type)}
            className={`
              mood-bubble mood-${mood.type} 
              ${currentMood === mood.type ? 'active ring-2 ring-offset-4 ring-offset-background' : ''} 
              relative group transition-all duration-300
              hover:shadow-lg hover:shadow-${mood.type}/20
            `}
          >
            <span className="text-2xl transform transition-transform duration-300 group-hover:scale-110">
              {mood.emoji}
            </span>
            {currentMood === mood.type && (
              <motion.div
                className="absolute -bottom-1 left-1/2 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-primary to-secondary"
                layoutId="moodIndicator"
                initial={false}
                transition={{ duration: 0.3 }}
                style={{ x: '-50%' }}
              />
            )}
          </motion.button>
          <motion.span 
            className={`text-[10px] font-medium text-center transition-colors duration-300
              ${currentMood === mood.type 
                ? 'text-text/90' 
                : 'text-text/40 group-hover:text-text/60'}`}
            animate={{ 
              scale: currentMood === mood.type ? 1.1 : 1,
              y: currentMood === mood.type ? -2 : 0
            }}
          >
            {mood.label}
          </motion.span>
        </motion.div>
      ))}
    </div>
  );
};

export default MoodSelector;