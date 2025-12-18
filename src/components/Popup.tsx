import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Settings, 
  BarChart2, 
  Music, 
  Clock, 
  BookOpen, 
  Pause, 
  Play,
  Moon,
  Sun,
  Sparkles,
  User,
  Bell,
  Calendar,
  Award,
  Trophy,
  Target,
  TrendingUp,
  Star,
  Heart,
  Wind,
  Gift
} from 'lucide-react';
import { useMood } from '../contexts/MoodContext';
import { useTheme } from '../contexts/ThemeContext';
import MoodSelector from './MoodSelector';
import QuoteDisplay from './QuoteDisplay';
import SiteControls from './SiteControls';
import EmergencySupport from './EmergencySupport';
import { Quote } from '../types';

function openDashboardTab() {
  if (window.chrome?.runtime?.sendMessage) {
    window.chrome.runtime.sendMessage({ type: 'openDashboard' });
  } else {
    // fallback: open dashboard route in current tab
    window.location.href = '#/dashboard';
  }
}

const quotes: Quote[] = [
  { text: "Your emotions are the slaves to your thoughts, and you are the slave to your emotions.", author: "Elizabeth Gilbert" },
  { text: "The best way to capture moments is to pay attention.", author: "Jon Kabat-Zinn" },
  { text: "Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor.", author: "Thich Nhat Hanh" },
  { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman" },
  { text: "Your mind is a garden. Your thoughts are the seeds. You can grow flowers or you can grow weeds.", author: "Anonymous" }
];

const Popup: React.FC = () => {
  const { currentMood, isTrackingPaused, toggleTracking, moodHistory } = useMood();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<Quote>(quotes[0]);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showEmergencySupport, setShowEmergencySupport] = useState(false);

  // Mock user data - In a real app, this would come from your auth context/API
  const userData = {
    name: "Alex Johnson",
    email: "alex@example.com",
    joinedDate: "January 2024",
    streakDays: 7,
    totalEntries: 42,
    profileImage: null // In a real app, this would be a URL
  };

  // Mock data for new sections
  const recentMoods = [
    { mood: 'happy', date: 'Today, 2:30 PM' },
    { mood: 'calm', date: 'Today, 10:00 AM' },
    { mood: 'content', date: 'Yesterday, 8:00 PM' }
  ];

  const achievements = [
    { icon: <Star size={16} />, name: 'First Entry', description: 'Made your first mood entry', achieved: true },
    { icon: <TrendingUp size={16} />, name: '7-Day Streak', description: 'Tracked mood for 7 days', achieved: true },
    { icon: <Heart size={16} />, name: 'Mindfulness Master', description: '10 meditation sessions', achieved: false }
  ];

  const reminders = [
    { time: '4:00 PM', activity: 'Evening Check-in' },
    { time: '9:00 PM', activity: 'Bedtime Reflection' }
  ];

  useEffect(() => {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);
    
    // Check for recent distress detections
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['distressDetections', 'lastDistressAlert'], (result) => {
        if (result.distressDetections && result.distressDetections.length > 0) {
          const lastAlert = result.lastDistressAlert ? new Date(result.lastDistressAlert) : null;
          const hoursSinceAlert = lastAlert ? (Date.now() - lastAlert.getTime()) / (1000 * 60 * 60) : 999;
          
          // Show emergency support if detected in last 6 hours
          if (hoursSinceAlert < 6) {
            setShowEmergencySupport(true);
          }
        }
      });
    }
    
    // Check mood history for prolonged negative emotions
    const recentNegative = moodHistory
      .slice(-10)
      .filter(entry => ['sad', 'stressed', 'angry'].includes(entry.mood));
    
    if (recentNegative.length >= 7) {
      // 7 out of last 10 moods are negative
      setShowEmergencySupport(true);
    }
  }, [moodHistory]);

  return (
    <div className="w-[1200px] min-h-[500px] p-6 bg-background text-text relative overflow-hidden">
      {/* Enhanced decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-secondary/20 to-transparent rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-primary/20 to-transparent rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
        {/* Add decorative circles */}
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-2 h-2 bg-secondary rounded-full animate-pulse delay-100"></div>
        <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-accent rounded-full animate-pulse delay-200"></div>
      </div>

      <header className="flex justify-between items-center mb-8 relative">
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <Sparkles className="text-secondary w-5 h-5" />
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Serenity AI</span>
        </h1>
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-surface/80 transition-all duration-300 hover:shadow-lg"
            aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button 
            onClick={toggleTracking} 
            className={`p-2 rounded-full hover:bg-surface/80 transition-all duration-300 hover:shadow-lg ${isTrackingPaused ? 'text-stressed' : 'text-accent'}`}
            aria-label={isTrackingPaused ? "Resume tracking" : "Pause tracking"}
          >
            {isTrackingPaused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <Link 
            to="/settings" 
            className="p-2 rounded-full hover:bg-surface/80 transition-all duration-300 hover:shadow-lg"
            aria-label="Settings"
          >
            <Settings size={18} />
          </Link>
          <div className="relative">
            <button 
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-8 h-8 rounded-full bg-surface/80 border-2 border-primary/20 hover:border-primary/50 transition-all duration-300 flex items-center justify-center overflow-hidden"
            >
              {userData.profileImage ? (
                <img 
                  src={userData.profileImage} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={16} className="text-primary" />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="flex gap-6">
        {/* Left Column - Mood Input */}
        <div className="w-1/3">
          {/* If no AI-assigned mood, show manual selector */}
          {!currentMood ? (
            <div className="mb-6 relative text-center">
              <h2 className="text-sm font-medium text-text/70 mb-4 flex items-center justify-center gap-2">
                How are you feeling?
                <span className="text-xs text-text/50">(Select your mood)</span>
              </h2>
              <MoodSelector />
            </div>
          ) : (
            <div className="card mb-6 animate-fade-in-up backdrop-blur-sm bg-surface/70">
              <h2 className="text-sm font-medium text-text/70 mb-3">Current Mood <span className="text-xs text-accent ml-2">(Detected automatically)</span></h2>
              <div className={`flex items-center gap-3 p-3 rounded-xl bg-${currentMood}/10 backdrop-blur-sm transition-all duration-300 hover:shadow-lg`}>
                <div className={`mood-bubble mood-${currentMood} text-3xl transform hover:scale-110 transition-transform duration-300`}>
                  {currentMood === 'happy' && '😊'}
                  {currentMood === 'content' && '😌'}
                  {currentMood === 'calm' && '😇'}
                  {currentMood === 'neutral' && '😐'}
                  {currentMood === 'sad' && '😔'}
                  {currentMood === 'stressed' && '😩'}
                  {currentMood === 'angry' && '😠'}
                </div>
                <div>
                  <p className="font-medium capitalize mb-1">{currentMood}</p>
                  <span className="text-xs text-text/50">AI detected this mood based on your recent activity.</span>
                </div>
              </div>
              {/* Optionally allow user to add a note to the detected mood */}
              {noteOpen && (
                <div className="mt-3 animate-fade-in-up">
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full p-3 border border-neutral/20 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 bg-surface/50 backdrop-blur-sm transition-all duration-300"
                    placeholder="Add a note about your mood..."
                    rows={3}
                  />
                  <div className="flex justify-end mt-2">
                    <button 
                      className="btn btn-primary text-sm py-2 px-4 transform hover:scale-105 transition-transform duration-300"
                      onClick={() => {
                        if (currentMood) {
                          useMood().setMood(currentMood, note);
                          setNote('');
                          setNoteOpen(false);
                        }
                      }}
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              )}
              {/* Add note button only if not open */}
              {!noteOpen && (
                <div className="flex justify-end mt-2">
                  <button 
                    onClick={() => setNoteOpen(true)}
                    className="text-xs bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent hover:opacity-80 transition-opacity duration-300"
                  >
                    Add a note
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="card backdrop-blur-sm bg-surface/70">
            <QuoteDisplay quote={quote} />
          </div>
        </div>

        {/* Middle Column - User Profile and Recent Activity */}
        <div className="w-1/3 space-y-6">
          {/* Profile Card */}
          <div className="card backdrop-blur-sm bg-surface/70">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-surface/80 border-2 border-primary/20 flex items-center justify-center">
                {userData.profileImage ? (
                  <img 
                    src={userData.profileImage} 
                    alt="Profile" 
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <User size={32} className="text-primary" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-semibold">{userData.name}</h2>
                <p className="text-sm text-text/70">{userData.email}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-3 rounded-xl bg-surface/50 backdrop-blur-sm text-center">
                <p className="text-2xl font-bold text-primary">{userData.streakDays}</p>
                <p className="text-xs text-text/70">Day Streak</p>
              </div>
              <div className="p-3 rounded-xl bg-surface/50 backdrop-blur-sm text-center">
                <p className="text-2xl font-bold text-secondary">{userData.totalEntries}</p>
                <p className="text-xs text-text/70">Total Entries</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-text/70">
                <Calendar size={14} />
                <span>Joined {userData.joinedDate}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-text/70">
                <Award size={14} />
                <span>Premium Member</span>
              </div>
            </div>
          </div>

          {/* Recent Moods */}
          <div className="card backdrop-blur-sm bg-surface/70">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-text/70">Recent Moods</h2>
              <button
                className="text-xs text-primary hover:underline"
                onClick={openDashboardTab}
                aria-label="Open Dashboard"
              >
                View All
              </button>
            </div>
            <div className="space-y-3">
              {recentMoods.map((entry, index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-surface/50 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className={`mood-bubble mood-${entry.mood} text-xl`}>
                      {entry.mood === 'happy' && '😊'}
                      {entry.mood === 'content' && '😌'}
                      {entry.mood === 'calm' && '😇'}
                    </div>
                    <span className="capitalize text-sm">{entry.mood}</span>
                  </div>
                  <span className="text-xs text-text/50">{entry.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Actions and Achievements */}
        <div className="w-1/3 space-y-6">
          {/* Site Controls */}
          <SiteControls />
          
          {/* Quick Actions */}
          <div className="card backdrop-blur-sm bg-surface/70">
            <h2 className="text-sm font-medium text-text/70 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300"
                onClick={openDashboardTab}
                aria-label="Open Dashboard"
              >
                <BarChart2 size={18} />
                <span>Dashboard</span>
              </button>
              <Link 
                to="/meditation"
                className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300"
              >
                <Music size={18} />
                <span>Meditation</span>
              </Link>
              <Link 
                to="/breathing"
                className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300"
              >
                <Wind size={18} />
                <span>Breathing</span>
              </Link>
              <Link 
                to="/journal"
                className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300"
              >
                <BookOpen size={18} />
                <span>Journal</span>
              </Link>
              <Link 
                to="/achievements"
                className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300 col-span-2"
              >
                <Gift size={18} />
                <span>Achievements</span>
              </Link>
            </div>
          </div>

          {/* Achievements */}
          <div className="card backdrop-blur-sm bg-surface/70">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-text/70">Achievements</h2>
              <Link 
                to="/achievements"
                className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full hover:bg-primary/30 transition-colors"
              >
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {achievements.slice(0, 3).map((achievement, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded-xl ${achievement.achieved ? 'bg-surface/50' : 'bg-surface/30'} backdrop-blur-sm`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`p-1 rounded-full ${achievement.achieved ? 'text-primary bg-primary/20' : 'text-text/30 bg-surface/50'}`}>
                      {achievement.icon}
                    </div>
                    <h3 className={`text-sm font-medium ${achievement.achieved ? 'text-text' : 'text-text/50'}`}>
                      {achievement.name}
                    </h3>
                  </div>
                  <p className="text-xs text-text/50 ml-7">{achievement.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Reminders */}
          <div className="card backdrop-blur-sm bg-surface/70">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-text/70">Today's Reminders</h2>
              <button className="text-xs bg-surface/50 hover:bg-surface/70 px-2 py-1 rounded-full transition-colors duration-300">
                <Bell size={14} className="inline mr-1" />
                Add
              </button>
            </div>
            <div className="space-y-2">
              {reminders.map((reminder, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-surface/50 backdrop-blur-sm">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-primary" />
                    <span className="text-sm">{reminder.activity}</span>
                  </div>
                  <span className="text-xs text-text/50">{reminder.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Support Modal */}
      {showEmergencySupport && (
        <EmergencySupport onClose={() => setShowEmergencySupport(false)} />
      )}
    </div>
  );
};

export default Popup;