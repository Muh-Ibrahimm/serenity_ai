import React, { useState } from 'react';
import { Mood } from '../types';
import { Plus, X, Edit3, Zap, Check } from 'lucide-react';

interface QuickActionsProps {
  onLogMood: (mood: Mood, note?: string) => void;
  onAddJournal: (content: string) => void;
  className?: string;
}

const moodOptions: { value: Mood; label: string; emoji: string; color: string }[] = [
  { value: 'happy', label: 'Happy', emoji: '😊', color: 'bg-green-100 text-green-800 hover:bg-green-200' },
  { value: 'content', label: 'Content', emoji: '😌', color: 'bg-blue-100 text-blue-800 hover:bg-blue-200' },
  { value: 'calm', label: 'Calm', emoji: '😇', color: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200' },
  { value: 'neutral', label: 'Neutral', emoji: '😐', color: 'bg-gray-100 text-gray-800 hover:bg-gray-200' },
  { value: 'sad', label: 'Sad', emoji: '😔', color: 'bg-sky-100 text-sky-800 hover:bg-sky-200' },
  { value: 'stressed', label: 'Stressed', emoji: '😩', color: 'bg-amber-100 text-amber-800 hover:bg-amber-200' },
  { value: 'angry', label: 'Angry', emoji: '😠', color: 'bg-red-100 text-red-800 hover:bg-red-200' },
];

const QuickActions: React.FC<QuickActionsProps> = ({ onLogMood, onAddJournal, className = '' }) => {
  const [showMoodOptions, setShowMoodOptions] = useState(false);
  const [showJournalInput, setShowJournalInput] = useState(false);
  const [journalContent, setJournalContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [note, setNote] = useState('');

  const handleMoodSelect = (mood: Mood) => {
    setSelectedMood(mood);
  };

  const handleSubmitMood = () => {
    if (selectedMood) {
      onLogMood(selectedMood, note);
      setSelectedMood(null);
      setNote('');
      setShowMoodOptions(false);
    }
  };

  const handleSubmitJournal = () => {
    if (journalContent.trim()) {
      onAddJournal(journalContent);
      setJournalContent('');
      setShowJournalInput(false);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <h3 className="font-medium flex items-center gap-2">
        <Zap size={18} />
        Quick Actions
      </h3>
      
      <div className="flex flex-wrap gap-3">
        {/* Mood Logging */}
        <div className="relative">
          <button
            onClick={() => {
              setShowMoodOptions(!showMoodOptions);
              setShowJournalInput(false);
            }}
            className={`btn ${showMoodOptions ? 'btn-primary' : 'btn-outline'} flex items-center gap-2`}
            aria-expanded={showMoodOptions}
            aria-haspopup="true"
          >
            {showMoodOptions ? <X size={16} /> : <Plus size={16} />}
            <span>Log Mood</span>
          </button>
          
          {showMoodOptions && (
            <div className="absolute z-10 mt-2 w-64 bg-surface rounded-lg shadow-lg border border-neutral/20 p-3 space-y-3">
              <h4 className="font-medium text-sm">How are you feeling?</h4>
              
              <div className="grid grid-cols-4 gap-2">
                {moodOptions.map(({ value, label, emoji, color }) => (
                  <button
                    key={value}
                    onClick={() => handleMoodSelect(value as Mood)}
                    className={`p-2 rounded-lg flex flex-col items-center justify-center transition-colors ${
                      selectedMood === value ? 'ring-2 ring-primary' : ''
                    } ${color}`}
                    title={label}
                    aria-label={`Select ${label} mood`}
                  >
                    <span className="text-2xl">{emoji}</span>
                    <span className="text-xs mt-1">{label}</span>
                  </button>
                ))}
              </div>
              
              {selectedMood && (
                <div className="mt-3">
                  <label htmlFor="mood-note" className="block text-sm font-medium mb-1">
                    Add a note (optional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="mood-note"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="How are you feeling?"
                      className="input input-sm flex-1"
                      onKeyDown={(e) => e.key === 'Enter' && handleSubmitMood()}
                    />
                    <button
                      onClick={handleSubmitMood}
                      className="btn btn-primary btn-sm flex items-center gap-1"
                      disabled={!selectedMood}
                    >
                      <Check size={16} />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Journal Entry */}
        <div className="relative">
          <button
            onClick={() => {
              setShowJournalInput(!showJournalInput);
              setShowMoodOptions(false);
            }}
            className={`btn ${showJournalInput ? 'btn-primary' : 'btn-outline'} flex items-center gap-2`}
            aria-expanded={showJournalInput}
          >
            {showJournalInput ? <X size={16} /> : <Edit3 size={16} />}
            <span>Journal</span>
          </button>
          
          {showJournalInput && (
            <div className="absolute z-10 mt-2 w-80 bg-surface rounded-lg shadow-lg border border-neutral/20 p-4 right-0">
              <h4 className="font-medium text-sm mb-2">New Journal Entry</h4>
              <textarea
                value={journalContent}
                onChange={(e) => setJournalContent(e.target.value)}
                placeholder="What's on your mind?"
                className="textarea textarea-bordered w-full h-24 mb-3"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowJournalInput(false)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitJournal}
                  className="btn btn-primary btn-sm"
                  disabled={!journalContent.trim()}
                >
                  Save Entry
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickActions;
