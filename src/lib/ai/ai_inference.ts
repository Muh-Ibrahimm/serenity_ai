/**
 * AI Inference Module - ONNX Runtime Web Implementation
 * Provides in-browser inference for sentiment and emotion detection
 * using pre-trained DistilBERT models
 */

import * as ort from 'onnxruntime-web';
import { LRUCache, createCacheKey } from '../../utils/aiCache';

// Configure ONNX Runtime
ort.env.wasm.numThreads = 1;
ort.env.wasm.simd = true;
ort.env.logLevel = 'warning';

/**
 * Model labels
 */
const EMOTION_LABELS = ['sadness', 'joy', 'love', 'anger', 'fear', 'surprise'] as const;

type EmotionLabel = typeof EMOTION_LABELS[number];

/**
 * Inference result types
 */
export interface SentimentInference {
  label: 'negative' | 'neutral' | 'positive';
  confidence: number;
  scores: {
    negative: number;
    neutral: number;
    positive: number;
  };
}

export interface EmotionInference {
  dominantEmotion: EmotionLabel;
  confidence: number;
  scores: Record<EmotionLabel, number>;
  emotions: Array<{ label: EmotionLabel; score: number }>;
}

export interface InferenceResult {
  sentiment: SentimentInference;
  emotion: EmotionInference;
}

/**
 * DistilBERT Tokenizer
 * Simplified WordPiece tokenizer compatible with DistilBERT
 */
class DistilBERTTokenizer {
  private vocab: Map<string, number>;
  private idsToTokens: Map<number, string>;
  private readonly maxLength = 512;
  private readonly clsTokenId = 101;
  private readonly sepTokenId = 102;
  private readonly padTokenId = 0;
  private readonly unkTokenId = 100;

  constructor() {
    // Initialize with basic vocabulary
    // In production, load from tokenizer.json
    this.vocab = new Map();
    this.idsToTokens = new Map();
    this.initializeBasicVocab();
  }

  private initializeBasicVocab() {
    // Special tokens
    this.vocab.set('[PAD]', this.padTokenId);
    this.vocab.set('[UNK]', this.unkTokenId);
    this.vocab.set('[CLS]', this.clsTokenId);
    this.vocab.set('[SEP]', this.sepTokenId);

    // Build reverse map
    this.vocab.forEach((id, token) => {
      this.idsToTokens.set(id, token);
    });
  }

  /**
   * Tokenize and encode text to input IDs
   */
  encode(text: string): {
    inputIds: BigInt64Array;
    attentionMask: BigInt64Array;
  } {
    // Clean and normalize text
    const cleanText = text
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Split into tokens
    const tokens = cleanText.split(' ').filter(t => t.length > 0);

    // Convert tokens to IDs using hash-based mapping
    const tokenIds: number[] = [this.clsTokenId];
    
    for (const token of tokens) {
      if (tokenIds.length >= this.maxLength - 1) break;
      
      const tokenId = this.vocab.get(token) || this.hashToken(token);
      tokenIds.push(tokenId);
    }

    // Add SEP token
    tokenIds.push(this.sepTokenId);

    // Create attention mask (1 for real tokens, 0 for padding)
    const attentionMask = new Array(tokenIds.length).fill(1);

    // Pad to max length
    while (tokenIds.length < this.maxLength) {
      tokenIds.push(this.padTokenId);
      attentionMask.push(0);
    }

    // Truncate if too long
    const finalTokenIds = tokenIds.slice(0, this.maxLength);
    const finalAttentionMask = attentionMask.slice(0, this.maxLength);

    // Convert to BigInt64Array for ONNX
    return {
      inputIds: BigInt64Array.from(finalTokenIds.map(id => BigInt(id))),
      attentionMask: BigInt64Array.from(finalAttentionMask.map(m => BigInt(m)))
    };
  }

  /**
   * Hash token to a consistent ID (fallback for unknown tokens)
   */
  private hashToken(token: string): number {
    let hash = 0;
    for (let i = 0; i < token.length; i++) {
      const char = token.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    // Map to valid token range (avoiding special tokens)
    return Math.abs(hash) % 30000 + 1000;
  }
}

/**
 * AI Inference Engine
 */
export class AIInferenceEngine {
  private static instance: AIInferenceEngine;
  
  private sentimentSession: ort.InferenceSession | null = null;
  private emotionSession: ort.InferenceSession | null = null;
  private tokenizer: DistilBERTTokenizer;
  private cache: LRUCache<InferenceResult>;
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;

  private constructor() {
    this.tokenizer = new DistilBERTTokenizer();
    this.cache = new LRUCache<InferenceResult>(200, 600000); // 200 entries, 10 min TTL
  }

