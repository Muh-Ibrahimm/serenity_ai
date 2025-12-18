import * as tf from '@tensorflow/tfjs';

// Export types
export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ru' | 'zh' | 'ja' | 'ko' | 'ar' | 'hi' | 'bn' | 'pa' | 'tr' | 'nl' | 'el' | 'pl' | 'uk' | 'ro' | 'hu';

export interface LanguageInfo {
  name: string;
  nativeName: string;
}

export interface DetectionResult {
  language: LanguageCode;
  score: number;
  isReliable: boolean;
}


export class LanguageDetector {
  private model: tf.LayersModel | null = null;
  private isInitialized = false;
  private cache = new Map<string, DetectionResult>();
  
  private readonly supportedLanguages: Record<LanguageCode, LanguageInfo> = {
    en: { name: 'English', nativeName: 'English' },
    es: { name: 'Spanish', nativeName: 'Español' },
    fr: { name: 'French', nativeName: 'Français' },
    de: { name: 'German', nativeName: 'Deutsch' },
    it: { name: 'Italian', nativeName: 'Italiano' },
    pt: { name: 'Portuguese', nativeName: 'Português' },
    ru: { name: 'Russian', nativeName: 'Русский' },
    zh: { name: 'Chinese', nativeName: '中文' },
    ja: { name: 'Japanese', nativeName: '日本語' },
    ko: { name: 'Korean', nativeName: '한국어' },
    ar: { name: 'Arabic', nativeName: 'العربية' },
    hi: { name: 'Hindi', nativeName: 'हिन्दी' },
    bn: { name: 'Bengali', nativeName: 'বাংলা' },
    pa: { name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
    tr: { name: 'Turkish', nativeName: 'Türkçe' },
    nl: { name: 'Dutch', nativeName: 'Nederlands' },
    el: { name: 'Greek', nativeName: 'Ελληνικά' },
    pl: { name: 'Polish', nativeName: 'Polski' },
    uk: { name: 'Ukrainian', nativeName: 'Українська' },
    ro: { name: 'Romanian', nativeName: 'Română' },
    hu: { name: 'Hungarian', nativeName: 'Magyar' }
  };

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      // In a real implementation, we would load a language detection model here
      // For now, we'll use a simple heuristic-based approach
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize language detector:', error);
      throw error;
    }
  }

  async detect(text: string): Promise<DetectionResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Check cache first
    const cacheKey = text.toLowerCase().trim();
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    // Simple heuristic-based language detection
    // This is a very basic implementation and should be replaced with a proper model
    const charRanges = {
      // Latin (English, French, Spanish, etc.)
      latin: /[a-z]/i,
      // Cyrillic (Russian, Ukrainian, etc.)
      cyrillic: /[\u0400-\u04FF]/,
      // Chinese characters
      chinese: /[\u4e00-\u9FFF]/,
      // Japanese (Hiragana, Katakana, Kanji)
      japanese: /[\u3040-\u30FF\u31F0-\u31FF\uFF00-\uFF9F]/,
      // Korean (Hangul)
      korean: /[\uAC00-\uD7A3]/,
      // Arabic
      arabic: /[\u0600-\u06FF]/,
      // Devanagari (Hindi, etc.)
      devanagari: /[\u0900-\u097F]/,
      // Bengali
      bengali: /[\u0980-\u09FF]/
    };

    const scores: Record<string, number> = {
      en: 0, es: 0, fr: 0, de: 0, it: 0, pt: 0, ru: 0, 
      zh: 0, ja: 0, ko: 0, ar: 0, hi: 0, bn: 0
    };

    // Count character matches for each script
    for (const char of text) {
      if (charRanges.latin.test(char)) {
        scores.en += 1;
        scores.es += 1;
        scores.fr += 1;
        scores.de += 1;
        scores.it += 1;
        scores.pt += 1;
      } else if (charRanges.cyrillic.test(char)) {
        scores.ru += 5; // Higher weight for Cyrillic
      } else if (charRanges.chinese.test(char)) {
        scores.zh += 5; // Higher weight for Chinese
      } else if (charRanges.japanese.test(char)) {
        scores.ja += 5; // Higher weight for Japanese
      } else if (charRanges.korean.test(char)) {
        scores.ko += 5; // Higher weight for Korean
      } else if (charRanges.arabic.test(char)) {
        scores.ar += 5; // Higher weight for Arabic
      } else if (charRanges.devanagari.test(char)) {
        scores.hi += 5; // Higher weight for Hindi
      } else if (charRanges.bengali.test(char)) {
        scores.bn += 5; // Higher weight for Bengali
      }
    }

    // Find the language with the highest score
    let detectedLang: LanguageCode = 'en';
    let maxScore = -1;
    
    for (const [lang, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        detectedLang = lang as LanguageCode;
      }
    }

    // If no script was detected, default to English
    if (maxScore === 0) {
      detectedLang = 'en';
    }

    const result: DetectionResult = {
      language: detectedLang,
      score: maxScore > 0 ? 1.0 : 0.5, // Simplified confidence score
      isReliable: maxScore > 0
    };

    // Cache the result
    this.cache.set(cacheKey, result);
    
    return result;
  }

  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    this.cache.clear();
    this.isInitialized = false;
  }
}

export const languageDetector = new LanguageDetector();
