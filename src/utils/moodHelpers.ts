/**
 * Shared mood calculation utilities
 * Centralized logic for mood analysis, streaks, and patterns
 */

import { MoodEntry } from '../types';

export const MOOD_SCORES: Record<string, number> = {
  happy: 5,
  content: 4,
  calm: 4,
  neutral: 3,
  anxious: 2,
  sad: 2,
  stressed: 1,
  angry: 1,
  awful: 1,
  bad: 2,
  good: 4,
  great: 5
};

export const MOOD_EMOJIS: Record<string, string> = {
  happy: '😊',
  content: '😌',
  calm: '😇',
  neutral: '😐',
  anxious: '😰',
  sad: '😢',
  stressed: '😤',
  angry: '😠'
};

/**
 * Calculate current streak from mood history
 */
export function calculateStreak(history: MoodEntry[]): number {
  if (history.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sorted = [...history].sort((a, b) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  for (let i = 0; i < sorted.length; i++) {
    const entryDate = new Date(sorted[i].timestamp);
    entryDate.setHours(0, 0, 0, 0);

    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - i);
    expectedDate.setHours(0, 0, 0, 0);

    if (entryDate.getTime() === expectedDate.getTime()) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Calculate average mood score
 */
export function calculateAverageMood(history: MoodEntry[]): number {
  if (history.length === 0) return 3; // neutral

  const total = history.reduce((sum, entry) => 
    sum + (MOOD_SCORES[entry.mood] || 3), 0
  );
  
  return total / history.length;
}

/**
 * Find most common mood
 */
export function findMostCommonMood(history: MoodEntry[]): string {
  if (history.length === 0) return 'neutral';

  const counts: Record<string, number> = {};
  history.forEach(entry => {
    counts[entry.mood] = (counts[entry.mood] || 0) + 1;
  });

  const [mostCommon] = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])[0] || ['neutral', 0];

  return mostCommon;
}

/**
 * Calculate mood variance (emotional stability indicator)
 */
export function calculateMoodVariance(history: MoodEntry[]): number {
  if (history.length < 2) return 0;

  const scores = history.map(entry => MOOD_SCORES[entry.mood] || 3);
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const variance = scores.reduce((sum, score) => 
    sum + Math.pow(score - mean, 2), 0
  ) / scores.length;

  return variance;
}

/**
 * Determine mood trend (improving/declining/stable)
 */
export function calculateMoodTrend(
  history: MoodEntry[], 
  days: number = 14
): 'improving' | 'declining' | 'stable' {
  const recent = history.slice(-days);
  if (recent.length < 4) return 'stable';

  const midpoint = Math.floor(recent.length / 2);
  const firstHalf = recent.slice(0, midpoint);
  const secondHalf = recent.slice(midpoint);

  const firstAvg = calculateAverageMood(firstHalf);
  const secondAvg = calculateAverageMood(secondHalf);

  const diff = secondAvg - firstAvg;

  if (diff > 0.5) return 'improving';
  if (diff < -0.5) return 'declining';
  return 'stable';
}

/**
 * Check if mood pattern indicates distress
 */
export function detectDistressPattern(history: MoodEntry[]): {
  isDistressed: boolean;
  severity: 'low' | 'medium' | 'high';
  reason: string;
} {
  const recent = history.slice(-10);
  
  if (recent.length < 3) {
    return { isDistressed: false, severity: 'low', reason: '' };
  }

  const negativeMoods = recent.filter(e => 
    ['sad', 'stressed', 'angry', 'anxious'].includes(e.mood)
  );

  const negativeRatio = negativeMoods.length / recent.length;

  if (negativeRatio >= 0.7) {
    return {
      isDistressed: true,
      severity: 'high',
      reason: '7+ negative moods in last 10 entries'
    };
  }

  if (negativeRatio >= 0.5) {
    return {
      isDistressed: true,
      severity: 'medium',
      reason: 'Consistent negative emotions detected'
    };
  }

  // Check for declining trend
  const trend = calculateMoodTrend(history, 7);
  if (trend === 'declining') {
    return {
      isDistressed: true,
      severity: 'low',
      reason: 'Mood declining over past week'
    };
  }

  return { isDistressed: false, severity: 'low', reason: '' };
}

/**
 * Get mood entries for specific time range
 */
export function getEntriesInRange(
  history: MoodEntry[],
  days: number
): MoodEntry[] {
  const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
  return history.filter(entry => 
    new Date(entry.timestamp).getTime() >= cutoff
  );
}

/**
 * Group entries by date
 */
export function groupEntriesByDate(
  history: MoodEntry[]
): Map<string, MoodEntry[]> {
  const grouped = new Map<string, MoodEntry[]>();

  history.forEach(entry => {
    const date = new Date(entry.timestamp).toDateString();
    if (!grouped.has(date)) {
      grouped.set(date, []);
    }
    grouped.get(date)!.push(entry);
  });

  return grouped;
}

/**
 * Get mood emoji
 */
export function getMoodEmoji(mood: string): string {
  return MOOD_EMOJIS[mood] || '😐';
}
