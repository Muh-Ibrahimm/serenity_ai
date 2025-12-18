/**
 * Shared constants for the application
 */

// Mood definitions
export const MOOD_VALUES = {
  happy: 5,
  content: 4,
  calm: 4,
  neutral: 3,
  anxious: 2,
  sad: 2,
  stressed: 1,
  angry: 1
} as const;

export const MOOD_EMOJIS = {
  happy: '😊',
  content: '😌',
  calm: '😇',
  neutral: '😐',
  anxious: '😰',
  sad: '😢',
  stressed: '😤',
  angry: '😠'
} as const;

export const MOOD_COLORS = {
  happy: 'from-yellow-400 to-amber-400',
  content: 'from-green-400 to-emerald-400',
  calm: 'from-blue-400 to-cyan-400',
  neutral: 'from-gray-400 to-slate-400',
  anxious: 'from-orange-400 to-red-400',
  sad: 'from-blue-600 to-indigo-600',
  stressed: 'from-red-500 to-pink-500',
  angry: 'from-red-600 to-rose-600'
} as const;

// Notification settings
export const NOTIFICATION_CONFIG = {
  QUIET_HOURS_START: 23, // 11 PM
  QUIET_HOURS_END: 8, // 8 AM
  CHECK_INTERVAL: 4 * 60 * 60 * 1000, // 4 hours
  DISTRESS_ALERT_WINDOW: 6 * 60 * 60 * 1000 // 6 hours
} as const;

// Distress detection keywords
export const DISTRESS_KEYWORDS = {
  critical: /suicide|kill myself|want to die|end it all|self[ -]?harm|hurt myself/i,
  severe: /hopeless|can't go on|worthless|give up|no point|useless/i,
  moderate: /depressed|extremely lonely|can't cope|overwhelmed|breaking down/i
} as const;

// Emotion patterns for regex detection
export const EMOTION_PATTERNS = {
  joy: /happy|joy|excited|cheerful|delighted|thrilled|ecstatic|elated|blissful|jubilant|😊|🙂|😄|😃|😁|🤗|🎉|✨/i,
  anger: /angry|mad|furious|rage|annoyed|irritated|frustrated|outraged|livid|seething|😠|😡|🤬|😤|💢/i,
  fear: /scared|afraid|worried|anxious|nervous|terrified|panic|fearful|apprehensive|😨|😰|😱|😳|🙈/i,
  sadness: /sad|upset|depressed|gloomy|melancholy|sorrowful|dejected|downcast|miserable|😢|😔|😞|😭|💔/i,
  surprise: /surprised|shocked|amazed|astonished|stunned|bewildered|😲|😯|🤯|😮|🙊/i,
  disgust: /disgusted|revolted|repulsed|sickened|appalled|🤢|🤮|😖|😣/i,
  neutral: /okay|fine|neutral|normal|meh|🤷|😐|😑|😶/i
} as const;

// Sentiment patterns
export const SENTIMENT_PATTERNS = {
  positive: /great|excellent|awesome|amazing|wonderful|fantastic|love|happy|joy|good|nice|beautiful|perfect|brilliant|outstanding|superb|marvelous/i,
  negative: /bad|terrible|awful|horrible|hate|sad|angry|frustrated|disappointed|worried|stressed|anxious|depressed|miserable|annoyed/i,
  neutral: /okay|fine|normal|average|regular|standard|typical|ordinary/i
} as const;

// Cache configuration
export const CACHE_CONFIG = {
  STORAGE_TTL: 60000, // 1 minute
  AI_CACHE_SIZE: 200,
  AI_CACHE_TTL: 600000, // 10 minutes
  CLEANUP_INTERVAL: 300000 // 5 minutes
} as const;

// Achievement milestones
export const ACHIEVEMENT_MILESTONES = {
  FIRST_ENTRY: 1,
  MOOD_TRACKER: 10,
  DEDICATED_TRACKER: 50,
  MOOD_MASTER: 100,
  WEEK_WARRIOR: 7,
  MONTH_CHAMPION: 30,
  STREAK_LEGEND: 100,
  DEEP_BREATHER: 5,
  MEDITATION_NOVICE: 30,
  MINDFULNESS_MASTER: 300,
  JOURNAL_WRITER: 10
} as const;

// Storage keys
export const STORAGE_KEYS = {
  MOOD_HISTORY: 'moodHistory',
  CURRENT_MOOD: 'currentMood',
  IS_TRACKING_PAUSED: 'isTrackingPaused',
  JOURNAL_ENTRIES: 'journalEntries',
  BREATHING_EXERCISES: 'breathingExercises',
  MEDITATION_MINUTES: 'meditationMinutes',
  LONGEST_STREAK: 'longestStreak',
  DISTRESS_DETECTIONS: 'distressDetections',
  LAST_DISTRESS_ALERT: 'lastDistressAlert',
  LAST_WELLNESS_CHECK: 'lastWellnessCheck',
  UNLOCKED_ACHIEVEMENTS: 'unlockedAchievements',
  ALLOWED_SITES: 'allowedSites',
  DENIED_SITES: 'deniedSites'
} as const;

// Crisis helplines
export const CRISIS_HELPLINES = [
  {
    name: 'National Suicide Prevention Lifeline',
    phone: '988',
    description: '24/7 crisis support',
    url: 'https://988lifeline.org/'
  },
  {
    name: 'Crisis Text Line',
    phone: 'Text HOME to 741741',
    description: 'Free 24/7 crisis counseling',
    url: 'https://www.crisistextline.org/'
  },
  {
    name: 'SAMHSA National Helpline',
    phone: '1-800-662-4357',
    description: 'Mental health and substance abuse',
    url: 'https://www.samhsa.gov/find-help/national-helpline'
  },
  {
    name: 'International Association for Suicide Prevention',
    phone: 'Visit website for country-specific numbers',
    description: 'Global crisis resources',
    url: 'https://www.iasp.info/resources/Crisis_Centres/'
  }
] as const;

// Breathing exercise patterns
export const BREATHING_PATTERNS = {
  BOX: {
    inhale: 4,
    hold: 4,
    exhale: 4,
    rest: 2
  },
  DEEP: {
    inhale: 4,
    hold: 7,
    exhale: 8,
    rest: 0
  },
  QUICK: {
    inhale: 2,
    hold: 2,
    exhale: 2,
    rest: 1
  }
} as const;

// Meditation durations (in minutes)
export const MEDITATION_DURATIONS = [3, 5, 10, 15, 20, 30] as const;

// Ambient sounds
export const AMBIENT_SOUNDS = [
  { id: 'rain', name: 'Rain', emoji: '🌧️' },
  { id: 'ocean', name: 'Ocean Waves', emoji: '🌊' },
  { id: 'forest', name: 'Forest', emoji: '🌲' },
  { id: 'wind', name: 'Wind Chimes', emoji: '🎐' },
  { id: 'silence', name: 'Silence', emoji: '🔇' }
] as const;

// Time ranges
export const TIME_RANGES = {
  MORNING: { start: 5, end: 12 },
  AFTERNOON: { start: 12, end: 17 },
  EVENING: { start: 17, end: 22 },
  NIGHT: { start: 22, end: 5 }
} as const;

// Type exports
export type MoodType = keyof typeof MOOD_VALUES;
export type EmotionType = keyof typeof EMOTION_PATTERNS;
export type SentimentType = keyof typeof SENTIMENT_PATTERNS;
