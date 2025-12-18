import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  ChevronLeft, 
  Calendar, 
  ArrowLeft, 
  ArrowRight,
  Download,
  Trash2,
  Activity,
  MessageSquare,
  Zap
} from 'lucide-react';
import { useMood } from '../contexts/MoodContext';
import MoodChart from './MoodChart';
import MoodCalendar from './MoodCalendar';
import MoodDistribution from './MoodDistribution';
import ActivityFeed from './ActivityFeed';
import MoodInsights from './MoodInsights';
import QuickActions from './QuickActions';
import dayjs from 'dayjs';

type ViewMode = 'dashboard' | 'calendar' | 'insights';

const Dashboard: React.FC = () => {
  const { moodHistory, getMoodStats, exportData, clearData, setMood } = useMood();
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'year'>('week');
  const [currentPeriod, setCurrentPeriod] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const stats = getMoodStats();

  const handleLogMood = useCallback((mood: any, note?: string) => {
    setMood(mood, note);
    // Show a success message or update UI
  }, [setMood]);

  const handleAddJournal = useCallback((content: string) => {
    // In a real app, you would save this to your database
    console.log('Journal entry:', content);
    // Show a success message or update UI
  }, []);

  const handleViewDetails = useCallback((entry: any) => {
    setSelectedEntry(entry);
    // In a real app, you might open a modal or navigate to a detail view
    console.log('Viewing entry:', entry);
  }, []);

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

  // Professional dashboard layout
  const [showExportConfirm, setShowExportConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const userName = "Alex"; // Replace with real user data if available
  const avatarUrl = "https://ui-avatars.com/api/?name=Alex&background=2563eb&color=fff";

  // Tabs for different views
  const renderTabs = () => (
    <div className="flex border-b border-neutral/20 mb-6">
      <button
        onClick={() => setViewMode('dashboard')}
        className={`px-4 py-2 text-sm font-medium ${
          viewMode === 'dashboard' 
            ? 'text-primary border-b-2 border-primary' 
            : 'text-text/60 hover:text-text/80'
        }`}
      >
        <Zap size={16} className="inline mr-1" />
        Dashboard
      </button>
      <button
        onClick={() => setViewMode('calendar')}
        className={`px-4 py-2 text-sm font-medium ${
          viewMode === 'calendar' 
            ? 'text-primary border-b-2 border-primary' 
            : 'text-text/60 hover:text-text/80'
        }`}
      >
        <Calendar size={16} className="inline mr-1" />
        Calendar
      </button>
      <button
        onClick={() => setViewMode('insights')}
        className={`px-4 py-2 text-sm font-medium ${
          viewMode === 'insights' 
            ? 'text-primary border-b-2 border-primary' 
            : 'text-text/60 hover:text-text/80'
        }`}
      >
        <Activity size={16} className="inline mr-1" />
        Insights
      </button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 bg-background text-text min-h-screen">
      {/* Header & Greeting */}
      <header className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <Link to="/" className="flex items-center text-primary hover:underline">
            <ChevronLeft size={18} />
            <span className="ml-1">Back</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
        <h1 className="text-2xl font-bold">Welcome back, {userName}!</h1>
        <p className="text-text/60 text-sm">Here's your emotional wellness at a glance</p>
      </header>

      {renderTabs()}

      {viewMode === 'dashboard' && (
        <>
          {/* Quick Actions */}
          <QuickActions 
            onLogMood={handleLogMood}
            onAddJournal={handleAddJournal}
            className="mb-6"
          />

          {/* Stats Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="card flex flex-col items-center justify-center p-4" tabIndex={0} aria-label="Average Mood" title="Your average mood score">
              <h3 className="text-sm font-medium text-text/60 mb-1">Average Mood</h3>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-primary">{stats.averageMood.toFixed(1)}</span>
                <span className="text-xs text-text/40 ml-1">/5</span>
              </div>
            </div>
            <div className="card flex flex-col items-center justify-center p-4" tabIndex={0} aria-label="Most Common Mood" title="Most frequently selected mood">
              <h3 className="text-sm font-medium text-text/60 mb-1">Most Common</h3>
              <div className="flex items-center">
                <span className="text-2xl mr-2">
                  {stats.mostCommonMood === 'happy' && '😊'}
                  {stats.mostCommonMood === 'content' && '😌'}
                  {stats.mostCommonMood === 'calm' && '😇'}
                  {stats.mostCommonMood === 'neutral' && '😐'}
                  {stats.mostCommonMood === 'sad' && '😔'}
                  {stats.mostCommonMood === 'stressed' && '😩'}
                  {stats.mostCommonMood === 'angry' && '😠'}
                </span>
                <span className="capitalize text-lg font-medium">{stats.mostCommonMood}</span>
              </div>
            </div>
            <div className="card flex flex-col items-center justify-center p-4" tabIndex={0} aria-label="Positive Streak" title="Days in a positive mood streak">
              <h3 className="text-sm font-medium text-text/60 mb-1">Positive Streak</h3>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-accent">{stats.streakDays}</span>
                <span className="text-xs text-text/40 ml-1">days</span>
              </div>
            </div>
            <div className="card flex flex-col items-center justify-center p-4" tabIndex={0} aria-label="Total Entries" title="Total mood entries">
              <h3 className="text-sm font-medium text-text/60 mb-1">Total Entries</h3>
              <span className="text-2xl font-bold text-purple-600">{moodHistory.length}</span>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Mood Chart */}
              <div className="card p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-medium">Mood Trends</h3>
                  <div className="flex space-x-1">
                    <button 
                      onClick={() => setDateRange('week')} 
                      className={`px-2 py-1 text-xs rounded ${dateRange === 'week' ? 'bg-primary/10 text-primary' : 'text-text/60 hover:bg-neutral/5'}`}
                    >
                      Week
                    </button>
                    <button 
                      onClick={() => setDateRange('month')} 
                      className={`px-2 py-1 text-xs rounded ${dateRange === 'month' ? 'bg-primary/10 text-primary' : 'text-text/60 hover:bg-neutral/5'}`}
                    >
                      Month
                    </button>
                    <button 
                      onClick={() => setDateRange('year')} 
                      className={`px-2 py-1 text-xs rounded ${dateRange === 'year' ? 'bg-primary/10 text-primary' : 'text-text/60 hover:bg-neutral/5'}`}
                    >
                      Year
                    </button>
                  </div>
                </div>
                <div className="h-64">
                  <MoodChart 
                    moodHistory={moodHistory} 
                    dateRange={dateRange} 
                    currentPeriod={currentPeriod}
                  />
                </div>
              </div>

              {/* Mood Insights */}
              <MoodInsights moodHistory={moodHistory} />
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Mood Distribution */}
              <MoodDistribution moodHistory={moodHistory} />

              {/* Recent Activities */}
              <ActivityFeed 
                moodHistory={moodHistory} 
                onViewDetails={handleViewDetails} 
              />
            </div>
          </div>
        </>
      )}

      {viewMode === 'calendar' && (
        <div className="card p-4">
          <MoodCalendar 
            moodHistory={moodHistory}
            currentMonth={dayjs(currentPeriod).month()}
            currentYear={dayjs(currentPeriod).year()}
          />
        </div>
      )}

      {viewMode === 'insights' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MoodDistribution moodHistory={moodHistory} />
            <div className="card p-4">
              <h3 className="font-medium mb-4">Mood Trends</h3>
              <div className="h-64">
                <MoodChart 
                  moodHistory={moodHistory} 
                  dateRange="month" 
                  currentPeriod={new Date()}
                />
              </div>
            </div>
          </div>
          
          <MoodInsights moodHistory={moodHistory} />
          
          <div className="card p-4">
            <h3 className="font-medium mb-4">Recent Activities</h3>
            <ActivityFeed 
              moodHistory={moodHistory} 
              onViewDetails={handleViewDetails} 
            />
          </div>
        </div>
      )}

      {/* Mood Chart Section */}
      <div className="card mb-8">
        <div className="flex justify-between items-center mb-4">
          <div className="flex space-x-2">
            <button 
              onClick={() => setDateRange('week')} 
              className={`btn ${dateRange === 'week' ? 'btn-primary' : 'btn-outline'}`}
              aria-label="Show week mood data"
            >
              Week
            </button>
            <button 
              onClick={() => setDateRange('month')} 
              className={`btn ${dateRange === 'month' ? 'btn-primary' : 'btn-outline'}`}
              aria-label="Show month mood data"
            >
              Month
            </button>
            <button 
              onClick={() => setDateRange('year')} 
              className={`btn ${dateRange === 'year' ? 'btn-primary' : 'btn-outline'}`}
              aria-label="Show year mood data"
            >
              Year
            </button>
          </div>
          <div className="flex items-center">
            <button 
              onClick={() => navigatePeriod('prev')} 
              className="p-1 hover:bg-neutral/10 rounded-full"
              aria-label="Previous period"
              title="Previous period"
            >
              <ArrowLeft size={18} />
            </button>
            <span className="mx-2 text-sm font-medium">{formatPeriodLabel()}</span>
            <button 
              onClick={() => navigatePeriod('next')} 
              className="p-1 hover:bg-neutral/10 rounded-full"
              aria-label="Next period"
              title="Next period"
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

      {/* Mood Calendar Section */}
      <div className="card mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium">Mood Calendar</h3>
          <button className="btn btn-outline py-1 text-xs" aria-label="Show calendar details">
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

      {/* Export/Clear Data Actions with Confirm Dialogs */}
      <div className="flex justify-between mt-4">
        <div>
          <button 
            onClick={() => setShowExportConfirm(true)}
            className="btn btn-outline text-sm"
            aria-label="Export your mood data"
            title="Export your mood data"
          >
            <Download size={16} />
            <span>Export Data</span>
          </button>
          {showExportConfirm && (
            <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
              <div className="bg-surface p-6 rounded-xl shadow-xl w-80">
                <h4 className="font-semibold mb-2">Export Data</h4>
                <p className="text-sm mb-4">Export your mood history as a file? Your data stays private.</p>
                <div className="flex gap-2 justify-end">
                  <button className="btn btn-outline" onClick={() => setShowExportConfirm(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={() => { exportData(); setShowExportConfirm(false); }}>Export</button>
                </div>
              </div>
            </div>
          )}
        </div>
        <div>
          <button 
            onClick={() => setShowClearConfirm(true)}
            className="btn btn-outline text-stressed text-sm"
            aria-label="Clear all mood data"
            title="Clear all mood data"
          >
            <Trash2 size={16} />
            <span>Clear All Data</span>
          </button>
          {showClearConfirm && (
            <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
              <div className="bg-surface p-6 rounded-xl shadow-xl w-80">
                <h4 className="font-semibold mb-2 text-stressed">Clear All Data</h4>
                <p className="text-sm mb-4">Are you sure you want to permanently delete all mood history? This cannot be undone.</p>
                <div className="flex gap-2 justify-end">
                  <button className="btn btn-outline" onClick={() => setShowClearConfirm(false)}>Cancel</button>
                  <button className="btn btn-stressed" onClick={() => { clearData(); setShowClearConfirm(false); }}>Delete</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;