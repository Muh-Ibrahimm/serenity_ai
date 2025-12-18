export declare function initTfEmotion(): Promise<void>;
export declare function analyzeEmotion(text: string): Promise<'happy' | 'sad' | 'angry' | 'neutral'>;
