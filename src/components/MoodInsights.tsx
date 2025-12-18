import React, { useMemo } from 'react';
import { MoodEntry } from '../types';
import dayjs from 'dayjs';
import { TrendingUp, TrendingDown, Activity, Clock, Calendar, Zap, Moon, Sun } from 'lucide-react';

interface MoodInsightsProps {
  moodHistory: MoodEntry[];
}

const MoodInsights: React.FC<MoodInsightsProps> = ({ moodHistory }) => {
  const insights = useMemo(() => {
    if (moodHistory.length === 0) return [];

    const moodScores = moodHistory.map(entry => {
      const scores = {
        happy: 5,
        content: 4,
        calm: 3,
        neutral: 2,
        sad: 1,
        stressed: 0,
        angry: 0
      };
      return {
        score: scores[entry.mood as keyof typeof scores] || 2,
        time: dayjs(entry.timestamp).hour(),
        day: dayjs(entry.timestamp).day(),
        date: dayjs(entry.timestamp).date()
      };
    });

    const averageMood = moodScores.reduce((sum, { score }) => sum + score, 0) / moodScores.length;
    
    // Time of day analysis
    const timeGroups = {
      morning: moodScores.filter(({ time }) => time >= 5 && time < 12).length,
      afternoon: moodScores.filter(({ time }) => time >= 12 && time < 17).length,
      evening: moodScores.filter(({ time }) => time >= 17 && time < 22).length,
      night: moodScores.filter(({ time }) => time >= 22 || time < 5).length
    };
    
    const mostActiveTime = Object.entries(timeGroups).reduce((a, b) => a[1] > b[1] ? a : b)[0];
    
    // Day of week analysis
    const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayCounts = Array(7).fill(0);
    moodScores.forEach(({ day }) => dayCounts[day]++);
    const mostActiveDay = weekDays[dayCounts.indexOf(Math.max(...dayCounts))];
    
    // Recent trend (last 7 days vs previous 7 days)
    const lastWeek = moodScores
      .filter((_, i) => i < moodScores.length / 2)
      .reduce((sum, { score }) => sum + score, 0) / (moodScores.length / 2 || 1);
    
    const prevWeek = moodScores
      .filter((_, i) => i >= moodScores.length / 2)
      .reduce((sum, { score }) => sum + score, 0) / (moodScores.length / 2 || 1);
    
    const trend = lastWeek > prevWeek ? 'improving' : lastWeek < prevWeek ? 'declining' : 'stable';
    
    return [
      {
        id: 'trend',
        title: 'Mood Trend',
        description: `Your mood is ${trend} compared to last week`,
        icon: trend === 'improving' ? 
          <TrendingUp className="text-green-500" /> : 
          trend === 'declining' ? 
          <TrendingDown className="text-red-500" /> : 
          <Activity className="text-blue-500" />
      },
      {
        id: 'time',
        title: 'Most Active Time',
        description: `You're most active in the ${mostActiveTime}`,
        icon: mostActiveTime === 'night' ? 
          <Moon className="text-indigo-500" /> : 
          mostActiveTime === 'morning' ? 
          <Sun className="text-amber-500" /> : 
          <Clock className="text-sky-500" />
      },
      {
        id: 'day',
        title: 'Most Active Day',
        description: `${mostActiveDay}s are your most active days`,
        icon: <Calendar className="text-purple-500" />
      },
      {
        id: 'consistency',
        title: 'Consistency',
        description: `You've logged ${moodHistory.length} mood entries`,
        icon: <Zap className="text-yellow-500" />
      }
    ];
  }, [moodHistory]);

  if (moodHistory.length === 0) {
    return (
      <div className="card p-6 text-center">
        <p className="text-text/60">Log more moods to see personalized insights</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-medium flex items-center gap-2">
        <Activity size={18} />
        Mood Insights
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight) => (
          <div key={insight.id} className="card p-4 flex items-start gap-3">
            <div className="p-2 bg-neutral/10 rounded-lg">
              {insight.icon}
            </div>
            <div>
              <h4 className="font-medium text-sm">{insight.title}</h4>
              <p className="text-sm text-text/70">{insight.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MoodInsights;
