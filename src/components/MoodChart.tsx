import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { MoodEntry } from '../types';
import dayjs from 'dayjs';
import { useTheme } from '../contexts/ThemeContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface MoodChartProps {
  moodHistory: MoodEntry[];
  dateRange: 'week' | 'month' | 'year';
  currentPeriod: Date;
}

const moodToScore: Record<string, number> = {
  'happy': 5,
  'content': 4,
  'calm': 3,
  'neutral': 2,
  'sad': 1,
  'stressed': 0,
  'angry': 0
};

const MoodChart: React.FC<MoodChartProps> = ({ moodHistory, dateRange, currentPeriod }) => {
  const { isDarkMode } = useTheme();
  
  // Filter data for the selected period
  const filteredData = React.useMemo(() => {
    const currentDate = dayjs(currentPeriod);
    let startDate;
    let endDate;
    
    if (dateRange === 'week') {
      startDate = currentDate.startOf('week');
      endDate = currentDate.endOf('week');
    } else if (dateRange === 'month') {
      startDate = currentDate.startOf('month');
      endDate = currentDate.endOf('month');
    } else {
      startDate = currentDate.startOf('year');
      endDate = currentDate.endOf('year');
    }
    
    return moodHistory.filter(entry => {
      const entryDate = dayjs(entry.timestamp);
      return entryDate.isAfter(startDate) && entryDate.isBefore(endDate);
    });
  }, [moodHistory, dateRange, currentPeriod]);
  
  // Prepare data for chart
  const prepareChartData = () => {
    // Generate date labels based on the selected range
    const currentDate = dayjs(currentPeriod);
    let labels: string[] = [];
    let dateFormat = '';
    let groupInterval = '';
    
    if (dateRange === 'week') {
      dateFormat = 'ddd';
      groupInterval = 'day';
      for (let i = 0; i < 7; i++) {
        labels.push(currentDate.startOf('week').add(i, 'day').format(dateFormat));
      }
    } else if (dateRange === 'month') {
      dateFormat = 'D';
      groupInterval = 'day';
      const daysInMonth = currentDate.daysInMonth();
      for (let i = 1; i <= daysInMonth; i++) {
        labels.push(i.toString());
      }
    } else { // year
      dateFormat = 'MMM';
      groupInterval = 'month';
      for (let i = 0; i < 12; i++) {
        labels.push(currentDate.startOf('year').add(i, 'month').format(dateFormat));
      }
    }
    
    // Group data by the appropriate interval
    const groupedData: Record<string, number[]> = {};
    labels.forEach(label => {
      groupedData[label] = [];
    });
    
    filteredData.forEach(entry => {
      const entryDate = dayjs(entry.timestamp);
      let key;
      
      if (dateRange === 'week') {
        key = entryDate.format(dateFormat);
      } else if (dateRange === 'month') {
        key = entryDate.date().toString();
      } else {
        key = entryDate.format(dateFormat);
      }
      
      if (groupedData[key]) {
        groupedData[key].push(moodToScore[entry.mood] || 2);
      }
    });
    
    // Calculate averages for each interval
    const data = labels.map(label => {
      const scores = groupedData[label];
      if (scores.length === 0) return null;
      return scores.reduce((sum, score) => sum + score, 0) / scores.length;
    });
    
    return { labels, data };
  };
  
  const { labels, data } = prepareChartData();
  
  const chartData = {
    labels,
    datasets: [
      {
        label: 'Mood Score',
        data,
        fill: true,
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: 'rgba(59, 130, 246, 1)',
        tension: 0.4,
        pointBackgroundColor: 'rgba(59, 130, 246, 1)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };
  
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 0,
        max: 5,
        grid: {
          color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)',
          callback: function(value: any) {
            const labels = ['Stressed/Angry', 'Sad', 'Neutral', 'Calm', 'Content', 'Happy'];
            return labels[value as number];
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)',
        }
      }
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: isDarkMode ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.8)',
        titleColor: isDarkMode ? '#fff' : '#000',
        bodyColor: isDarkMode ? '#fff' : '#000',
        borderColor: 'rgba(59, 130, 246, 0.5)',
        borderWidth: 1,
        callbacks: {
          label: function(context: any) {
            const value = context.parsed.y;
            const labels = ['Stressed/Angry', 'Sad', 'Neutral', 'Calm', 'Content', 'Happy'];
            return `Mood: ${labels[value]}`;
          }
        }
      }
    }
  };
  
  return (
    <div className="h-64">
      {filteredData.length > 0 ? (
        <Line data={chartData} options={options as any} />
      ) : (
        <div className="h-full flex flex-col items-center justify-center text-text/60">
          <p>No mood data available for this period.</p>
          <p className="text-sm mt-1">Start tracking your moods to see them here!</p>
        </div>
      )}
    </div>
  );
};

export default MoodChart;