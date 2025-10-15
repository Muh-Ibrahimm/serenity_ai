import React, { createContext, useState, useEffect, useContext } from 'react';
import { Mood, MoodEntry } from '../types';
import dayjs from 'dayjs';

type MoodContextType = {
  currentMood: Mood | null;
  moodHistory: MoodEntry[];
  setMood: (mood: Mood, note?: string) => void;
  getMoodStats: () => {
    averageMood: number;
    mostCommonMood: Mood;
    streakDays: number;
  };
  isTrackingPaused: boolean;
  toggleTracking: () => void;
  deleteMoodEntry: (id: string) => void;
  exportData: () => void;
  clearData: () => void;
};

const MoodContext = createContext<MoodContextType>({
  currentMood: null,
  moodHistory: [],
  setMood: () => {},
  getMoodStats: () => ({ averageMood: 0, mostCommonMood: 'neutral', streakDays: 0 }),
  isTrackingPaused: false,
  toggleTracking: () => {},
  deleteMoodEntry: () => {},
  exportData: () => {},
  clearData: () => {},
});

export const useMood = () => useContext(MoodContext);

interface MoodProviderProps {
  children: React.ReactNode;
}

const defaultMoods: Record<Mood, number> = {
  happy: 5,
  content: 4,
  calm: 3,
  neutral: 2,
  sad: 1,
  stressed: 0,
  angry: 0
};

// Helper functions for storage operations
const storage = {
  get: async (keys: string[]) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      return new Promise((resolve) => {
        chrome.storage.local.get(keys, resolve);
      });
    } else {
      const result: Record<string, any> = {};
      keys.forEach(key => {
        const value = localStorage.getItem(key);
        if (value) {
          try {
            result[key] = JSON.parse(value);
          } catch {
            result[key] = value;
          }
        }
      });
      return result;
    }
  },
  set: async (items: Record<string, any>) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      return new Promise<void>((resolve) => {
        chrome.storage.local.set(items, resolve);
      });
    } else {
      Object.entries(items).forEach(([key, value]) => {
        localStorage.setItem(key, JSON.stringify(value));
      });
    }
  }
};

const MoodProvider: React.FC<MoodProviderProps> = ({ children }) => {
  const [currentMood, setCurrentMood] = useState<Mood | null>(null);
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [isTrackingPaused, setIsTrackingPaused] = useState(false);

  useEffect(() => {
    // Load saved mood data from storage
    storage.get(['currentMood', 'moodHistory', 'isTrackingPaused']).then((result) => {
      if (result.currentMood) setCurrentMood(result.currentMood);
      if (result.moodHistory) setMoodHistory(result.moodHistory);
      if (result.isTrackingPaused !== undefined) setIsTrackingPaused(result.isTrackingPaused);
    });
  }, []);

  const setMood = (mood: Mood, note?: string) => {
    if (isTrackingPaused) return;
    
    setCurrentMood(mood);
    
    const newEntry: MoodEntry = {
      id: crypto.randomUUID(),
      mood,
      timestamp: new Date().toISOString(),
      note: note || '',
    };
    
    const updatedHistory = [...moodHistory, newEntry];
    setMoodHistory(updatedHistory);
    
    // Save to storage
    storage.set({ 
      currentMood: mood,
      moodHistory: updatedHistory 
    });
  };

  const getMoodStats = () => {
    if (moodHistory.length === 0) {
      return { averageMood: 0, mostCommonMood: 'neutral' as Mood, streakDays: 0 };
    }

    // Calculate average mood score
    const moodScores = moodHistory.map(entry => defaultMoods[entry.mood]);
    const averageMood = moodScores.reduce((sum, score) => sum + score, 0) / moodScores.length;

    // Find most common mood
    const moodCounts: Record<Mood, number> = {
      happy: 0,
      content: 0,
      calm: 0,
      neutral: 0,
      sad: 0,
      stressed: 0,
      angry: 0
    };
    
    moodHistory.forEach(entry => {
      moodCounts[entry.mood]++;
    });
    
    const mostCommonMood = Object.keys(moodCounts).reduce((a, b) => 
      moodCounts[a as Mood] > moodCounts[b as Mood] ? a : b
    ) as Mood;

    // Calculate positive mood streak (days with mood > neutral)
    const today = dayjs();
    let streakDays = 0;
    const entriesByDay: Record<string, MoodEntry[]> = {};

    // Group entries by day
    moodHistory.forEach(entry => {
      const day = dayjs(entry.timestamp).format('YYYY-MM-DD');
      if (!entriesByDay[day]) {
        entriesByDay[day] = [];
      }
      entriesByDay[day].push(entry);
    });

    // Calculate average mood per day
    for (let i = 0; i < 30; i++) {
      const day = today.subtract(i, 'day').format('YYYY-MM-DD');
      const dayEntries = entriesByDay[day];
      
      if (!dayEntries || dayEntries.length === 0) break;
      
      const avgDayMood = dayEntries.reduce((sum, entry) => sum + defaultMoods[entry.mood], 0) / dayEntries.length;
      if (avgDayMood >= defaultMoods.neutral) {
        streakDays++;
      } else {
        break;
      }
    }

    return { averageMood, mostCommonMood, streakDays };
  };

  const toggleTracking = () => {
    setIsTrackingPaused(prev => {
      const newState = !prev;
      storage.set({ isTrackingPaused: newState });
      return newState;
    });
  };

  const deleteMoodEntry = (id: string) => {
    const updatedHistory = moodHistory.filter(entry => entry.id !== id);
    setMoodHistory(updatedHistory);
    storage.set({ moodHistory: updatedHistory });
  };

  const exportData = () => {
    const dataStr = JSON.stringify(moodHistory, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `moodflow-data-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const clearData = () => {
    if (window.confirm('Are you sure you want to clear all mood history? This cannot be undone.')) {
      setMoodHistory([]);
      storage.set({ moodHistory: [] });
    }
  };

  return (
    <MoodContext.Provider
      value={{
        currentMood,
        moodHistory,
        setMood,
        getMoodStats,
        isTrackingPaused,
        toggleTracking,
        deleteMoodEntry,
        exportData,
        clearData
      }}
    >
      {children}
    </MoodContext.Provider>
  );
};

export default MoodProvider;