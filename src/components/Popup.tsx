import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
  Heart
} from 'lucide-react';
import { useMood } from '../contexts/MoodContext';
import { useTheme } from '../contexts/ThemeContext';
import MoodSelector from './MoodSelector';
import QuoteDisplay from './QuoteDisplay';
import SiteControls from './SiteControls';
import { Quote } from '../types';

const quotes: Quote[] = [
  { text: "Your emotions are the slaves to your thoughts, and you are the slave to your emotions.", author: "Elizabeth Gilbert" },
  { text: "The best way to capture moments is to pay attention.", author: "Jon Kabat-Zinn" },
  { text: "Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor.", author: "Thich Nhat Hanh" },
  { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman" },
  { text: "Your mind is a garden. Your thoughts are the seeds. You can grow flowers or you can grow weeds.", author: "Anonymous" }
];

const Popup: React.FC = () => {
  const { currentMood, isTrackingPaused, toggleTracking } = useMood();
  const { isDarkMode, toggleTheme } = useTheme();
  const [quote, setQuote] = useState<Quote>(quotes[0]);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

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
  }, []);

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
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">MoodFlow</span>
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
          <div className="mb-6 relative text-center">
            <h2 className="text-sm font-medium text-text/70 mb-4 flex items-center justify-center gap-2">
              How are you feeling?
              <span className="text-xs text-text/50">(Select your mood)</span>
            </h2>
            <MoodSelector />
          </div>

          {currentMood && (
            <div className="card mb-6 animate-fade-in-up backdrop-blur-sm bg-surface/70">
              <h2 className="text-sm font-medium text-text/70 mb-3">Current Mood</h2>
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
                  <button 
                    onClick={() => setNoteOpen(!noteOpen)}
                    className="text-xs bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent hover:opacity-80 transition-opacity duration-300"
                  >
                    {noteOpen ? 'Cancel' : 'Add a note'}
                  </button>
                </div>
              </div>

              {noteOpen && (
                <div className="mt-3 animate-fade-in-up">
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full p-3 border border-neutral/20 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 bg-surface/50 backdrop-blur-sm transition-all duration-300"
                    placeholder="How are you feeling? What's on your mind?"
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
              <Link to="/dashboard" className="text-xs text-primary hover:underline">View All</Link>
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
              <Link to="/dashboard" className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300">
                <BarChart2 size={18} />
                <span>Dashboard</span>
              </Link>
              <button className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300">
                <Music size={18} />
                <span>Meditation</span>
              </button>
              <button className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300">
                <Clock size={18} />
                <span>Breathing</span>
              </button>
              <button className="btn btn-outline backdrop-blur-sm bg-surface/50 hover:bg-surface/70 transform hover:scale-105 transition-all duration-300">
                <BookOpen size={18} />
                <span>Journal</span>
              </button>
            </div>
          </div>

          {/* Achievements */}
          <div className="card backdrop-blur-sm bg-surface/70">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-text/70">Achievements</h2>
              <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">3/10</span>
            </div>
            <div className="space-y-3">
              {achievements.map((achievement, index) => (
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
    </div>
  );
};

export default Popup;