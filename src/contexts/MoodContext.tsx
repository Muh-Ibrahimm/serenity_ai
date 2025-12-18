import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { Mood } from '../types';
import { 
  MoodEntry, 
  SentimentAnalysis, 
  EmotionAnalysis, 
  Entity, 
  TopicAnalysis, 
  LanguageAnalysis 
} from '../types/mood';
import { nlpService } from '../lib/ai';
import { storage } from '../utils/storage';
import { 
  calculateStreak, 
  calculateAverageMood, 
  findMostCommonMood,
  MOOD_SCORES 
} from '../utils/moodHelpers';

export type MoodContextValue = {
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
  exportData: () => Promise<void>;
  clearData: () => Promise<void>;
};

const MoodContext = createContext<MoodContextValue>({
  currentMood: null,
  moodHistory: [],
  setMood: () => {},
  getMoodStats: () => ({ averageMood: 0, mostCommonMood: 'neutral', streakDays: 0 }),
  isTrackingPaused: false,
  toggleTracking: () => {},
  deleteMoodEntry: () => {},
  exportData: () => Promise.resolve(),
  clearData: () => Promise.resolve(),
});

export const useMood = () => useContext(MoodContext);

interface MoodProviderProps {
  children: React.ReactNode;
}

interface StorageResult {
  currentMood?: Mood;
  moodHistory?: MoodEntry[];
  isTrackingPaused?: boolean;
}

export const MoodProvider: React.FC<MoodProviderProps> = ({ children }): JSX.Element => {
  const [currentMood, setCurrentMood] = useState<Mood | null>(null);
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [isTrackingPaused, setIsTrackingPaused] = useState(false);

  useEffect(() => {
    // Load saved mood data from storage with caching
    storage.get<StorageResult>(['currentMood', 'moodHistory', 'isTrackingPaused']).then((data) => {
      if (data.currentMood) setCurrentMood(data.currentMood);
      if (data.moodHistory) setMoodHistory(data.moodHistory);
      if (data.isTrackingPaused !== undefined) setIsTrackingPaused(data.isTrackingPaused);
    });
  }, []);

  // React to changes from the extension/content script
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage) return;

    const onChanged = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      if (areaName !== 'local') return;
      if (changes.currentMood && changes.currentMood.newValue !== undefined) {
        setCurrentMood(changes.currentMood.newValue as Mood);
      }
      if (changes.moodHistory && changes.moodHistory.newValue !== undefined) {
        setMoodHistory(changes.moodHistory.newValue as MoodEntry[]);
      }
      if (changes.isTrackingPaused && changes.isTrackingPaused.newValue !== undefined) {
        setIsTrackingPaused(!!changes.isTrackingPaused.newValue);
      }
    };

    chrome.storage.onChanged.addListener(onChanged);
    return () => {
      try { chrome.storage.onChanged.removeListener(onChanged); } catch {}
    };
  }, []);

  const analyzeMoodNote = useCallback(async (note: string) => {
    try {
      if (!note.trim()) return undefined;
      
      const analysis = await nlpService.analyzeText(note);
      
      return {
        sentiment: analysis.sentiment,
        emotion: {
          dominantEmotion: analysis.emotion.dominantEmotion,
          scores: analysis.emotion.scores,
          emotions: analysis.emotion.emotions
        },
        entities: analysis.entities,
        topics: analysis.topics,
        language: analysis.language,
        keyPhrases: analysis.keyPhrases
      };
    } catch (error) {
      console.error('Error analyzing mood note:', error);
      return undefined;
    }
  }, []);

  const setMood = async (mood: Mood, note?: string) => {
    if (isTrackingPaused) return;
    
    let analysis: {
      sentiment?: SentimentAnalysis;
      emotion?: EmotionAnalysis;
      entities?: Entity[];
      topics?: TopicAnalysis;
      language?: LanguageAnalysis;
      keyPhrases?: string[];
    } | undefined;
    
    if (note) {
      analysis = await analyzeMoodNote(note);
    }
    
    setCurrentMood(mood);
    
    const entry: MoodEntry = {
      id: Date.now().toString(),
      mood,
      note,
      timestamp: new Date().toISOString(),
      analysis
    } as MoodEntry;
    
    const updatedHistory = [...moodHistory, entry];
    setMoodHistory(updatedHistory);
    
    // Save to storage
    storage.set({ 
      currentMood: mood,
      moodHistory: updatedHistory 
    });
  };

  const getMoodStats = useCallback(() => {
    if (moodHistory.length === 0) {
      return {
        averageMood: 0,
        mostCommonMood: 'neutral' as Mood,
        streakDays: 0,
      };
    }

    // Use shared helper functions
    const averageMood = calculateAverageMood(moodHistory);
    const mostCommonMood = findMostCommonMood(moodHistory);
    const streakDays = calculateStreak(moodHistory);

    return {
      averageMood,
      mostCommonMood,
      streakDays,
    };
  }, [moodHistory]);

  const toggleTracking = useCallback(() => {
    setIsTrackingPaused(prev => {
      const newState = !prev;
      storage.set({ isTrackingPaused: newState });
      return newState;
    });
  }, []);

  const deleteMoodEntry = useCallback((id: string) => {
    const updatedHistory = moodHistory.filter(entry => entry.id !== id);
    setMoodHistory(updatedHistory);
    storage.set({ moodHistory: updatedHistory });
    storage.invalidateCache(['moodHistory']);
  }, [moodHistory]);

  const exportData = async () => {
    try {
      const local = await chrome.storage.local.get(null);
      const sync = await chrome.storage.sync.get(null);

      const payload = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        local,
        sync
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `serenity-ai-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();

      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('[MoodContext] exportData failed:', e);
      throw e;
    }
  };

  const clearData = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all mood history? This cannot be undone.')) {
      setMoodHistory([]);
      storage.set({ moodHistory: [] });
      storage.invalidateCache(['moodHistory', 'currentMood']);
    }
  }, []);

  const value: MoodContextValue = {
    currentMood,
    moodHistory,
    setMood,
    getMoodStats,
    isTrackingPaused,
    toggleTracking,
    deleteMoodEntry,
    exportData,
    clearData,
  };

  return (
    <MoodContext.Provider value={value}>
      {children}
    </MoodContext.Provider>
  );
};

export default MoodProvider;