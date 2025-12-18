import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, X, Calendar } from 'lucide-react';
import { useMood } from '../contexts/MoodContext';
import dayjs from 'dayjs';

interface JournalEntry {
  id: string;
  date: string;
  mood: string;
  title: string;
  content: string;
  tags: string[];
}

const Journal: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isWriting, setIsWriting] = useState(false);
  const [currentEntry, setCurrentEntry] = useState({
    title: '',
    content: '',
    mood: 'neutral',
    tags: [] as string[]
  });
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const { currentMood } = useMood();

  useEffect(() => {
    // Load journal entries from storage
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['journalEntries'], (result) => {
        if (result.journalEntries) {
          setEntries(result.journalEntries);
        }
      });
    } else {
      const stored = localStorage.getItem('journalEntries');
      if (stored) {
        setEntries(JSON.parse(stored));
      }
    }
  }, []);

  const saveEntries = (newEntries: JournalEntry[]) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({ journalEntries: newEntries });
    } else {
      localStorage.setItem('journalEntries', JSON.stringify(newEntries));
    }
    setEntries(newEntries);
  };

  const handleSaveEntry = () => {
    if (!currentEntry.title && !currentEntry.content) return;

    const newEntry: JournalEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      mood: currentMood || currentEntry.mood,
      title: currentEntry.title || 'Untitled',
      content: currentEntry.content,
      tags: currentEntry.tags
    };

    const updatedEntries = [newEntry, ...entries];
    saveEntries(updatedEntries);
    
    // Reset form
    setCurrentEntry({
      title: '',
      content: '',
      mood: 'neutral',
      tags: []
    });
    setIsWriting(false);
  };

  const handleDeleteEntry = (id: string) => {
    if (confirm('Delete this journal entry?')) {
      const updatedEntries = entries.filter(e => e.id !== id);
      saveEntries(updatedEntries);
      setSelectedEntry(null);
    }
  };

  const getMoodEmoji = (mood: string) => {
    const moodEmojis: Record<string, string> = {
      happy: '😊',
      content: '😌',
      calm: '😇',
      neutral: '😐',
      sad: '😔',
      stressed: '😩',
      angry: '😠'
    };
    return moodEmojis[mood] || '😐';
  };

  const getMoodColor = (mood: string) => {
    const colors: Record<string, string> = {
      happy: 'bg-happy/10 border-happy/30',
      content: 'bg-content/10 border-content/30',
      calm: 'bg-calm/10 border-calm/30',
      neutral: 'bg-neutral/10 border-neutral/30',
      sad: 'bg-sad/10 border-sad/30',
      stressed: 'bg-stressed/10 border-stressed/30',
      angry: 'bg-angry/10 border-angry/30'
    };
    return colors[mood] || colors.neutral;
  };

  if (selectedEntry) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <button 
          onClick={() => setSelectedEntry(null)}
          className="flex items-center gap-2 text-primary hover:underline mb-6"
        >
          ← Back to Journal
        </button>
        
        <div className="card">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{getMoodEmoji(selectedEntry.mood)}</span>
              <div>
                <h2 className="text-2xl font-bold text-text">{selectedEntry.title}</h2>
                <p className="text-sm text-text/50">
                  {dayjs(selectedEntry.date).format('MMMM D, YYYY • h:mm A')}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDeleteEntry(selectedEntry.id)}
              className="p-2 hover:bg-stressed/10 rounded-lg transition-colors text-stressed"
            >
              <X size={18} />
            </button>
          </div>

          {selectedEntry.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {selectedEntry.tags.map((tag, index) => (
                <span 
                  key={index}
                  className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="prose prose-invert max-w-none">
            <p className="text-text/80 whitespace-pre-wrap leading-relaxed">
              {selectedEntry.content}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isWriting) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen size={24} className="text-primary" />
            New Journal Entry
          </h2>
          <button 
            onClick={() => setIsWriting(false)}
            className="text-text/50 hover:text-text transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="card space-y-4">
          <div>
            <label className="text-sm text-text/70 mb-2 block">Title (optional)</label>
            <input
              type="text"
              value={currentEntry.title}
              onChange={(e) => setCurrentEntry({ ...currentEntry, title: e.target.value })}
              placeholder="Give your entry a title..."
              className="w-full p-3 bg-surface border border-neutral/20 rounded-xl text-lg font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="text-sm text-text/70 mb-2 block">
              How are you feeling today?
            </label>
            <textarea
              value={currentEntry.content}
              onChange={(e) => setCurrentEntry({ ...currentEntry, content: e.target.value })}
              placeholder="Write freely about your thoughts, feelings, or anything on your mind..."
              rows={12}
              className="w-full p-4 bg-surface border border-neutral/20 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 leading-relaxed"
              autoFocus
            />
            <p className="text-xs text-text/50 mt-2">
              {currentEntry.content.length} characters
            </p>
          </div>

          <div>
            <label className="text-sm text-text/70 mb-2 block">Current Mood</label>
            <div className="flex items-center gap-2 p-3 bg-surface border border-neutral/20 rounded-xl">
              <span className="text-2xl">{getMoodEmoji(currentMood || 'neutral')}</span>
              <span className="capitalize">{currentMood || 'neutral'}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={handleSaveEntry}
              disabled={!currentEntry.content}
              className="btn btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Entry
            </button>
            <button 
              onClick={() => {
                if (currentEntry.content && !confirm('Discard this entry?')) return;
                setIsWriting(false);
              }}
              className="btn btn-outline"
            >
              Cancel
            </button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-xl">
          <p className="text-sm text-text/80">
            <strong>💭 Journaling Benefits:</strong> Writing about your feelings can help process 
            emotions, reduce stress, and improve mental clarity. Be honest and write freely without 
            judgment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <BookOpen size={32} className="text-primary" />
          My Journal
        </h1>
        <button 
          onClick={() => setIsWriting(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          New Entry
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="card text-center py-16">
          <BookOpen size={64} className="mx-auto text-text/20 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Start Your Journey</h3>
          <p className="text-text/70 mb-6">
            Begin journaling to track your thoughts and emotions
          </p>
          <button 
            onClick={() => setIsWriting(true)}
            className="btn btn-primary inline-flex items-center gap-2"
          >
            <Plus size={18} />
            Write Your First Entry
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <div 
              key={entry.id}
              onClick={() => setSelectedEntry(entry)}
              className={`card hover:shadow-lg transition-all cursor-pointer border ${getMoodColor(entry.mood)}`}
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl flex-shrink-0">{getMoodEmoji(entry.mood)}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="text-lg font-semibold text-text truncate">
                      {entry.title}
                    </h3>
                    <span className="text-xs text-text/50 whitespace-nowrap flex items-center gap-1">
                      <Calendar size={12} />
                      {dayjs(entry.date).format('MMM D')}
                    </span>
                  </div>
                  <p className="text-text/70 text-sm line-clamp-2">
                    {entry.content}
                  </p>
                  {entry.tags.length > 0 && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {entry.tags.slice(0, 3).map((tag, index) => (
                        <span 
                          key={index}
                          className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                      {entry.tags.length > 3 && (
                        <span className="text-xs text-text/50">
                          +{entry.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Journal;
