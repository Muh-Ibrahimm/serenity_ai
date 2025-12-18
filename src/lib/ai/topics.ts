import * as tf from '@tensorflow/tfjs';
import { NLPConfig } from './config';
import { TextPreprocessor } from './preprocess';

export type Topic = {
  id: number;
  label: string;
  keywords: string[];
  score: number;
};

export type TopicModelResult = {
  topics: Topic[];
  documentTopics: Record<number, number>; // topicId -> score
  keywords: string[];
};

export class TopicModeler {
  private model: tf.LayersModel | null = null;
  private isInitialized = false;
  private cache = new Map<string, TopicModelResult>();
  private topicLabels: Record<number, string> = {};
  private numTopics = 10; // Default number of topics

  async initialize() {
    if (this.isInitialized) return;

    try {
      // In a real implementation, we would load a pre-trained topic model
      // this.model = await tf.loadLayersModel(NLPConfig.models.paths.topicModel);
      
      // For now, we'll use a simple mock implementation
      this.topicLabels = {
        0: 'Health & Wellness',
        1: 'Work & Career',
        2: 'Relationships',
        3: 'Personal Growth',
        4: 'Hobbies & Interests',
        5: 'Finance',
        6: 'Education',
        7: 'Technology',
        8: 'Entertainment',
        9: 'Travel'
      };
      
      this.isInitialized = true;
      console.log('Topic modeler initialized');
    } catch (error) {
      console.error('Failed to initialize topic modeler:', error);
      throw error;
    }
  }

  /**
   * Extract topics from text
   */
  async extractTopics(text: string, numTopics: number = 5): Promise<TopicModelResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Check cache first
    const cacheKey = `topics:${text}:${numTopics}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      // In a real implementation, this would use the actual model
      // For now, we'll return mock data
      const keywords = TextPreprocessor.extractKeyPhrases(text, 10);
      
      // Generate mock topics
      const topics: Topic[] = Array.from({ length: numTopics }, (_, i) => ({
        id: i,
        label: this.topicLabels[i] || `Topic ${i + 1}`,
        keywords: [
          keywords[0] || 'keyword1',
          keywords[1] || 'keyword2',
          keywords[2] || 'keyword3'
        ],
        score: Math.random() * 0.5 + 0.5 // Random score between 0.5 and 1.0
      }));

      // Generate mock document topics
      const documentTopics: Record<number, number> = {};
      topics.forEach((topic, i) => {
        documentTopics[topic.id] = 1 / (i + 1); // Decreasing scores
      });

      const result: TopicModelResult = {
        topics,
        documentTopics,
        keywords
      };

      // Cache result
      if (this.cache.size >= NLPConfig.performance.cacheSize) {
        const firstKey = this.cache.keys().next().value;
        this.cache.delete(firstKey);
      }
      this.cache.set(cacheKey, result);

      return result;
    } catch (error) {
      console.error('Error in topic modeling:', error);
      return {
        topics: [],
        documentTopics: {},
        keywords: []
      };
    }
  }

  /**
   * Get the most relevant topics for a document
   */
  async getMainTopics(text: string, count: number = 3): Promise<Topic[]> {
    const { topics } = await this.extractTopics(text, count);
    return topics.slice(0, count);
  }

  /**
   * Get documents similar to the input text based on topics
   */
  async findSimilarDocuments(
    text: string, 
    documents: string[], 
    topK: number = 3
  ): Promise<{text: string, score: number}[]> {
    const { documentTopics: queryTopics } = await this.extractTopics(text);
    
    const similarities = await Promise.all(
      documents.map(async doc => {
        const { documentTopics: docTopics } = await this.extractTopics(doc);
        const score = this.cosineSimilarity(queryTopics, docTopics);
        return { text: doc, score };
      })
    );

    return similarities
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  /**
   * Calculate cosine similarity between two topic distributions
   */
  private cosineSimilarity(
    a: Record<number, number>,
    b: Record<number, number>
  ): number {
    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)].map(Number));
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (const key of allKeys) {
      const aVal = a[key] || 0;
      const bVal = b[key] || 0;
      dotProduct += aVal * bVal;
      normA += aVal * aVal;
      normB += bVal * bVal;
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB) + 1e-10);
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
export const topicModeler = new TopicModeler();
