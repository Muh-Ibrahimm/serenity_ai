import React from 'react';
import dayjs from 'dayjs';
import { MoodEntry } from '../types';

interface MoodCalendarProps {
  moodHistory: MoodEntry[];
  currentMonth: number;
  currentYear: number;
}

const MoodCalendar: React.FC<MoodCalendarProps> = ({ 
  moodHistory, 
  currentMonth, 
  currentYear 
}) => {
  // Generate calendar days for the month
  const generateCalendarDays = () => {
    const date = dayjs().month(currentMonth).year(currentYear);
    const daysInMonth = date.daysInMonth();
    const firstDayOfMonth = date.startOf('month').day(); // 0 = Sunday
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    return days;
  };

  // Get mood data for a specific day
  const getMoodForDay = (day: number | null) => {
    if (day === null) return null;
    
    const dayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayEntries = moodHistory.filter(entry => 
      entry.timestamp.startsWith(dayStr)
    );
    
    if (dayEntries.length === 0) return null;
    
    // If multiple entries for the same day, get the average mood
    const moodToScore: Record<string, number> = {
      'happy': 5,
      'content': 4,
      'calm': 3,
      'neutral': 2,
      'sad': 1,
      'stressed': 0,
      'angry': 0
    };
    
    let totalScore = 0;
    dayEntries.forEach(entry => {
      totalScore += moodToScore[entry.mood] || 2;
    });
    
    const avgScore = totalScore / dayEntries.length;
    
    // Convert score back to mood
    if (avgScore >= 4.5) return 'happy';
    if (avgScore >= 3.5) return 'content';
    if (avgScore >= 2.5) return 'calm';
    if (avgScore >= 1.5) return 'neutral';
    if (avgScore >= 0.75) return 'sad';
    return 'stressed';
  };
  
  const days = generateCalendarDays();
  
  return (
    <div className="calendar">
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium mb-1">
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          const mood = getMoodForDay(day);
          const isToday = day === dayjs().date() && 
                          currentMonth === dayjs().month() && 
                          currentYear === dayjs().year();
          
          return (
            <div 
              key={index} 
              className={`aspect-square rounded-md flex items-center justify-center text-xs relative ${
                day === null ? 'bg-transparent' : 'bg-surface'
              } ${isToday ? 'ring-1 ring-primary' : ''}`}
            >
              {day !== null && (
                <>
                  <span className="absolute top-1 left-1">{day}</span>
                  {mood && (
                    <div className={`w-6 h-6 rounded-full mood-${mood} flex items-center justify-center`}>
                      {mood === 'happy' && '😊'}
                      {mood === 'content' && '😌'}
                      {mood === 'calm' && '😇'}
                      {mood === 'neutral' && '😐'}
                      {mood === 'sad' && '😔'}
                      {mood === 'stressed' && '😩'}
                      {mood === 'angry' && '😠'}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MoodCalendar;