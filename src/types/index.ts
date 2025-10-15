export type Mood = 'happy' | 'content' | 'calm' | 'neutral' | 'sad' | 'stressed' | 'angry';

export interface MoodEntry {
  id: string;
  mood: Mood;
  timestamp: string;
  note?: string;
  source?: 'manual' | 'auto';
  // AI analysis results
  sentiment?: {
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number;
  };
  emotion?: {
    emotion: 'joy' | 'anger' | 'fear' | 'sadness' | 'surprise' | 'disgust' | 'neutral';
    confidence: number;
  };
  analyzedText?: string;
}

export interface Quote {
  text: string;
  author: string;
}

export interface MoodStatistics {
  averageMood: number;
  mostCommonMood: Mood;
  streakDays: number;
}

// Re-export AI types
export * from './ai';