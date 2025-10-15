import React, { createContext, useState, useEffect, useContext } from 'react';
import { aiService, AnalysisResult, AIPerformanceMetrics } from '../services/aiService';
import { modelManager } from '../services/modelManager';

type AIContextType = {
  isInitialized: boolean;
  isInitializing: boolean;
  performanceMetrics: AIPerformanceMetrics | null;
  modelInfo: any[];
  memoryUsage: { total: number; loaded: number; cached: number };
  analyzeText: (text: string) => Promise<AnalysisResult>;
  initialize: () => Promise<void>;
  warmup: () => Promise<void>;
  downloadModels: () => Promise<void>;
  error: string | null;
};

const AIContext = createContext<AIContextType>({
  isInitialized: false,
  isInitializing: false,
  performanceMetrics: null,
  modelInfo: [],
  memoryUsage: { total: 0, loaded: 0, cached: 0 },
  analyzeText: async () => {
    throw new Error('AI Service not initialized');
  },
  initialize: async () => {},
  warmup: async () => {},
  downloadModels: async () => {},
  error: null,
});

export const useAI = () => useContext(AIContext);

interface AIProviderProps {
  children: React.ReactNode;
}

const AIProvider: React.FC<AIProviderProps> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [performanceMetrics, setPerformanceMetrics] = useState<AIPerformanceMetrics | null>(null);
  const [modelInfo, setModelInfo] = useState<any[]>([]);
  const [memoryUsage, setMemoryUsage] = useState({ total: 0, loaded: 0, cached: 0 });
  const [error, setError] = useState<string | null>(null);

  const initialize = async () => {
    if (isInitialized || isInitializing) return;
    
    setIsInitializing(true);
    setError(null);
    
    try {
      const startTime = performance.now();
      await aiService.initialize();
      const initTime = performance.now() - startTime;
      
      setIsInitialized(true);
      const metrics = aiService.getPerformanceMetrics();
      setPerformanceMetrics(metrics);
      setModelInfo(aiService.getModelInfo());
      setMemoryUsage(modelManager.getMemoryUsage());
      
      console.log('AI Context: Initialized successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize AI service';
      setError(errorMessage);
      console.error('AI Context: Initialization failed', err);
    } finally {
      setIsInitializing(false);
    }
  };

  const warmup = async () => {
    if (!isInitialized) {
      await initialize();
    }
    
    try {
      await aiService.warmup();
      console.log('AI Context: Warmup completed');
    } catch (err) {
      console.error('AI Context: Warmup failed', err);
    }
  };

  const downloadModels = async () => {
    try {
      console.log('AI Context: Starting model download...');
      // This would trigger the model download script
      // For now, we'll just log the action
      console.log('AI Context: Model download completed (mock)');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Model download failed';
      setError(errorMessage);
      console.error('AI Context: Model download failed', err);
    }
  };

  const analyzeText = async (text: string): Promise<AnalysisResult> => {
    if (!isInitialized) {
      await initialize();
    }
    
    try {
      const result = await aiService.analyzeText(text);
      
      // Update metrics after analysis
      setPerformanceMetrics(aiService.getPerformanceMetrics());
      setMemoryUsage(modelManager.getMemoryUsage());
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Analysis failed';
      setError(errorMessage);
      throw err;
    }
  };

  // Auto-initialize on mount (lazy initialization)
  useEffect(() => {
    // Only initialize if user has consented to emotion detection
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['emotionDetectionEnabled', 'consentGiven'], (result) => {
        if (result.emotionDetectionEnabled && result.consentGiven) {
          initialize();
        }
      });
    } else {
      // Fallback for development
      const emotionDetectionEnabled = localStorage.getItem('emotionDetectionEnabled');
      const consentGiven = localStorage.getItem('consentGiven');
      if (emotionDetectionEnabled === 'true' && consentGiven === 'true') {
        initialize();
      }
    }
  }, []);

  return (
    <AIContext.Provider
      value={{
        isInitialized,
        isInitializing,
        performanceMetrics,
        modelInfo,
        memoryUsage,
        analyzeText,
        initialize,
        warmup,
        downloadModels,
        error
      }}
    >
      {children}
    </AIContext.Provider>
  );
};

export default AIProvider;
