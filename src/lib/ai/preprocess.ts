import { NLPConfig } from './config';

/**
 * Text preprocessing utilities for NLP tasks
 */

export class TextPreprocessor {
  /**
   * Clean and normalize text for NLP processing
   */
  static cleanText(text: string): string {
    if (!text || typeof text !== 'string') return '';
    
    return text
      .normalize('NFKC') // Normalize unicode
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/[\u200B-\u200D\uFEFF]/g, '') // Remove zero-width spaces
      .trim();
  }

  /**
   * Tokenize text into words or subwords
   */
  static tokenize(text: string): string[] {
    // Simple word tokenizer (will be replaced with actual tokenizer)
    return this.cleanText(text)
      .split(/\s+/)
      .filter(token => token.length > 0);
  }

  /**
   * Remove stopwords from text
   */
  static removeStopwords(tokens: string[]): string[] {
    // Basic English stopwords
    const stopwords = new Set([
      'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', "you're",
      'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself',
      // ... add more stopwords as needed
    ]);

    return tokens.filter(token => !stopwords.has(token.toLowerCase()));
  }

  /**
   * Prepare text for model input
   */
  static prepareForInference(text: string): {
    inputIds: number[];
    attentionMask: number[];
  } {
    // This is a placeholder - will be implemented with actual tokenizer
    const tokens = this.tokenize(text);
    
    // Truncate if necessary
    const maxLength = Math.min(tokens.length, NLPConfig.text.maxLength);
    const truncatedTokens = tokens.slice(0, maxLength);
    
    // Convert tokens to input IDs (placeholder)
    const inputIds = truncatedTokens.map((_, i) => i + 1);
    const attentionMask = Array(truncatedTokens.length).fill(1);
    
    // Add padding if needed
    if (NLPConfig.text.padding && inputIds.length < NLPConfig.text.maxLength) {
      const paddingLength = NLPConfig.text.maxLength - inputIds.length;
      inputIds.push(...Array(paddingLength).fill(0));
      attentionMask.push(...Array(paddingLength).fill(0));
    }
    
    return { inputIds, attentionMask };
  }

  /**
   * Extract key phrases from text
   */
  static extractKeyPhrases(text: string, topK: number = 5): string[] {
    // Simple implementation - will be enhanced
    const tokens = this.removeStopwords(this.tokenize(text));
    const frequency: Record<string, number> = {};
    
    // Count term frequencies
    tokens.forEach(token => {
      const term = token.toLowerCase();
      frequency[term] = (frequency[term] || 0) + 1;
    });
    
    // Sort by frequency and return top K
    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topK)
      .map(([term]) => term);
  }
}
