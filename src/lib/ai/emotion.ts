import { aiInference } from './ai_inference';
import type { EmotionInference } from './ai_inference';

type Emotion = 'anger' | 'fear' | 'joy' | 'love' | 'sadness' | 'surprise';

export type EmotionResult = EmotionInference & {
  label: Emotion;
  score: number;
};

export class EmotionDetector {
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Initialize AI inference engine
      await aiInference.initialize();
      
      this.isInitialized = true;
      console.log('[NLP] Emotion detector initialized');
    } catch (error) {
      console.warn('[NLP] Emotion detector initialization failed, using fallback:', error);
      // Don't throw - fallback will be used
    }
  }

  /**
   * Detect emotions in the input text
   */
  async detect(text: string): Promise<EmotionResult> {
    if (!text || text.trim().length === 0) {
      return {
        label: 'joy' as Emotion,
        score: 0.5,
        dominantEmotion: 'joy',
        confidence: 0.5,
        scores: {
          sadness: 0,
          joy: 0.5,
          love: 0,
          anger: 0,
          fear: 0,
          surprise: 0
        },
        emotions: [{ label: 'joy', score: 0.5 }]
      };
    }

    try {
      // Use AI inference engine
      const result = await aiInference.infer(text);
      return {
        ...result.emotion,
        label: result.emotion.dominantEmotion as Emotion,
        score: result.emotion.confidence
      };
    } catch (error) {
      console.error('[NLP] Emotion detection error:', error);
      // Return joy as fallback
      return {
        label: 'joy' as Emotion,
        score: 0.3,
        dominantEmotion: 'joy',
        confidence: 0.3,
        scores: {
          sadness: 0.1,
          joy: 0.3,
          love: 0.1,
          anger: 0.1,
          fear: 0.1,
          surprise: 0.1
        },
        emotions: [{ label: 'joy', score: 0.3 }]
      };
    }
  }

  /**
   * Get the dominant emotion from text
   */
  async getDominantEmotion(text: string): Promise<Emotion> {
    const result = await this.detect(text);
    return result.dominantEmotion;
  }

  /**
   * Check if text contains a specific emotion above threshold
   */
  async hasEmotion(
    text: string, 
    emotion: Emotion, 
    threshold: number = NLPConfig.models.emotion.threshold
  ): Promise<boolean> {
    const result = await this.detect(text);
    return result.scores[emotion] >= threshold;
  }

  /**
   * Get emotion intensity for a specific emotion
   */
  async getEmotionIntensity(
    text: string, 
    emotion: Emotion
  ): Promise<number> {
    const result = await this.detect(text);
    return result.scores[emotion] || 0;
  }

  /**
   * Get all emotions with their scores
   */
  async getAllEmotions(text: string): Promise<Array<{ label: Emotion; score: number }>> {
    const result = await this.detect(text);
    return result.emotions;
  }

  /**
   * Dispose of model and clear cache
   */
  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    this.cache.clear();
    this.isInitialized = false;
  }

  private getNeutralResult(): EmotionResult {
    const neutralScores = NLPConfig.models.emotion.labels.reduce((acc, label) => ({
      ...acc,
      [label]: label === 'neutral' ? 1 : 0
    }), {} as Record<Emotion, number>);

    return {
      label: 'neutral',
      score: 1,
      scores: neutralScores,
      dominantEmotion: 'neutral',
      emotions: Object.entries(neutralScores).map(([label, score]) => ({
        label: label as Emotion,
        score
      }))
    };
  }
}

// Singleton instance
export const emotionDetector = new EmotionDetector();
