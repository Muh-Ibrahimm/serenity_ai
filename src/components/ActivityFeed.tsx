import React from 'react';
import { MoodEntry } from '../types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Smile, MessageSquare, Calendar as CalendarIcon } from 'lucide-react';

dayjs.extend(relativeTime);

interface ActivityFeedProps {
  moodHistory: MoodEntry[];
  onViewDetails: (entry: MoodEntry) => void;
}

const moodEmojis: Record<string, string> = {
  happy: '😊',
  content: '😌',
  calm: '😇',
  neutral: '😐',
  sad: '😔',
  stressed: '😩',
  angry: '😠',
};

const moodColors: Record<string, string> = {
  happy: 'bg-green-100 text-green-800',
  content: 'bg-blue-100 text-blue-800',
  calm: 'bg-indigo-100 text-indigo-800',
  neutral: 'bg-gray-100 text-gray-800',
  sad: 'bg-sky-100 text-sky-800',
  stressed: 'bg-amber-100 text-amber-800',
  angry: 'bg-red-100 text-red-800',
};

const ActivityFeed: React.FC<ActivityFeedProps> = ({ moodHistory, onViewDetails }) => {
  const recentEntries = [...moodHistory]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  if (recentEntries.length === 0) {
    return (
      <div className="card p-6 text-center text-text/60">
        <p>No recent activities. Log your first mood to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-medium flex items-center gap-2">
        <MessageSquare size={18} />
        Recent Activities
      </h3>
      <div className="space-y-3">
        {recentEntries.map((entry) => (
          <div
            key={entry.id}
            className="card p-4 hover:bg-neutral/5 transition-colors cursor-pointer"
            onClick={() => onViewDetails(entry)}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-full ${moodColors[entry.mood]}`}>
                {/* ✅ FIXED: Use Smile instead of MoodSmile */}
                <Smile size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <span className="font-medium capitalize">{entry.mood}</span>
                  <span className="text-xs text-text/50 flex items-center gap-1">
                    <CalendarIcon size={12} />
                    {dayjs(entry.timestamp).fromNow()}
                  </span>
                </div>
                {entry.note && (
                  <p className="text-sm mt-1 text-ellipsis overflow-hidden whitespace-nowrap">
                    {entry.note}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityFeed;
