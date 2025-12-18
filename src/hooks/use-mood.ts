import { useState, useEffect } from 'react';
import { Mood, MoodEntry, MoodStatistics } from '../types/mood';
import { format, isToday, parseISO } from 'date-fns';

const MOOD_STORAGE_KEY = 'mood-entries';

export function useMood() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load entries from localStorage on mount
  useEffect(() => {
    try {
      const savedEntries = localStorage.getItem(MOOD_STORAGE_KEY);
      if (savedEntries) {
        setEntries(JSON.parse(savedEntries));
      }
    } catch (error) {
      console.error('Failed to load mood entries:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save entries to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(MOOD_STORAGE_KEY, JSON.stringify(entries));
    }
  }, [entries, isLoading]);

  const logMood = (entry: Omit<MoodEntry, 'id'>) => {
    const newEntry: MoodEntry = {
      ...entry,
      id: Date.now().toString(),
    };
    setEntries((prev) => [newEntry, ...prev]);
  };

  const getTodaysMood = (): MoodEntry | null => {
    return entries.find((entry) => isToday(parseISO(entry.timestamp))) || null;
  };

  const getMoodHistory = (limit = 30): MoodEntry[] => {
    return entries.slice(0, limit);
  };

  const getMoodStatistics = (): MoodStatistics => {
    if (entries.length === 0) {
      return {
        averageMood: 0,
        moodCounts: {
          awful: 0,
          bad: 0,
          neutral: 0,
          good: 0,
          great: 0,
        },
        streak: 0,
        lastLogged: null,
      };
    }

    const moodValues = {
      awful: 1,
      bad: 2,
      neutral: 3,
      good: 4,
      great: 5,
    };

    const moodCounts = entries.reduce(
      (acc, entry) => ({
        ...acc,
        [entry.mood]: (acc[entry.mood] || 0) + 1,
      }),
      {} as Record<Mood, number>
    );

    const totalMoodValue = entries.reduce(
      (sum, entry) => sum + moodValues[entry.mood],
      0
    );

    // Calculate streak
    let streak = 0;
    const today = new Date();
    const sortedEntries = [...entries].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    for (let i = 0; i < sortedEntries.length; i++) {
      const entryDate = parseISO(sortedEntries[i].timestamp);
      const prevDate = i > 0 ? parseISO(sortedEntries[i - 1]?.timestamp) : null;
      
      if (i === 0) {
        if (isToday(entryDate)) {
          streak = 1;
        }
      } else if (prevDate) {
        const diffTime = prevDate.getTime() - entryDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          streak++;
        } else {
          break;
        }
      }
    }

    return {
      averageMood: parseFloat((totalMoodValue / entries.length).toFixed(2)),
      moodCounts: {
        awful: moodCounts['awful'] || 0,
        bad: moodCounts['bad'] || 0,
        neutral: moodCounts['neutral'] || 0,
        good: moodCounts['good'] || 0,
        great: moodCounts['great'] || 0,
      },
      streak,
      lastLogged: entries[0]?.timestamp || null,
    };
  };

  return {
    entries,
    isLoading,
    logMood,
    getTodaysMood,
    getMoodHistory,
    getMoodStatistics,
    todaysMood: getTodaysMood(),
    moodStats: getMoodStatistics(),
  };
}

// Helper function to get mood emoji
export function getMoodEmoji(mood: Mood): string {
  const emojis: Record<Mood, string> = {
    awful: '😩',
    bad: '😔',
    neutral: '😐',
    good: '🙂',
    great: '😊',
  };
  return emojis[mood] || '😐';
}
