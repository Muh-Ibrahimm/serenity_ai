import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  Moon,
  Sun,
  Bell,
  Shield,
  Trash2,
  Download,
  Info
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useMood } from '../contexts/MoodContext';

const Settings: React.FC = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { isTrackingPaused, toggleTracking, exportData, clearData } = useMood();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [notificationFrequency, setNotificationFrequency] = useState('medium');
  const [emotionDetectionEnabled, setEmotionDetectionEnabled] = useState(true);

  React.useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['emotionDetectionEnabled', 'notificationsEnabled', 'notificationFrequency'], (result) => {
        if (typeof result.emotionDetectionEnabled === 'boolean') setEmotionDetectionEnabled(result.emotionDetectionEnabled);
        if (typeof result.notificationsEnabled === 'boolean') setNotificationsEnabled(result.notificationsEnabled);
        if (typeof result.notificationFrequency === 'string') setNotificationFrequency(result.notificationFrequency);
      });
    }
  }, []);

  return (
    <div className="max-w-lg mx-auto p-6 bg-background text-text min-h-screen">
      <header className="flex items-center mb-6">
        <Link to="/" className="flex items-center text-primary hover:underline">
          <ChevronLeft size={18} />
          <span>Back</span>
        </Link>
        <h1 className="text-xl font-semibold mx-auto pr-6">Settings</h1>
      </header>

      <div className="space-y-6">
        <section className="card">
          <h2 className="text-lg font-medium mb-4">Appearance</h2>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
              <span>Theme</span>
            </div>
            <button 
              onClick={toggleTheme} 
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-neutral/20"
            >
              <span className="sr-only">Toggle theme</span>
              <span
                className={`${
                  isDarkMode ? 'translate-x-6 bg-primary' : 'translate-x-1 bg-white'
                } inline-block h-4 w-4 rounded-full transition`}
              />
            </button>
          </div>
        </section>

        <section className="card">
          <h2 className="text-lg font-medium mb-4">Notifications</h2>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Bell size={18} />
              <span>Enable Notifications</span>
            </div>
            <button 
              onClick={() => setNotificationsEnabled(!notificationsEnabled)} 
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-neutral/20"
            >
              <span className="sr-only">Toggle notifications</span>
              <span
                className={`${
                  notificationsEnabled ? 'translate-x-6 bg-primary' : 'translate-x-1 bg-white'
                } inline-block h-4 w-4 rounded-full transition`}
              />
            </button>
          </div>
          
          {notificationsEnabled && (
            <div className="ml-8 mb-4 animate-fade-in-up">
              <p className="text-sm text-text/70 mb-2">Notification Frequency</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => setNotificationFrequency('low')}
                  className={`btn ${notificationFrequency === 'low' ? 'btn-primary' : 'btn-outline'} text-xs py-1`}
                >
                  Low
                </button>
                <button 
                  onClick={() => setNotificationFrequency('medium')}
                  className={`btn ${notificationFrequency === 'medium' ? 'btn-primary' : 'btn-outline'} text-xs py-1`}
                >
                  Medium
                </button>
                <button 
                  onClick={() => setNotificationFrequency('high')}
                  className={`btn ${notificationFrequency === 'high' ? 'btn-primary' : 'btn-outline'} text-xs py-1`}
                >
                  High
                </button>
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="text-sm text-text/70">Emotion Detection</div>
            </div>
            <button 
              onClick={() => {
                const next = !emotionDetectionEnabled;
                setEmotionDetectionEnabled(next);
                if (typeof chrome !== 'undefined' && chrome.storage) {
                  chrome.storage.local.set({ emotionDetectionEnabled: next, consentGiven: next });
                } else {
                  localStorage.setItem('emotionDetectionEnabled', JSON.stringify(next));
                }
              }} 
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-neutral/20"
            >
              <span className="sr-only">Toggle emotion detection</span>
              <span
                className={`${
                  emotionDetectionEnabled ? 'translate-x-6 bg-primary' : 'translate-x-1 bg-white'
                } inline-block h-4 w-4 rounded-full transition`}
              />
            </button>
          </div>
        </section>

        <section className="card">
          <h2 className="text-lg font-medium mb-4">Tracking</h2>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Shield size={18} />
              <span>Pause Tracking</span>
            </div>
            <button 
              onClick={toggleTracking} 
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-neutral/20"
            >
              <span className="sr-only">Toggle tracking</span>
              <span
                className={`${
                  isTrackingPaused ? 'translate-x-6 bg-stressed' : 'translate-x-1 bg-white'
                } inline-block h-4 w-4 rounded-full transition`}
              />
            </button>
          </div>
          
          <div className="text-sm text-text/70 mb-4">
            <p>Manage site permissions in the main popup to control where emotion detection is active.</p>
          </div>
        </section>

        <section className="card">
          <h2 className="text-lg font-medium mb-4">Data Management</h2>
          
          <div className="flex flex-col gap-2">
            <button 
              onClick={exportData}
              className="btn btn-outline justify-start"
            >
              <Download size={16} />
              <span>Export Data</span>
            </button>
            
            <button 
              onClick={clearData}
              className="btn btn-outline justify-start text-stressed"
            >
              <Trash2 size={16} />
              <span>Clear All Data</span>
            </button>
          </div>
        </section>
        
        <section className="card">
          <h2 className="text-lg font-medium mb-4">About</h2>
          
          <div className="flex items-start gap-3 mb-4">
            <Info size={18} className="mt-0.5" />
            <div>
              <p className="text-sm">MoodFlow - Emotional Wellness Tracker</p>
              <p className="text-xs text-text/70 mt-1">Version 1.0.0</p>
              <p className="text-xs text-text/70 mt-3">
                Your data is stored locally on your device and never sent to any server.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;