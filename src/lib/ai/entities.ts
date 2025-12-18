import * as tf from '@tensorflow/tfjs';
import { NLPConfig } from './config';
import { TextPreprocessor } from './preprocess';

export type EntityType = 
  | 'PERSON'       // People, including fictional
  | 'NORP'         // Nationalities, religious or political groups
  | 'FAC'          // Buildings, airports, highways, etc.
  | 'ORG'          // Companies, agencies, institutions, etc.
  | 'GPE'          // Countries, cities, states
  | 'LOC'          // Non-GPE locations, mountain ranges, bodies of water
  | 'PRODUCT'      // Objects, vehicles, foods, etc.
  | 'EVENT'        // Named hurricanes, battles, wars, sports events, etc.
  | 'WORK_OF_ART'  // Titles of books, songs, etc.
  | 'LAW'          // Named documents made into laws
  | 'LANGUAGE'     // Any named language
  | 'DATE'         // Absolute or relative dates or periods
  | 'TIME'         // Times smaller than a day
  | 'PERCENT'      // Percentage
  | 'MONEY'        // Monetary values
  | 'QUANTITY'     // Measurements
  | 'ORDINAL'      // "first", "second", etc.
  | 'CARDINAL';    // Numerals that don't fall under another type

export interface Entity {
  text: string;
  label: EntityType;
  score: number;
  start: number;
  end: number;
}

export class EntityRecognizer {
  private model: tf.LayersModel | null = null;
  private isInitialized = false;
  private cache = new Map<string, Entity[]>();
  private labelMap: Record<number, EntityType> = {};

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Load the NER model
      this.model = await tf.loadLayersModel(NLPConfig.models.paths.ner);
      
      // Initialize label map (this would come from the model's config in a real implementation)
      this.labelMap = {
        0: 'PERSON',
        1: 'NORP',
        2: 'FAC',
        3: 'ORG',
        4: 'GPE',
        5: 'LOC',
        6: 'PRODUCT',
        7: 'EVENT',
        8: 'WORK_OF_ART',
        9: 'LAW',
        10: 'LANGUAGE',
        11: 'DATE',
        12: 'TIME',
        13: 'PERCENT',
        14: 'MONEY',
        15: 'QUANTITY',
        16: 'ORDINAL',
        17: 'CARDINAL'
      };
      
      // Warm up the model
      if (NLPConfig.performance.warmup) {
        await this.recognize('John Doe works at Google in New York.');
      }
      
      this.isInitialized = true;
      console.log('Entity recognizer initialized');
    } catch (error) {
      console.error('Failed to initialize entity recognizer:', error);
      throw error;
    }
  }

  /**
   * Recognize named entities in text
   */
  async recognize(text: string): Promise<Entity[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Check cache first
    const cacheKey = `ner:${text}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      // In a real implementation, this would use the actual model
      // For now, we'll return a mock implementation
      const mockEntities: Entity[] = [
        {
          text: 'John Doe',
          label: 'PERSON',
          score: 0.95,
          start: 0,
          end: 8
        },
        {
          text: 'Google',
          label: 'ORG',
          score: 0.98,
          start: 20,
          end: 26
        },
        {
          text: 'New York',
          label: 'GPE',
          score: 0.97,
          start: 30,
          end: 38
        }
      ];

      // Cache result
      if (this.cache.size >= NLPConfig.performance.cacheSize) {
        const firstKey = this.cache.keys().next().value;
        this.cache.delete(firstKey);
      }
      this.cache.set(cacheKey, mockEntities);

      return mockEntities;
    } catch (error) {
      console.error('Error in entity recognition:', error);
      return [];
    }
  }

  /**
   * Get entities of a specific type
   */
  async getEntitiesByType(text: string, type: EntityType): Promise<Entity[]> {
    const entities = await this.recognize(text);
    return entities.filter(entity => entity.label === type);
  }

  /**
   * Check if text contains a specific entity
   */
  async hasEntity(text: string, entityText: string, type?: EntityType): Promise<boolean> {
    const entities = await this.recognize(text);
    return entities.some(entity => 
      entity.text.toLowerCase() === entityText.toLowerCase() && 
      (!type || entity.label === type)
    );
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
export const entityRecognizer = new EntityRecognizer();
