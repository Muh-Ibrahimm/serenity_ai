import React, { useState, useEffect, useCallback } from 'react';
import { Trophy, Star, Target, TrendingUp, Calendar, Award, Zap, Heart, Brain, Flame } from 'lucide-react';
import { useMood } from '../contexts/MoodContext';
import { storage } from '../utils/storage';
import { calculateStreak } from '../utils/moodHelpers';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  requirement: number;
  progress: number;
  unlocked: boolean;
  unlockedAt?: string;
  category: 'tracking' | 'wellness' | 'streak' | 'milestone';
}

interface AchievementStats {
  totalEntries: number;
  currentStreak: number;
  longestStreak: number;
  journalEntries: number;
  breathingExercises: number;
  meditationMinutes: number;
}

const Achievements: React.FC = () => {
  const { moodHistory } = useMood();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [stats, setStats] = useState<AchievementStats>({
    totalEntries: 0,
    currentStreak: 0,
    longestStreak: 0,
    journalEntries: 0,
    breathingExercises: 0,
    meditationMinutes: 0
  });

  const calculateStats = useCallback(async () => {
    const streak = calculateStreak(moodHistory);
    
    const result = await storage.get<Partial<AchievementStats>>([
      'journalEntries',
      'breathingExercises',
      'meditationMinutes',
      'longestStreak'
    ]);

    const newStats: AchievementStats = {
      totalEntries: moodHistory.length,
      currentStreak: streak,
      longestStreak: Math.max(result.longestStreak || 0, streak),
      journalEntries: Array.isArray(result.journalEntries) ? result.journalEntries.length : 0,
      breathingExercises: result.breathingExercises || 0,
      meditationMinutes: result.meditationMinutes || 0
    };

    setStats(newStats);

    // Update longest streak if current is higher
    if (streak > (result.longestStreak || 0)) {
      storage.set({ longestStreak: streak });
    }
  }, [moodHistory]);

  const loadAchievements = useCallback(async () => {
    const allAchievements: Achievement[] = [
      // Tracking Achievements
      {
        id: 'first-entry',
        name: 'First Steps',
        description: 'Record your first mood',
        icon: <Star className="text-yellow-400" />,
        requirement: 1,
        progress: stats.totalEntries,
        unlocked: stats.totalEntries >= 1,
        category: 'tracking'
      },
      {
        id: 'mood-tracker',
        name: 'Mood Tracker',
        description: 'Record 10 moods',
        icon: <Target className="text-blue-400" />,
        requirement: 10,
        progress: stats.totalEntries,
        unlocked: stats.totalEntries >= 10,
        category: 'tracking'
      },
      {
        id: 'dedicated-tracker',
        name: 'Dedicated Tracker',
        description: 'Record 50 moods',
        icon: <TrendingUp className="text-purple-400" />,
        requirement: 50,
        progress: stats.totalEntries,
        unlocked: stats.totalEntries >= 50,
        category: 'tracking'
      },
      {
        id: 'mood-master',
        name: 'Mood Master',
        description: 'Record 100 moods',
        icon: <Trophy className="text-gold-400" />,
        requirement: 100,
        progress: stats.totalEntries,
        unlocked: stats.totalEntries >= 100,
        category: 'milestone'
      },

      // Streak Achievements
      {
        id: 'week-warrior',
        name: 'Week Warrior',
        description: 'Maintain a 7-day streak',
        icon: <Flame className="text-orange-400" />,
        requirement: 7,
        progress: stats.currentStreak,
        unlocked: stats.currentStreak >= 7,
        category: 'streak'
      },
      {
        id: 'month-champion',
        name: 'Month Champion',
        description: 'Maintain a 30-day streak',
        icon: <Calendar className="text-red-400" />,
        requirement: 30,
        progress: stats.currentStreak,
        unlocked: stats.currentStreak >= 30,
        category: 'streak'
      },
      {
        id: 'streak-legend',
        name: 'Streak Legend',
        description: 'Maintain a 100-day streak',
        icon: <Zap className="text-yellow-300" />,
        requirement: 100,
        progress: stats.currentStreak,
        unlocked: stats.currentStreak >= 100,
        category: 'streak'
      },

      // Wellness Achievements
      {
        id: 'deep-breather',
        name: 'Deep Breather',
        description: 'Complete 5 breathing exercises',
        icon: <Brain className="text-cyan-400" />,
        requirement: 5,
        progress: stats.breathingExercises,
        unlocked: stats.breathingExercises >= 5,
        category: 'wellness'
      },
      {
        id: 'meditation-novice',
        name: 'Meditation Novice',
        description: 'Meditate for 30 minutes total',
        icon: <Heart className="text-pink-400" />,
        requirement: 30,
        progress: stats.meditationMinutes,
        unlocked: stats.meditationMinutes >= 30,
        category: 'wellness'
      },
      {
        id: 'mindfulness-master',
        name: 'Mindfulness Master',
        description: 'Meditate for 300 minutes total',
        icon: <Award className="text-purple-500" />,
        requirement: 300,
        progress: stats.meditationMinutes,
        unlocked: stats.meditationMinutes >= 300,
        category: 'wellness'
      },
      {
        id: 'journal-writer',
        name: 'Journal Writer',
        description: 'Write 10 journal entries',
        icon: <Star className="text-indigo-400" />,
        requirement: 10,
        progress: stats.journalEntries,
        unlocked: stats.journalEntries >= 10,
        category: 'wellness'
      }
    ];

    // Load unlock dates from storage
    const result = await storage.get<{ unlockedAchievements?: Record<string, string> }>(['unlockedAchievements']);
    const unlocked = result.unlockedAchievements || {};
    
    const updated = allAchievements.map(ach => ({
      ...ach,
      unlockedAt: unlocked[ach.id]
    }));

    // Check for newly unlocked achievements
    updated.forEach(ach => {
      if (ach.unlocked && !unlocked[ach.id]) {
        unlocked[ach.id] = new Date().toISOString();
        showAchievementNotification(ach);
      }
    });

    await storage.set({ unlockedAchievements: unlocked });
    setAchievements(updated);
  }, [stats]);

  useEffect(() => {
    calculateStats();
  }, [calculateStats]);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const showAchievementNotification = (achievement: Achievement) => {
    if (typeof chrome !== 'undefined' && chrome.notifications) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: '🏆 Achievement Unlocked!',
        message: `${achievement.name}: ${achievement.description}`,
        priority: 2
      });
    }
  };

  const categories = [
    { id: 'all', name: 'All', icon: <Trophy size={16} /> },
    { id: 'tracking', name: 'Tracking', icon: <Target size={16} /> },
    { id: 'streak', name: 'Streaks', icon: <Flame size={16} /> },
    { id: 'wellness', name: 'Wellness', icon: <Heart size={16} /> },
    { id: 'milestone', name: 'Milestones', icon: <Award size={16} /> }
  ];

  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const progressPercent = (unlockedCount / achievements.length) * 100;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Trophy size={32} className="text-primary" />
          Achievements
        </h1>
        <p className="text-text/70">
          Track your wellness journey and unlock rewards
        </p>
      </div>

      {/* Overall Progress */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">{unlockedCount} / {achievements.length}</h2>
            <p className="text-sm text-text/70">Achievements Unlocked</p>
          </div>
          <div className="text-4xl">
            {progressPercent === 100 ? '🎉' : progressPercent >= 75 ? '🌟' : progressPercent >= 50 ? '⭐' : progressPercent >= 25 ? '✨' : '🎯'}
          </div>
        </div>
        <div className="w-full bg-neutral/20 rounded-full h-3 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-primary mb-1">{stats.currentStreak}</div>
          <div className="text-sm text-text/70">Day Streak</div>
          <Flame size={20} className="mx-auto mt-2 text-orange-400" />
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-secondary mb-1">{stats.totalEntries}</div>
          <div className="text-sm text-text/70">Total Entries</div>
          <Target size={20} className="mx-auto mt-2 text-blue-400" />
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-accent mb-1">{stats.journalEntries}</div>
          <div className="text-sm text-text/70">Journal Entries</div>
          <Star size={20} className="mx-auto mt-2 text-yellow-400" />
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-calm mb-1">{stats.meditationMinutes}</div>
          <div className="text-sm text-text/70">Meditation Mins</div>
          <Heart size={20} className="mx-auto mt-2 text-pink-400" />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
              selectedCategory === cat.id
                ? 'bg-primary text-white shadow-lg'
                : 'bg-surface hover:bg-surface/80'
            }`}
          >
            {cat.icon}
            {cat.name}
          </button>
        ))}
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAchievements.map(achievement => (
          <div
            key={achievement.id}
            className={`card transition-all duration-300 ${
              achievement.unlocked
                ? 'border-2 border-primary/30 shadow-lg'
                : 'opacity-60 grayscale'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl ${
                achievement.unlocked ? 'bg-primary/20' : 'bg-surface/50'
              }`}>
                {achievement.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1 flex items-center gap-2">
                  {achievement.name}
                  {achievement.unlocked && <span className="text-xs">✓</span>}
                </h3>
                <p className="text-sm text-text/70 mb-3">{achievement.description}</p>
                
                {!achievement.unlocked && (
                  <div>
                    <div className="flex justify-between text-xs text-text/50 mb-1">
                      <span>Progress</span>
                      <span>{achievement.progress} / {achievement.requirement}</span>
                    </div>
                    <div className="w-full bg-neutral/20 rounded-full h-2">
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{ 
                          width: `${Math.min((achievement.progress / achievement.requirement) * 100, 100)}%` 
                        }}
                      />
                    </div>
                  </div>
                )}

                {achievement.unlocked && achievement.unlockedAt && (
                  <p className="text-xs text-accent mt-2">
                    Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAchievements.length === 0 && (
        <div className="text-center py-12 text-text/50">
          No achievements in this category yet
        </div>
      )}
    </div>
  );
};

export default Achievements;
