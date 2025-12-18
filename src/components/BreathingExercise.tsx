import React, { useState, useEffect } from 'react';
import { Wind, Play, Pause, RotateCcw } from 'lucide-react';

interface BreathingExerciseProps {
  onClose?: () => void;
}

const BreathingExercise: React.FC<BreathingExerciseProps> = ({ onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [timeLeft, setTimeLeft] = useState(4);
  const [cycles, setCycles] = useState(0);
  const [totalCycles, setTotalCycles] = useState(5);

  const phaseDurations = {
    inhale: 4,
    hold: 4,
    exhale: 4,
    rest: 2
  };

  const phaseText = {
    inhale: 'Breathe In',
    hold: 'Hold',
    exhale: 'Breathe Out',
    rest: 'Rest'
  };

  const phaseColors = {
    inhale: 'from-blue-400 to-cyan-400',
    hold: 'from-purple-400 to-pink-400',
    exhale: 'from-green-400 to-teal-400',
    rest: 'from-yellow-400 to-orange-400'
  };

  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Move to next phase
        if (phase === 'inhale') {
          setPhase('hold');
          return phaseDurations.hold;
        } else if (phase === 'hold') {
          setPhase('exhale');
          return phaseDurations.exhale;
        } else if (phase === 'exhale') {
          setPhase('rest');
          return phaseDurations.rest;
        } else {
          // Complete one cycle
          const newCycles = cycles + 1;
          setCycles(newCycles);
          
          if (newCycles >= totalCycles) {
            setIsActive(false);
            setPhase('inhale');
            
            // Send completion message to background script
            if (typeof chrome !== 'undefined' && chrome.runtime) {
              chrome.runtime.sendMessage({ type: 'breathingComplete' });
            }
            
            return phaseDurations.inhale;
          }
          
          setPhase('inhale');
          return phaseDurations.inhale;
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, phase, cycles, totalCycles]);

  const handleStart = () => {
    setIsActive(true);
    setPhase('inhale');
    setTimeLeft(phaseDurations.inhale);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setPhase('inhale');
    setTimeLeft(phaseDurations.inhale);
    setCycles(0);
  };

  const progress = ((phaseDurations[phase] - timeLeft) / phaseDurations[phase]) * 100;
  const scale = phase === 'inhale' ? 1.2 : phase === 'exhale' ? 0.8 : 1;

  return (
    <div className="w-full max-w-md mx-auto p-6 card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Wind size={20} className="text-primary" />
          Breathing Exercise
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

      {/* Breathing Circle Animation */}
      <div className="relative flex items-center justify-center mb-8" style={{ height: '300px' }}>
        {/* Outer glow */}
        <div 
          className="absolute w-64 h-64 rounded-full opacity-20 blur-2xl transition-all duration-1000"
          style={{
            background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
            transform: `scale(${scale})`,
          }}
        />
        
        {/* Main breathing circle */}
        <div 
          className={`relative w-48 h-48 rounded-full bg-gradient-to-br ${phaseColors[phase]} shadow-2xl flex items-center justify-center transition-all duration-1000`}
          style={{
            transform: `scale(${scale})`,
          }}
        >
          {/* Inner circle */}
          <div className="w-40 h-40 rounded-full bg-background/30 backdrop-blur-sm flex flex-col items-center justify-center">
            <p className="text-2xl font-bold text-white mb-2">
              {timeLeft}s
            </p>
            <p className="text-sm text-white/80 uppercase tracking-wider">
              {phaseText[phase]}
            </p>
          </div>
        </div>

        {/* Progress ring */}
        <svg className="absolute w-64 h-64 -rotate-90">
          <circle
            cx="128"
            cy="128"
            r="120"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            className="text-primary/20"
          />
          <circle
            cx="128"
            cy="128"
            r="120"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 120}`}
            strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
            className="text-primary transition-all duration-1000"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Cycle Counter */}
      <div className="text-center mb-6">
        <p className="text-sm text-text/70">
          Cycle {cycles} of {totalCycles}
        </p>
        <div className="flex justify-center gap-2 mt-2">
          {Array.from({ length: totalCycles }).map((_, i) => (
            <div 
              key={i}
              className={`w-2 h-2 rounded-full ${
                i < cycles ? 'bg-primary' : 'bg-neutral/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 mb-4">
        {!isActive ? (
          <button 
            onClick={handleStart}
            className="btn btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <Play size={18} />
            {cycles > 0 ? 'Resume' : 'Start'}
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
          className="btn btn-outline flex items-center justify-center gap-2"
          aria-label="Reset"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {/* Cycle Settings */}
      <div className="card bg-surface/50 p-3">
        <label className="text-sm text-text/70 mb-2 block">
          Total Cycles
        </label>
        <div className="flex gap-2">
          {[3, 5, 7, 10].map((count) => (
            <button
              key={count}
              onClick={() => {
                setTotalCycles(count);
                handleReset();
              }}
              className={`flex-1 py-2 px-3 rounded-lg text-sm transition-colors ${
                totalCycles === count
                  ? 'bg-primary text-white'
                  : 'bg-surface hover:bg-surface/80'
              }`}
            >
              {count}
            </button>
          ))}
        </div>
      </div>

      {/* Instructions */}
      {!isActive && cycles === 0 && (
        <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-xl">
          <p className="text-sm text-text/80">
            <strong>Box Breathing Technique:</strong> Follow the circle as it grows and shrinks. 
            Inhale for 4 seconds, hold for 4, exhale for 4, and rest for 2. This technique 
            helps reduce stress and anxiety.
          </p>
        </div>
      )}

      {/* Completion Message */}
      {!isActive && cycles >= totalCycles && cycles > 0 && (
        <div className="mt-4 p-4 bg-accent/10 border border-accent/20 rounded-xl text-center animate-fade-in-up">
          <p className="text-lg font-semibold text-accent mb-1">
            ✨ Great job!
          </p>
          <p className="text-sm text-text/70">
            You completed {cycles} breathing cycles. How do you feel?
          </p>
        </div>
      )}
    </div>
  );
};

export default BreathingExercise;
