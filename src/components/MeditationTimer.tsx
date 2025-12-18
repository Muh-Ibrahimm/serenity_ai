import React, { useState, useEffect } from 'react';
import { Music, Play, Pause, SkipForward, Volume2, VolumeX } from 'lucide-react';

interface MeditationTimerProps {
  onClose?: () => void;
}

const MeditationTimer: React.FC<MeditationTimerProps> = ({ onClose }) => {
  const [duration, setDuration] = useState(5); // in minutes
  const [timeLeft, setTimeLeft] = useState(duration * 60); // in seconds
  const [isActive, setIsActive] = useState(false);
  const [selectedSound, setSelectedSound] = useState<string>('rain');
  const [volume, setVolume] = useState(50);
  const [isMuted, setIsMuted] = useState(false);

  const durations = [3, 5, 10, 15, 20, 30];
  
  const sounds = [
    { id: 'rain', name: 'Rain', emoji: '🌧️' },
    { id: 'ocean', name: 'Ocean Waves', emoji: '🌊' },
    { id: 'forest', name: 'Forest', emoji: '🌲' },
    { id: 'wind', name: 'Wind Chimes', emoji: '🎐' },
    { id: 'silence', name: 'Silence', emoji: '🔇' }
  ];

  useEffect(() => {
    setTimeLeft(duration * 60);
  }, [duration]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            setIsActive(false);
            
            // Send completion message to background script
            if (typeof chrome !== 'undefined' && chrome.runtime) {
              chrome.runtime.sendMessage({ 
                type: 'meditationComplete',
                duration: duration // in minutes
              });
            }
            
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const handleStart = () => {
    setIsActive(true);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(duration * 60);
  };

  const handleSkip = () => {
    setIsActive(false);
    setTimeLeft(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;
  const isCompleted = timeLeft === 0 && !isActive;

  return (
    <div className="w-full max-w-md mx-auto p-6 card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Music size={20} className="text-secondary" />
          Meditation Timer
        </h2>
        {onClose && (
          <button 
            onClick={onClose}
            className="text-text/50 hover:text-text transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Timer Display */}
      <div className="relative flex items-center justify-center mb-8" style={{ height: '280px' }}>
        {/* Animated background */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className={`w-64 h-64 rounded-full bg-gradient-to-br from-secondary/20 to-primary/20 blur-2xl transition-all duration-1000 ${
              isActive ? 'animate-pulse' : ''
            }`}
          />
        </div>

        {/* Timer Circle */}
        <div className="relative w-56 h-56 rounded-full bg-gradient-to-br from-secondary to-primary shadow-2xl flex items-center justify-center">
          <div className="w-48 h-48 rounded-full bg-background flex flex-col items-center justify-center">
            <p className="text-5xl font-bold text-text mb-2">
              {formatTime(timeLeft)}
            </p>
            {isActive && (
              <p className="text-sm text-text/50 animate-pulse">Meditating...</p>
            )}
          </div>
        </div>

        {/* Progress Ring */}
        <svg className="absolute w-64 h-64 -rotate-90">
          <circle
            cx="128"
            cy="128"
            r="120"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            className="text-neutral/20"
          />
          <circle
            cx="128"
            cy="128"
            r="120"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 120}`}
            strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
            className="text-secondary transition-all duration-300"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Completion Message */}
      {isCompleted && (
        <div className="mb-6 p-4 bg-accent/10 border border-accent/20 rounded-xl text-center animate-fade-in-up">
          <p className="text-2xl mb-2">🧘✨</p>
          <p className="text-lg font-semibold text-accent mb-1">
            Meditation Complete!
          </p>
          <p className="text-sm text-text/70">
            Great job taking time for yourself. How do you feel?
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-3 mb-6">
        {!isActive ? (
          <button 
            onClick={handleStart}
            disabled={timeLeft === 0}
            className="btn btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play size={18} />
            {timeLeft === duration * 60 ? 'Start' : 'Resume'}
          </button>
        ) : (
          <button 
            onClick={handlePause}
            className="btn btn-outline flex-1 flex items-center justify-center gap-2"
          >
            <Pause size={18} />
            Pause
          </button>
        )}
        
        <button 
          onClick={handleReset}
          className="btn btn-outline px-6"
        >
          Reset
        </button>

        {isActive && (
          <button 
            onClick={handleSkip}
            className="btn btn-outline px-4"
            aria-label="End session"
          >
            <SkipForward size={18} />
          </button>
        )}
      </div>

      {/* Duration Selection */}
      {!isActive && (
        <div className="mb-6">
          <label className="text-sm text-text/70 mb-3 block">
            Duration (minutes)
          </label>
          <div className="grid grid-cols-6 gap-2">
            {durations.map((dur) => (
              <button
                key={dur}
                onClick={() => setDuration(dur)}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  duration === dur
                    ? 'bg-secondary text-white shadow-lg scale-105'
                    : 'bg-surface hover:bg-surface/80'
                }`}
              >
                {dur}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Ambient Sound Selection */}
      <div className="mb-6">
        <label className="text-sm text-text/70 mb-3 block">
          Ambient Sound
        </label>
        <div className="grid grid-cols-5 gap-2">
          {sounds.map((sound) => (
            <button
              key={sound.id}
              onClick={() => setSelectedSound(sound.id)}
              className={`p-3 rounded-lg text-center transition-all ${
                selectedSound === sound.id
                  ? 'bg-primary/20 border-2 border-primary'
                  : 'bg-surface hover:bg-surface/80 border border-transparent'
              }`}
            >
              <div className="text-2xl mb-1">{sound.emoji}</div>
              <div className="text-xs text-text/70">{sound.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Volume Control */}
      {selectedSound !== 'silence' && (
        <div className="card bg-surface/50 p-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm text-text/70">Volume</label>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="p-1 hover:bg-surface rounded transition-colors"
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(Number(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="w-full h-2 bg-neutral/20 rounded-lg appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-4
                     [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-secondary
                     [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <div className="flex justify-between mt-2 text-xs text-text/50">
            <span>0%</span>
            <span>{isMuted ? 0 : volume}%</span>
            <span>100%</span>
          </div>
        </div>
      )}

      {/* Meditation Tips */}
      {!isActive && timeLeft === duration * 60 && (
        <div className="mt-6 p-4 bg-secondary/5 border border-secondary/20 rounded-xl">
          <p className="text-sm text-text/80">
            <strong>💡 Meditation Tips:</strong> Find a comfortable position, close your eyes, 
            and focus on your breath. When your mind wanders, gently bring your attention back. 
            There's no right or wrong way to meditate.
          </p>
        </div>
      )}
    </div>
  );
};

export default MeditationTimer;
