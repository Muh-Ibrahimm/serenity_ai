import { useMemo, useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Mood } from '../../types';
import { useMood } from '../../contexts/MoodContext';
import { format, isSameDay, parseISO } from 'date-fns';
import { getMoodEmoji } from '../../lib/utils';
import { analyzeEmotion } from '../../ai/tfEmotion';

type MoodOption = {
  id: Mood;
  label: string;
  emoji: string;
  color: string;
};

const moodOptions: MoodOption[] = [
  { id: 'awful', label: 'Awful', emoji: getMoodEmoji('awful'), color: 'bg-red-500' },
  { id: 'bad', label: 'Bad', emoji: getMoodEmoji('bad'), color: 'bg-orange-500' },
  { id: 'neutral', label: 'Neutral', emoji: getMoodEmoji('neutral'), color: 'bg-yellow-500' },
  { id: 'good', label: 'Good', emoji: getMoodEmoji('good'), color: 'bg-blue-500' },
  { id: 'great', label: 'Great', emoji: getMoodEmoji('great'), color: 'bg-emerald-500' },
];

export function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [note, setNote] = useState('');
  const [detectedEmotion, setDetectedEmotion] = useState<'happy' | 'sad' | 'angry' | 'neutral' | ''>('');
  const { setMood, moodHistory } = useMood();
  const [showNoteInput, setShowNoteInput] = useState(false);

  const handleMoodSelect = (mood: Mood) => {
    setSelectedMood(mood);
    setShowNoteInput(true);
  };

  const handleSubmit = async () => {
    if (selectedMood) {
      const emotion = await analyzeEmotion(note || '');
      setDetectedEmotion(emotion);
      setMood(selectedMood, note || undefined);
      setNote('');
      setSelectedMood(null);
      setShowNoteInput(false);
    }
  };

  const today = new Date();
  const formattedDate = format(today, 'EEEE, MMMM do');

  const todaysEntry = useMemo(() => {
    return moodHistory.find((entry) => isSameDay(parseISO(entry.timestamp), today));
  }, [moodHistory, today]);

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>How are you feeling today?</CardTitle>
        <CardDescription>{formattedDate}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {todaysEntry ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">{getMoodEmoji(todaysEntry.mood)}</div>
            <p className="text-lg font-medium">
              You're feeling <span className="capitalize">{todaysEntry.mood}</span> today
            </p>
            {todaysEntry.note && (
              <p className="mt-2 text-muted-foreground">"{todaysEntry.note}"</p>
            )}
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center gap-2">
              {moodOptions.map((mood) => (
                <button
                  key={mood.id}
                  onClick={() => handleMoodSelect(mood.id)}
                  className={`flex-1 flex flex-col items-center justify-center p-4 rounded-lg transition-all ${
                    selectedMood === mood.id
                      ? `${mood.color} text-white scale-105`
                      : 'bg-muted hover:bg-accent hover:text-accent-foreground'
                  }`}
                >
                  <span className="text-3xl mb-1">{mood.emoji}</span>
                  <span className="text-sm">{mood.label}</span>
                </button>
              ))}
            </div>

            {showNoteInput && (
              <div className="space-y-2">
                <label htmlFor="mood-note" className="text-sm font-medium">
                  Add a note (optional)
                </label>
                <textarea
                  id="mood-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full p-3 border rounded-lg min-h-[100px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="How are you feeling? What's on your mind?"
                />
                {detectedEmotion && (
                  <p className="text-sm text-muted-foreground">
                    Detected emotion: <span className="font-medium capitalize">{detectedEmotion}</span>
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
      {!todaysEntry && showNoteInput && (
        <CardFooter className="flex justify-end">
          <Button onClick={handleSubmit} disabled={!selectedMood}>
            Save Mood
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