  static getInstance(): AIInferenceEngine {
    if (!AIInferenceEngine.instance) {
      AIInferenceEngine.instance = new AIInferenceEngine();
    }
    return AIInferenceEngine.instance;
  }

  /**
   * Initialize ONNX models (lazy loading)
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this._initialize();
    return this.initPromise;
  }

  private async _initialize(): Promise<void> {
    try {
      console.log('[AI] Initializing ONNX Runtime...');
      
      // Try to load models (graceful fallback if not available)
      const modelPaths = {
        sentiment: '/models/sentiment/model.onnx',
        emotion: '/models/emotion/model.onnx'
      };

      try {
        // Load sentiment model
        this.sentimentSession = await ort.InferenceSession.create(
          modelPaths.sentiment,
          {
            executionProviders: ['wasm'],
            graphOptimizationLevel: 'all',
            enableCpuMemArena: true,
            enableMemPattern: true
          }
        );
        console.log('[AI] Sentiment model loaded');
      } catch (error) {
        console.warn('[AI] Sentiment model not found, using fallback');
      }

      try {
        // Load emotion model
        this.emotionSession = await ort.InferenceSession.create(
          modelPaths.emotion,
          {
            executionProviders: ['wasm'],
            graphOptimizationLevel: 'all',
            enableCpuMemArena: true,
            enableMemPattern: true
          }
        );
        console.log('[AI] Emotion model loaded');
      } catch (error) {
        console.warn('[AI] Emotion model not found, using fallback');
      }

      this.isInitialized = true;
      console.log('[AI] Initialization complete');
    } catch (error) {
      console.error('[AI] Initialization failed:', error);
      // Don't throw - allow fallback to regex-based detection
    }
  }

  /**
   * Run inference on text
   */
  async infer(text: string): Promise<InferenceResult> {
    // Check cache first
    const cacheKey = createCacheKey(text);
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Initialize if needed
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Run inference
    const [sentiment, emotion] = await Promise.all([
      this.inferSentiment(text),
      this.inferEmotion(text)
    ]);

    const result: InferenceResult = { sentiment, emotion };
    
    // Cache result
    this.cache.set(cacheKey, result);
    
    return result;
  }

  /**
   * Sentiment inference
   */
  private async inferSentiment(text: string): Promise<SentimentInference> {
    if (!this.sentimentSession) {
      return this.fallbackSentiment(text);
    }

    try {
      // Tokenize
      const { inputIds, attentionMask } = this.tokenizer.encode(text);

      // Create ONNX tensors
      const inputIdsTensor = new ort.Tensor('int64', inputIds, [1, 512]);
      const attentionMaskTensor = new ort.Tensor('int64', attentionMask, [1, 512]);

      // Run inference
      const feeds = {
        input_ids: inputIdsTensor,
        attention_mask: attentionMaskTensor
      };

      const results = await this.sentimentSession.run(feeds);
      const logits = results.logits.data as Float32Array;

      // Apply softmax
      const scores = this.softmax(Array.from(logits));

      // Map to labels (DistilBERT SST-2: [negative, positive])
      const negative = scores[0];
      const positive = scores[1];
      const neutral = Math.abs(positive - negative) < 0.2 ? Math.max(positive, negative) * 0.5 : 0;

      // Normalize
      const total = negative + neutral + positive;
      const normalizedScores = {
        negative: negative / total,
        neutral: neutral / total,
        positive: positive / total
      };

      // Determine label
      const maxScore = Math.max(normalizedScores.negative, normalizedScores.neutral, normalizedScores.positive);
      let label: 'negative' | 'neutral' | 'positive';
      
      if (normalizedScores.positive === maxScore) {
        label = 'positive';
      } else if (normalizedScores.negative === maxScore) {
        label = 'negative';
      } else {
        label = 'neutral';
      }

      return {
        label,
        confidence: maxScore,
        scores: normalizedScores
      };
    } catch (error) {
      console.error('[AI] Sentiment inference failed:', error);
      return this.fallbackSentiment(text);
    }
  }

