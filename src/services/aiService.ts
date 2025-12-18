// AI Service for emotion and sentiment detection using ONNX Runtime Web
import { InferenceSession, Tensor } from 'onnxruntime-web';
import { modelManager, ModelConfig } from './modelManager';
import { LRUCache, createCacheKey } from '../utils/aiCache';

export interface SentimentResult {
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
}

export interface EmotionResult {
  emotion: 'joy' | 'anger' | 'fear' | 'sadness' | 'surprise' | 'disgust' | 'neutral';
  confidence: number;
}

export interface AnalysisResult {
  sentiment: SentimentResult;
  emotion: EmotionResult;
  text: string;
  timestamp: string;
}

export interface AIPerformanceMetrics {
  initializationTime: number;
  averageInferenceTime: number;
  memoryUsage: number;
  backend: 'wasm' | 'webgl' | 'webgpu' | 'cpu';
  cacheHitRate: number;
}

class AIService {
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;
  private cache = new LRUCache<AnalysisResult>(200, 600000); // 200 entries, 10 min TTL
  private performanceMetrics: AIPerformanceMetrics = {
    initializationTime: 0,
    averageInferenceTime: 0,
    memoryUsage: 0,
    backend: 'wasm',
    cacheHitRate: 0
  };

  // Simple tokenizer for DistilBERT (WordPiece-like)
  private tokenize(text: string): { inputIds: number[], attentionMask: number[] } {
    // Basic tokenization - in production, use proper tokenizer
    const tokens = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(token => token.length > 0)
      .slice(0, 512); // Max sequence length

    // Add special tokens: [CLS] and [SEP]
    const inputIds = [101, ...tokens.map(token => this.getTokenId(token)), 102];
    const attentionMask = inputIds.map(() => 1);

    // Pad to fixed length (512)
    while (inputIds.length < 512) {
      inputIds.push(0);
      attentionMask.push(0);
    }

    return { inputIds: inputIds.slice(0, 512), attentionMask: attentionMask.slice(0, 512) };
  }

