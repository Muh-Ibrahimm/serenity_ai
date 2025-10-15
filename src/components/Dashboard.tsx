import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ChevronLeft, 
  Calendar, 
  ArrowLeft, 
  ArrowRight,
  Download,
  Trash2
} from 'lucide-react';
import { useMood } from '../contexts/MoodContext';
import MoodChart from './MoodChart';
import MoodCalendar from './MoodCalendar';
import dayjs from 'dayjs';

const Dashboard: React.FC = () => {
  const { moodHistory, getMoodStats, exportData, clearData } = useMood();
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'year'>('week');
  const [currentPeriod, setCurrentPeriod] = useState<Date>(new Date());
  const stats = getMoodStats();

  const formatPeriodLabel = () => {
    const date = dayjs(currentPeriod);
    
    if (dateRange === 'week') {
      const weekStart = date.startOf('week').format('MMM D');
      const weekEnd = date.endOf('week').format('MMM D, YYYY');
      return `${weekStart} - ${weekEnd}`;
    }
    
    if (dateRange === 'month') {
      return date.format('MMMM YYYY');
    }
    
    return date.format('YYYY');
  };

  const navigatePeriod = (direction: 'prev' | 'next') => {
    const date = dayjs(currentPeriod);
    let newDate;
    
    if (direction === 'prev') {
      if (dateRange === 'week') newDate = date.subtract(1, 'week');
      else if (dateRange === 'month') newDate = date.subtract(1, 'month');
      else newDate = date.subtract(1, 'year');
    } else {
      if (dateRange === 'week') newDate = date.add(1, 'week');
      else if (dateRange === 'month') newDate = date.add(1, 'month');
      else newDate = date.add(1, 'year');
    }
    
    setCurrentPeriod(newDate.toDate());
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-background text-text min-h-screen">
      <header className="flex justify-between items-center mb-6">
        <Link to="/" className="flex items-center text-primary hover:underline">
          <ChevronLeft size={18} />
          <span>Back to Popup</span>
        </Link>
        <h1 className="text-xl font-semibold">Mood Dashboard</h1>
      </header>
      
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex space-x-2">
            <button 
              onClick={() => setDateRange('week')} 
              className={`btn ${dateRange === 'week' ? 'btn-primary' : 'btn-outline'}`}
            >
              Week
            </button>
            <button 
              onClick={() => setDateRange('month')} 
              className={`btn ${dateRange === 'month' ? 'btn-primary' : 'btn-outline'}`}
            >
              Month
            </button>
            <button 
              onClick={() => setDateRange('year')} 
              className={`btn ${dateRange === 'year' ? 'btn-primary' : 'btn-outline'}`}
            >
              Year
            </button>
          </div>
          <div className="flex items-center">
            <button 
              onClick={() => navigatePeriod('prev')} 
              className="p-1 hover:bg-neutral/10 rounded-full"
              aria-label="Previous period"
            >
              <ArrowLeft size={18} />
            </button>
            <span className="mx-2 text-sm font-medium">{formatPeriodLabel()}</span>
            <button 
              onClick={() => navigatePeriod('next')} 
              className="p-1 hover:bg-neutral/10 rounded-full"
              aria-label="Next period"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
        
        <MoodChart 
          moodHistory={moodHistory} 
          dateRange={dateRange} 
          currentPeriod={currentPeriod}
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="card">
          <h3 className="text-sm font-medium text-text/60 mb-1">Average Mood</h3>
          <div className="flex items-end">
            <span className="text-2xl font-semibold">
              {stats.averageMood.toFixed(1)}
            </span>
            <span className="text-sm text-text/60 ml-1">/ 5</span>
          </div>
        </div>
        
        <div className="card">
          <h3 className="text-sm font-medium text-text/60 mb-1">Most Common</h3>
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mood-${stats.mostCommonMood}`}>
              {stats.mostCommonMood === 'happy' && '😊'}
              {stats.mostCommonMood === 'content' && '😌'}
              {stats.mostCommonMood === 'calm' && '😇'}
              {stats.mostCommonMood === 'neutral' && '😐'}
              {stats.mostCommonMood === 'sad' && '😔'}
              {stats.mostCommonMood === 'stressed' && '😩'}
              {stats.mostCommonMood === 'angry' && '😠'}
            </div>
            <span className="capitalize">{stats.mostCommonMood}</span>
          </div>
        </div>
        
        <div className="card">
          <h3 className="text-sm font-medium text-text/60 mb-1">Positive Streak</h3>
          <span className="text-2xl font-semibold">{stats.streakDays}</span>
          <span className="text-sm text-text/60 ml-1">days</span>
        </div>
      </div>
      
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium">Mood Calendar</h3>
          <button className="btn btn-outline py-1 text-xs">
            <Calendar size={14} />
            <span>Details</span>
          </button>
        </div>
        <MoodCalendar 
          moodHistory={moodHistory}
          currentMonth={dayjs(currentPeriod).month()}
          currentYear={dayjs(currentPeriod).year()}
        />
      </div>
      
      <div className="flex justify-between">
        <button 
          onClick={exportData}
          className="btn btn-outline text-sm"
        >
          <Download size={16} />
          <span>Export Data</span>
        </button>
        
        <button 
          onClick={clearData}
          className="btn btn-outline text-stressed text-sm"
        >
          <Trash2 size={16} />
          <span>Clear All Data</span>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;