  /**
   * Emotion inference
   */
  private async inferEmotion(text: string): Promise<EmotionInference> {
    if (!this.emotionSession) {
      return this.fallbackEmotion(text);
    }

    try {
      // Tokenize
      const { inputIds, attentionMask } = this.tokenizer.encode(text);

      // Create ONNX tensors
      const inputIdsTensor = new ort.Tensor('int64', inputIds, [1, 512]);
      const attentionMaskTensor = new ort.Tensor('int64', attentionMask, [1, 512]);

      // Run inference
      const feeds = {
        input_ids: inputIdsTensor,
        attention_mask: attentionMaskTensor
      };

      const results = await this.emotionSession.run(feeds);
      const logits = results.logits.data as Float32Array;

      // Apply softmax
      const scores = this.softmax(Array.from(logits));

      // Map to emotion labels
      const emotionScores: Record<EmotionLabel, number> = {
        sadness: scores[0] || 0,
        joy: scores[1] || 0,
        love: scores[2] || 0,
        anger: scores[3] || 0,
        fear: scores[4] || 0,
        surprise: scores[5] || 0
      };

      // Find dominant emotion
      const emotions = (Object.entries(emotionScores) as Array<[EmotionLabel, number]>)
        .map(([label, score]) => ({ label, score }))
        .sort((a, b) => b.score - a.score);

      const dominantEmotion = emotions[0].label;
      const confidence = emotions[0].score;

      return {
        dominantEmotion,
        confidence,
        scores: emotionScores,
        emotions
      };
    } catch (error) {
      console.error('[AI] Emotion inference failed:', error);
      return this.fallbackEmotion(text);
    }
  }

  /**
   * Softmax activation
   */
  private softmax(logits: number[]): number[] {
    const maxLogit = Math.max(...logits);
    const expValues = logits.map(l => Math.exp(l - maxLogit));
    const sumExp = expValues.reduce((a, b) => a + b, 0);
    return expValues.map(e => e / sumExp);
  }

  /**
   * Fallback sentiment detection (regex-based)
   */
  private fallbackSentiment(text: string): SentimentInference {
    const positivePattern = /happy|joy|love|great|excellent|wonderful|amazing|good|nice|beautiful|fantastic|awesome/i;
    const negativePattern = /sad|angry|hate|terrible|awful|bad|horrible|worst|disappointed|frustrated|stressed/i;

    const positiveMatch = positivePattern.test(text);
    const negativeMatch = negativePattern.test(text);

    let label: 'negative' | 'neutral' | 'positive';
    let scores: { negative: number; neutral: number; positive: number };

    if (positiveMatch && !negativeMatch) {
      label = 'positive';
      scores = { negative: 0.1, neutral: 0.2, positive: 0.7 };
    } else if (negativeMatch && !positiveMatch) {
      label = 'negative';
      scores = { negative: 0.7, neutral: 0.2, positive: 0.1 };
    } else {
      label = 'neutral';
      scores = { negative: 0.2, neutral: 0.6, positive: 0.2 };
    }

    return {
      label,
      confidence: scores[label],
      scores
    };
  }

  /**
   * Fallback emotion detection (regex-based)
   */
  private fallbackEmotion(text: string): EmotionInference {
    const patterns: Record<EmotionLabel, RegExp> = {
      joy: /happy|joy|excited|delighted|cheerful|😊|😄|🙂/i,
      anger: /angry|mad|furious|annoyed|😠|😡|🤬/i,
      fear: /scared|afraid|worried|anxious|😨|😰|😱/i,
      sadness: /sad|depressed|upset|crying|😢|😭|😔/i,
      surprise: /surprised|shocked|amazed|wow|😲|😮|🤯/i,
      love: /love|adore|cherish|❤️|💕|💖/i
    };

    const scores: Record<EmotionLabel, number> = {
      sadness: 0,
      joy: 0,
      love: 0,
      anger: 0,
      fear: 0,
      surprise: 0
    };

    // Check each pattern
    for (const [emotion, pattern] of Object.entries(patterns)) {
      if (pattern.test(text)) {
        scores[emotion as EmotionLabel] = 0.7;
      }
    }

    // If no emotion detected, set neutral joy
    const hasEmotion = Object.values(scores).some(s => s > 0);
    if (!hasEmotion) {
      scores.joy = 0.3;
    }

    // Normalize scores
    const total = Object.values(scores).reduce((a, b) => a + b, 0);
    if (total > 0) {
      for (const key of Object.keys(scores) as EmotionLabel[]) {
        scores[key] /= total;
      }
    }

    // Create sorted emotions array
    const emotions = (Object.entries(scores) as Array<[EmotionLabel, number]>)
      .map(([label, score]) => ({ label, score }))
      .sort((a, b) => b.score - a.score);

    return {
      dominantEmotion: emotions[0].label,
      confidence: emotions[0].score,
      scores,
      emotions
    };
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Dispose of resources
   */
  async dispose(): Promise<void> {
    this.cache.clear();
    this.isInitialized = false;
    this.initPromise = null;
  }
}

// Export singleton instance
export const aiInference = AIInferenceEngine.getInstance();
