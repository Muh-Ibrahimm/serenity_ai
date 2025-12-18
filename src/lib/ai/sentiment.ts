import { aiInference } from './ai_inference';
import type { SentimentInference } from './ai_inference';

export type SentimentResult = SentimentInference;

export class SentimentAnalyzer {
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Initialize AI inference engine
      await aiInference.initialize();
      
      this.isInitialized = true;
      console.log('[NLP] Sentiment analyzer initialized');
    } catch (error) {
      console.warn('[NLP] Sentiment analyzer initialization failed, using fallback:', error);
      // Don't throw - fallback will be used
    }
  }

  /**
   * Analyze sentiment of the input text
   */
  async analyze(text: string): Promise<SentimentResult> {
    if (!text || text.trim().length === 0) {
      return {
        label: 'neutral',
        confidence: 1,
        scores: { negative: 0, neutral: 1, positive: 0 }
      };
    }

    try {
      // Use AI inference engine
      const result = await aiInference.infer(text);
      return result.sentiment;
    } catch (error) {
      console.error('[NLP] Sentiment analysis error:', error);
      // Return neutral as fallback
      return {
        label: 'neutral',
        confidence: 0.5,
        scores: { negative: 0.2, neutral: 0.6, positive: 0.2 }
      };
    }
  }

  /**
   * Get sentiment score in range [-1, 1] where:
   * -1 = very negative
   * 0 = neutral
   * 1 = very positive
   */
  async getSentimentScore(text: string): Promise<number> {
    const { scores } = await this.analyze(text);
    return scores.positive - scores.negative;
  }

  /**
   * Check if text has positive sentiment
   */
  async isPositive(text: string, threshold: number = 0.5): Promise<boolean> {
    const { score, label } = await this.analyze(text);
    return label === 'positive' && score >= threshold;
  }

  /**
   * Check if text has negative sentiment
   */
  async isNegative(text: string, threshold: number = 0.5): Promise<boolean> {
    const { score, label } = await this.analyze(text);
    return label === 'negative' && score >= threshold;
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
}

// Singleton instance
export const sentimentAnalyzer = new SentimentAnalyzer();
