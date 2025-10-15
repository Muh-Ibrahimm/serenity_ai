// AI-related type definitions

export type Sentiment = 'positive' | 'negative' | 'neutral';
export type Emotion = 'joy' | 'anger' | 'fear' | 'sadness' | 'surprise' | 'disgust' | 'neutral';

export interface SentimentResult {
  sentiment: Sentiment;
  confidence: number;
}

export interface EmotionResult {
  emotion: Emotion;
  confidence: number;
}

export interface AnalysisResult {
  sentiment: SentimentResult;
  emotion: EmotionResult;
  text: string;
  timestamp: string;
}

export interface ModelConfig {
  modelPath: string;
  maxSequenceLength: number;
  vocabularySize: number;
  labels: string[];
}

export interface AIPerformanceMetrics {
  initializationTime: number;
  averageInferenceTime: number;
  memoryUsage: number;
  backend: 'wasm' | 'webgl' | 'webgpu' | 'cpu';
}

// Map emotion types to mood types for compatibility with existing system
export const emotionToMoodMap: Record<Emotion, string> = {
  joy: 'happy',
  sadness: 'sad',
  anger: 'angry',
  fear: 'stressed',
  surprise: 'content',
  disgust: 'stressed',
  neutral: 'neutral'
};

// Map sentiment to mood for compatibility
export const sentimentToMoodMap: Record<Sentiment, string> = {
  positive: 'happy',
  negative: 'sad',
  neutral: 'neutral'
};
