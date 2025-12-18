export type Mood = 'awful' | 'bad' | 'neutral' | 'good' | 'great';

export const MoodEmoji: Record<Mood, string> = {
  awful: '😩',
  bad: '😔',
  neutral: '😐',
  good: '🙂',
  great: '😊',
};

export const MoodLabel: Record<Mood, string> = {
  awful: 'Awful',
  bad: 'Bad',
  neutral: 'Neutral',
  good: 'Good',
  great: 'Great',
};

export interface SentimentAnalysis {
  label: 'negative' | 'neutral' | 'positive';
  score: number;
  scores: {
    negative: number;
    neutral: number;
    positive: number;
  };
}

export interface EmotionAnalysis {
  dominantEmotion: string;
  scores: Record<string, number>;
  emotions: Array<{ label: string; score: number }>;
}

export interface Entity {
  text: string;
  label: string;
  score: number;
  start: number;
  end: number;
}

export interface Topic {
  id: number;
  label: string;
  keywords: string[];
  score: number;
}

export interface TopicAnalysis {
  topics: Topic[];
  documentTopics: Record<number, number>;
  keywords: string[];
}

export interface LanguageAnalysis {
  language: string;
  score: number;
  isReliable: boolean;
}

export interface MoodEntry {
  id: string;
  mood: Mood;
  note?: string;
  timestamp: string;
  userId?: string;
  analysis?: {
    sentiment?: SentimentAnalysis;
    emotion?: EmotionAnalysis;
    entities?: Entity[];
    topics?: TopicAnalysis;
    language?: LanguageAnalysis;
    keyPhrases?: string[];
  };
}

export interface MoodStatistics {
  averageMood: number;
  moodCounts: Record<Mood, number>;
  streak: number;
  lastLogged: string | null;
}
