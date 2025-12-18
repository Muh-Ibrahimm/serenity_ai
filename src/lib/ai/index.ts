// Main export for AI services
import { sentimentAnalyzer } from './sentiment';
import { emotionDetector } from './emotion';
import { entityRecognizer } from './entities';
import { topicModeler } from './topics';
import { languageDetector } from './language';

export * from './language';
import { TextPreprocessor } from './preprocess';

export * from './config';
export * from './preprocess';
export * from './sentiment';
export * from './emotion';
export * from './entities';
export * from './topics';
export * from './language';

/**
 * Main NLP service that provides high-level text analysis
 */
export class NLPService {
  private static instance: NLPService;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): NLPService {
    if (!NLPService.instance) {
      NLPService.instance = new NLPService();
    }
    return NLPService.instance;
  }

  /**
   * Initialize all NLP models
   */
  async initialize() {
    if (this.isInitialized) return;

    try {
      console.log('Initializing NLP services...');
      
      // Initialize all models in parallel
      await Promise.all([
        sentimentAnalyzer.initialize(),
        emotionDetector.initialize(),
        entityRecognizer.initialize(),
        topicModeler.initialize(),
        languageDetector.initialize()
      ]);
      
      this.isInitialized = true;
      console.log('NLP services initialized successfully');
    } catch (error) {
      console.error('Failed to initialize NLP services:', error);
      throw error;
    }
  }

  /**
   * Analyze text for sentiment and emotion
   */
  async analyzeText(text: string) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Run all analyses in parallel
    const [sentiment, emotion, entities, topics, language] = await Promise.all([
      sentimentAnalyzer.analyze(text),
      emotionDetector.detect(text),
      entityRecognizer.recognize(text),
      topicModeler.extractTopics(text),
      languageDetector.detect(text)
    ]);

    // Extract key phrases
    const keyPhrases = TextPreprocessor.extractKeyPhrases(text);

    return {
      text,
      sentiment,
      emotion: {
        ...emotion,
        emotions: Object.entries(emotion.scores).map(([label, score]) => ({
          label,
          score
        }))
      },
      entities,
      topics,
      language,
      keyPhrases,
      timestamp: new Date().toISOString(),
      
      // Helper methods
      isPositive: () => sentiment.label === 'positive',
      isNegative: () => sentiment.label === 'negative',
      getDominantEmotion: () => emotion.dominantEmotion,
      getEmotionScore: (emotionType: string) => 
        emotionType in emotion.scores ? emotion.scores[emotionType as keyof typeof emotion.scores] : 0,
      getSentimentScore: () => sentiment.scores.positive - sentiment.scores.negative,
      getEntitiesByType: (type: string) => entities.filter((entity) => entity.label === type),
      getMainTopics: (count: number = 3) => topics.topics.slice(0, count)
    };
  }

  /**
   * Get a summary of the text analysis
   */
  async getTextSummary(text: string) {
    const analysis = await this.analyzeText(text);
    
    return {
      text: analysis.text,
      sentiment: analysis.sentiment.label,
      sentimentScore: analysis.getSentimentScore(),
      dominantEmotion: analysis.emotion.dominantEmotion,
      emotionScores: analysis.emotion.scores,
      keyPhrases: analysis.keyPhrases,
      timestamp: analysis.timestamp
    };
  }

  /**
   * Clean up resources
   */
  dispose() {
    sentimentAnalyzer.dispose();
    emotionDetector.dispose();
    this.isInitialized = false;
  }
}

// Singleton instance
export const nlpService = NLPService.getInstance();

// Initialize automatically when imported
nlpService.initialize().catch(console.error);
