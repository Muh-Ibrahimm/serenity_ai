// Configuration for NLP models and settings
export const NLPConfig = {
  // Model settings
  models: {
    // ONNX model paths
    paths: {
      sentiment: '/models/sentiment/model.onnx',
      emotion: '/models/emotion/model.onnx',
      tokenizer: '/models/tokenizer/tokenizer.json'
    },
    
    // Model configuration
    sentiment: {
      labels: ['negative', 'neutral', 'positive'],
      threshold: 0.6, // Confidence threshold for predictions
      neutralRange: 0.2 // Range for neutral classification
    },
    
    emotion: {
      labels: ['sadness', 'joy', 'love', 'anger', 'fear', 'surprise'],
      threshold: 0.3, // Minimum confidence to consider an emotion detected
      multiLabel: true // Allow multiple emotions
    }
  },
  
  // Text processing
  text: {
    maxLength: 512, // Maximum tokens to process
    truncation: true,
    padding: true
  },
  
  // ONNX Runtime settings
  onnx: {
    executionProviders: ['wasm'] as const,
    graphOptimizationLevel: 'all' as const,
    enableCpuMemArena: true,
    enableMemPattern: true,
    numThreads: 1
  },
  
  // Performance settings
  performance: {
    useWasm: true,
    cacheSize: 200, // Number of inference results to cache
    cacheTTL: 600000, // 10 minutes
    warmup: false, // Lazy load models
    enableFallback: true // Use regex fallback if models fail
  }
} as const;