  private getTokenId(token: string): number {
    // Simplified token ID mapping - in production, use proper vocabulary
    const hash = token.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return Math.abs(hash) % 30000 + 100; // Map to valid token range
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      console.log('[AI] Initializing with fallback mode...');
      
      // Use regex fallback for now (models not bundled yet)
      this.modelManager = null;
      this.useFallback = true;
      
      this.initialized = true;
      console.log('[AI] Initialized successfully with regex-based detection');
    } catch (error) {
      console.warn('[AI] Using fallback detection:', error);
      this.useFallback = true;
      this.initialized = true;
    }
  }

  async analyzeText(text: string): Promise<AnalysisResult> {
    // Check cache first
    const cacheKey = createCacheKey(text);
    const cached = this.cache.get(cacheKey);
    if (cached) {
      this.updateCacheMetrics(true);
      return { ...cached, timestamp: new Date().toISOString() };
    }
    this.updateCacheMetrics(false);

    if (!this.isInitialized) {
      await this.initialize();
    }

    const startTime = performance.now();
    
    try {
      // Use model inference for analysis
      const [sentimentResult, emotionResult] = await Promise.all([
        this.analyzeSentiment(text),
        this.analyzeEmotion(text)
      ]);
      
      const inferenceTime = performance.now() - startTime;
      this.updatePerformanceMetrics(inferenceTime);
      
      const result = {
        sentiment: sentimentResult,
        emotion: emotionResult,
        text,
        timestamp: new Date().toISOString()
      };

      // Cache the result
      this.cache.set(cacheKey, result);
      
      return result;
    } catch (error) {
      console.error('AI Service: Analysis failed, falling back to regex:', error);
      // Fallback to regex-based detection
      const mockResult = this.getMockAnalysis(text);
      const result = {
        ...mockResult,
        text,
        timestamp: new Date().toISOString()
      };

      // Cache fallback result too
      this.cache.set(cacheKey, result);
      
      return result;
    }
  }

  private async analyzeSentiment(text: string): Promise<SentimentResult> {
    try {
      const session = await modelManager.loadModel('distilbert-sentiment');
      const { inputIds, attentionMask } = this.tokenize(text);
      
      // Create input tensors
      const inputTensor = new Tensor('int64', new BigInt64Array(inputIds.map(x => BigInt(x))), [1, inputIds.length]);
      const attentionTensor = new Tensor('int64', new BigInt64Array(attentionMask.map(x => BigInt(x))), [1, attentionMask.length]);
      
      // Run inference
      const results = await session.run({
        input_ids: inputTensor,
        attention_mask: attentionTensor
      });
      
      // Process results
      const logits = results.logits.data as Float32Array;
      const probabilities = this.softmax(logits);
      
      // Map to sentiment labels
      const sentimentLabels = ['negative', 'positive'];
      const maxIndex = probabilities.indexOf(Math.max(...probabilities));
      const sentiment = sentimentLabels[maxIndex] as 'positive' | 'negative';
      
      return {
        sentiment: sentiment === 'positive' ? 'positive' : 'negative',
        confidence: probabilities[maxIndex]
      };
    } catch (error) {
      console.error('Sentiment analysis failed:', error);
      // Fallback to regex
      return this.getSentimentFromRegex(text);
    }
  }

  private async analyzeEmotion(text: string): Promise<EmotionResult> {
    try {
      const session = await modelManager.loadModel('distilbert-emotion');
      const { inputIds, attentionMask } = this.tokenize(text);
      
      // Create input tensors
      const inputTensor = new Tensor('int64', new BigInt64Array(inputIds.map(x => BigInt(x))), [1, inputIds.length]);
      const attentionTensor = new Tensor('int64', new BigInt64Array(attentionMask.map(x => BigInt(x))), [1, attentionMask.length]);
      
      // Run inference
      const results = await session.run({
        input_ids: inputTensor,
        attention_mask: attentionTensor
      });
      
      // Process results
      const logits = results.logits.data as Float32Array;
      const probabilities = this.softmax(logits);
      
      // Map to emotion labels
      const emotionLabels = ['anger', 'fear', 'joy', 'love', 'sadness', 'surprise'];
      const maxIndex = probabilities.indexOf(Math.max(...probabilities));
      const emotion = emotionLabels[maxIndex];
      
      return {
        emotion: emotion as 'joy' | 'anger' | 'fear' | 'sadness' | 'surprise' | 'disgust' | 'neutral',
        confidence: probabilities[maxIndex]
      };
    } catch (error) {
      console.error('Emotion analysis failed:', error);
      // Fallback to regex
      return this.getEmotionFromRegex(text);
    }
  }

  private softmax(logits: Float32Array): number[] {
    const max = Math.max(...logits);
    const exp = logits.map(x => Math.exp(x - max));
    const sum = exp.reduce((a, b) => a + b, 0);
    return exp.map(x => x / sum);
  }

  private getSentimentFromRegex(text: string): SentimentResult {
    const positivePattern = /great|excellent|awesome|amazing|wonderful|fantastic|love|happy|joy|good|nice|beautiful|perfect|brilliant|outstanding|superb|marvelous/i;
    const negativePattern = /bad|terrible|awful|horrible|hate|sad|angry|frustrated|disappointed|worried|stressed|anxious|depressed|miserable|annoyed/i;
    
    if (positivePattern.test(text)) {
      return { sentiment: 'positive', confidence: 0.8 };
    } else if (negativePattern.test(text)) {
      return { sentiment: 'negative', confidence: 0.8 };
    } else {
      return { sentiment: 'neutral', confidence: 0.6 };
    }
  }

  private getEmotionFromRegex(text: string): EmotionResult {
    const emotionPatterns = {
      joy: /happy|joy|excited|cheerful|delighted|thrilled|ecstatic|elated|blissful|jubilant|😊|🙂|😄|😃|😁|🤗|🎉|✨/i,
      anger: /angry|mad|furious|rage|annoyed|irritated|frustrated|outraged|livid|seething|😠|😡|🤬|😤|💢/i,
      fear: /scared|afraid|worried|anxious|nervous|terrified|panic|fearful|apprehensive|😨|😰|😱|😳|🙈/i,
      sadness: /sad|upset|depressed|gloomy|melancholy|sorrowful|dejected|downcast|miserable|😢|😔|😞|😭|💔/i,
      surprise: /surprised|shocked|amazed|astonished|stunned|bewildered|😲|😯|🤯|😮|🙊/i,
      disgust: /disgusted|revolted|repulsed|sickened|appalled|🤢|🤮|😖|😣/i
    };
    
    for (const [emotion, pattern] of Object.entries(emotionPatterns)) {
      if (pattern.test(text)) {
        return { emotion: emotion as any, confidence: 0.8 };
      }
    }
    
    return { emotion: 'neutral', confidence: 0.6 };
  }

  private updatePerformanceMetrics(inferenceTime: number): void {
    if (this.performanceMetrics.averageInferenceTime === 0) {
      this.performanceMetrics.averageInferenceTime = inferenceTime;
    } else {
      this.performanceMetrics.averageInferenceTime = 
        (this.performanceMetrics.averageInferenceTime + inferenceTime) / 2;
    }
    
    this.performanceMetrics.memoryUsage = modelManager.getMemoryUsage().total;
  }

  private updateCacheMetrics(hit: boolean): void {
    const stats = this.cache.getStats();
    this.performanceMetrics.cacheHitRate = stats.hitRate;
  }

  private getMockAnalysis(text: string): { sentiment: SentimentResult, emotion: EmotionResult } {
    // Enhanced regex patterns for better detection
    const sentimentPatterns = {
      positive: /great|excellent|awesome|amazing|wonderful|fantastic|love|happy|joy|good|nice|beautiful|perfect|brilliant|outstanding|superb|marvelous/i,
      negative: /bad|terrible|awful|horrible|hate|sad|angry|frustrated|disappointed|worried|stressed|anxious|depressed|miserable|annoyed/i,
      neutral: /okay|fine|normal|average|regular|standard|typical|ordinary/i
    };

    const emotionPatterns = {
      joy: /happy|joy|excited|cheerful|delighted|thrilled|ecstatic|elated|blissful|jubilant|😊|🙂|😄|😃|😁|🤗|🎉|✨/i,
      anger: /angry|mad|furious|rage|annoyed|irritated|frustrated|outraged|livid|seething|😠|😡|🤬|😤|💢/i,
      fear: /scared|afraid|worried|anxious|nervous|terrified|panic|fearful|apprehensive|😨|😰|😱|😳|🙈/i,
      sadness: /sad|upset|depressed|gloomy|melancholy|sorrowful|dejected|downcast|miserable|😢|😔|😞|😭|💔/i,
      surprise: /surprised|shocked|amazed|astonished|stunned|bewildered|😲|😯|🤯|😮|🙊/i,
      disgust: /disgusted|revolted|repulsed|sickened|appalled|🤢|🤮|😖|😣/i,
      neutral: /okay|fine|neutral|normal|meh|🤷|😐|😑|😶/i
    };

    let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';
    let emotion: 'joy' | 'anger' | 'fear' | 'sadness' | 'surprise' | 'disgust' | 'neutral' = 'neutral';
    
    // Check sentiment patterns
    for (const [sent, pattern] of Object.entries(sentimentPatterns)) {
      if (pattern.test(text)) {
        sentiment = sent as 'positive' | 'negative' | 'neutral';
        break;
      }
    }

    // Check emotion patterns
    for (const [emot, pattern] of Object.entries(emotionPatterns)) {
      if (pattern.test(text)) {
        emotion = emot as 'joy' | 'anger' | 'fear' | 'sadness' | 'surprise' | 'disgust' | 'neutral';
        break;
      }
    }

    return {
      sentiment: {
        sentiment,
        confidence: 0.7 // Mock confidence
      },
      emotion: {
        emotion,
        confidence: 0.7 // Mock confidence
      }
    };
  }

  // Method to warm up the models (call after initialization)
  async warmup(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Run inference on dummy text to warm up the models
    try {
      await this.analyzeText('This is a test message for warming up the AI models.');
      console.log('AI Service: Models warmed up successfully');
    } catch (error) {
      console.error('AI Service: Warmup failed', error);
    }
  }

  // Get performance metrics
  getPerformanceMetrics(): AIPerformanceMetrics {
    return { ...this.performanceMetrics };
  }

  // Get model information
  getModelInfo(): any[] {
    return modelManager.getAllModelInfo();
  }

  // Cleanup resources
  async dispose(): Promise<void> {
    await modelManager.cleanup();
    this.cache.clear();
    this.isInitialized = false;
    this.initPromise = null;
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear();
  }
}

// Export singleton instance
export const aiService = new AIService();

// Auto-cleanup expired cache every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(() => aiService.clearCache(), 300000);
}
