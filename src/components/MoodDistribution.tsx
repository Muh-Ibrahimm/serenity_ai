import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { MoodEntry } from '../types';
import { useTheme } from '../contexts/ThemeContext';

ChartJS.register(ArcElement, Tooltip, Legend);

interface MoodDistributionProps {
  moodHistory: MoodEntry[];
}

const moodColors = {
  happy: '#10B981',    // green-500
  content: '#3B82F6',  // blue-500
  calm: '#8B5CF6',     // violet-500
  neutral: '#9CA3AF',  // gray-400
  sad: '#0EA5E9',      // sky-500
  stressed: '#F59E0B', // amber-500
  angry: '#EF4444'     // red-500
};

const MoodDistribution: React.FC<MoodDistributionProps> = ({ moodHistory }) => {
  const { isDarkMode } = useTheme();
  
  // Count occurrences of each mood
  const moodCounts = moodHistory.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const data = {
    labels: Object.keys(moodCounts).map(mood => 
      mood.charAt(0).toUpperCase() + mood.slice(1)
    ),
    datasets: [
      {
        data: Object.values(moodCounts),
        backgroundColor: Object.keys(moodCounts).map(mood => moodColors[mood as keyof typeof moodColors]),
        borderWidth: 1,
        borderColor: isDarkMode ? '#1E293B' : '#FFFFFF',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: isDarkMode ? '#E2E8F0' : '#475569',
          padding: 16,
          font: {
            size: 12,
          },
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        titleColor: isDarkMode ? '#E2E8F0' : '#1E293B',
        bodyColor: isDarkMode ? '#E2E8F0' : '#1E293B',
        borderColor: 'rgba(100, 116, 139, 0.2)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = Math.round((value / total) * 100);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      },
    },
  };

  return (
    <div className="card p-4">
      <h3 className="font-medium mb-4">Mood Distribution</h3>
      <div className="h-64">
        <Doughnut data={data} options={options} />
      </div>
    </div>
  );
};

export default MoodDistribution;
