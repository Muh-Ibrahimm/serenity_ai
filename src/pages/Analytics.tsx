import React, { useMemo } from 'react';
import { useMood } from '../contexts/MoodContext';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  ReferenceLine
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { format, subDays } from 'date-fns';
import { cn } from '../lib/utils';

// Color palette for charts
const COLORS = [
  '#0088FE', // blue
  '#00C49F', // teal
  '#FFBB28', // yellow
  '#FF8042', // orange
  '#8884D8', // purple
  '#FF6B6B', // red
  '#4ECDC4', // turquoise
];

// Mood value mapping for calculations
const MOOD_VALUES = {
  awful: 1,
  bad: 2,
  neutral: 3,
  good: 4,
  great: 5
};

const Analytics: React.FC = () => {
  const { moodHistory } = useMood();

  // Process data for sentiment trend over time
  const sentimentTrendData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'EEE'),
        sentiment: 0,
        count: 0,
      };
    });

    moodHistory.forEach(entry => {
      if (!entry.analysis?.sentiment) return;
      
      const entryDate = new Date(entry.timestamp);
      const dayIndex = 6 - Math.floor((new Date().getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (dayIndex >= 0 && dayIndex < 7) {
        const sentimentScore = entry.analysis.sentiment.scores.positive - entry.analysis.sentiment.scores.negative;
        last7Days[dayIndex].sentiment += sentimentScore;
        last7Days[dayIndex].count++;
      }
    });

    // Calculate average sentiment for each day
    return last7Days.map(day => ({
      date: day.date,
      sentiment: day.count > 0 ? day.sentiment / day.count : 0,
      count: day.count,
    }));
  }, [moodHistory]);

  // Process data for emotion distribution
  const emotionData = useMemo(() => {
    const emotionCounts: Record<string, number> = {};
    
    moodHistory.forEach(entry => {
      if (!entry.analysis?.emotion?.scores) return;
      
      const { dominantEmotion } = entry.analysis.emotion;
      emotionCounts[dominantEmotion] = (emotionCounts[dominantEmotion] || 0) + 1;
    });

    return Object.entries(emotionCounts).map(([emotion, count]) => ({
      name: emotion.charAt(0).toUpperCase() + emotion.slice(1),
      value: count,
    }));
  }, [moodHistory]);

  // Process data for stress levels
  const stressBurnoutData = useMemo(() => {
    const stressLevels = [0, 0, 0, 0, 0]; // Very Low to Very High
    
    moodHistory.forEach(entry => {
      if (!entry.analysis?.sentiment) return;
      
      // Simple stress level calculation based on sentiment and mood
      const moodScore = MOOD_VALUES[entry.mood as keyof typeof MOOD_VALUES] || 3;
      const sentimentScore = entry.analysis.sentiment.scores.positive - entry.analysis.sentiment.scores.negative;
      const stressLevel = Math.max(0, Math.min(4, 
        Math.floor((1 - (moodScore / 5) * (1 + sentimentScore)) * 5)
      ));
      
      stressLevels[stressLevel]++;
    });

    return stressLevels.map((count, index) => ({
      level: ['Very Low', 'Low', 'Moderate', 'High', 'Very High'][index],
      count,
      fill: [
        '#4CAF50', // Green
        '#8BC34A', // Light Green
        '#FFC107', // Amber
        '#FF9800', // Orange
        '#F44336'  // Red
      ][index]
    }));
  }, [moodHistory]);

  // Process data for topics and entities
  const { topics, entities } = useMemo(() => {
    const topicMap: Record<string, number> = {};
    const entityMap: Record<string, { type: string; count: number }> = {};
    
    moodHistory.forEach(entry => {
      // Process topics
      if (entry.analysis?.topics?.topics) {
        entry.analysis.topics.topics.forEach(topic => {
          topic.keywords.forEach(keyword => {
            topicMap[keyword] = (topicMap[keyword] || 0) + topic.score;
          });
        });
      }
      
      // Process entities
      if (entry.analysis?.entities) {
        entry.analysis.entities.forEach(entity => {
          const key = `${entity.text.toLowerCase()}_${entity.label}`;
          if (!entityMap[key]) {
            entityMap[key] = { type: entity.label, count: 0 };
          }
          entityMap[key].count++;
        });
      }
    });
    
    // Convert to arrays and sort
    const topTopics = Object.entries(topicMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 20);
      
    const topEntities = Object.entries(entityMap)
      .map(([key, data]) => ({
        text: key.split('_')[0],
        type: data.type,
        count: data.count
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
    
    return { topics: topTopics, entities: topEntities };
  }, [moodHistory]);

  // Calculate average mood over time
  const moodTrendData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'EEE'),
        mood: 0,
        count: 0,
      };
    });

    moodHistory.forEach(entry => {
      const entryDate = new Date(entry.timestamp);
      const dayIndex = 6 - Math.floor((new Date().getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (dayIndex >= 0 && dayIndex < 7) {
        last7Days[dayIndex].mood += MOOD_VALUES[entry.mood as keyof typeof MOOD_VALUES] || 0;
        last7Days[dayIndex].count++;
      }
    });

    return last7Days.map(day => ({
      date: day.date,
      mood: day.count > 0 ? day.mood / day.count : 0,
    }));
  }, [moodHistory]);

  // Calculate overall sentiment distribution
  const sentimentDistribution = useMemo(() => {
    const distribution = { positive: 0, neutral: 0, negative: 0 };
    
    moodHistory.forEach(entry => {
      if (entry.analysis?.sentiment) {
        const { label } = entry.analysis.sentiment;
        if (label in distribution) {
          distribution[label as keyof typeof distribution]++;
        }
      }
    });
    
    return Object.entries(distribution).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      fill: 
        name === 'positive' ? '#4CAF50' : 
        name === 'neutral' ? '#FFC107' : '#F44336'
    }));
  }, [moodHistory]);

  // Get the most recent mood entry for the summary
  const latestMoodEntry = moodHistory.length > 0 ? moodHistory[moodHistory.length - 1] : null;
  const latestEmotion = latestMoodEntry?.analysis?.emotion?.dominantEmotion || 'neutral';
  const latestSentiment = latestMoodEntry?.analysis?.sentiment?.label || 'neutral';

  // Render a custom label for the pie chart
  const renderCustomizedLabel = ({ 
    cx, 
    cy, 
    midAngle, 
    innerRadius, 
    outerRadius, 
    percent = 0, 
    name 
  }: { 
    cx: number; 
    cy: number; 
    midAngle: number; 
    innerRadius: number; 
    outerRadius: number; 
    percent?: number; 
    name: string 
  }) => {
    const RADIAN = Math.PI / 180;
    const radius = 25 + innerRadius + (outerRadius - innerRadius);
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="#888"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="text-xs"
      >
        {`${name} ${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  // Render a custom bar label
  const renderCustomBarLabel = ({ 
    x, 
    y, 
    width, 
    value 
  }: { 
    x: number; 
    y: number; 
    width: number; 
    value: number 
  }) => {
    return (
      <text x={x + width / 2} y={y - 5} fill="#666" textAnchor="middle" className="text-xs">
        {value > 0 ? value : ''}
      </text>
    );
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Analytics Dashboard</h1>
        <p className="text-muted-foreground mt-1">Insights from your mood and activity data</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{moodHistory.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Mood records tracked</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Current Mood</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <span className="text-2xl mr-2">
                {latestMoodEntry ? (
                  <span className={cn(
                    'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    latestMoodEntry.mood === 'great' && 'bg-green-100 text-green-800',
                    latestMoodEntry.mood === 'good' && 'bg-blue-100 text-blue-800',
                    latestMoodEntry.mood === 'neutral' && 'bg-gray-100 text-gray-800',
                    latestMoodEntry.mood === 'bad' && 'bg-yellow-100 text-yellow-800',
                    latestMoodEntry.mood === 'awful' && 'bg-red-100 text-red-800'
                  )}>
                    {latestMoodEntry.mood.charAt(0).toUpperCase() + latestMoodEntry.mood.slice(1)}
                  </span>
                ) : 'N/A'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Latest mood entry</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Dominant Emotion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{latestEmotion}</div>
            <p className="text-xs text-muted-foreground mt-1">From latest analysis</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sentiment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <span className={cn(
                'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset',
                latestSentiment === 'positive' && 'bg-green-50 text-green-700 ring-green-600/20',
                latestSentiment === 'neutral' && 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
                latestSentiment === 'negative' && 'bg-red-50 text-red-700 ring-red-600/20'
              )}>
                {latestSentiment.charAt(0).toUpperCase() + latestSentiment.slice(1)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Overall sentiment</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Mood Trend Over Time */}
        <Card className="h-[400px]">
          <CardHeader>
            <CardTitle>Mood Trend</CardTitle>
            <CardDescription>Your average mood over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="h-[calc(100%-80px)]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280' }}
                />
                <YAxis 
                  domain={[0, 5]} 
                  ticks={[1, 2, 3, 4, 5]} 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#6B7280' }}
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                          <p className="font-medium">{label}</p>
                          <p className="text-sm">
                            Mood: {payload[0].value?.toFixed(1)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="mood" 
                  stroke="#6366F1" 
                  strokeWidth={2}
                  dot={{
                    r: 4,
                    stroke: '#6366F1',
                    strokeWidth: 2,
                    fill: '#fff',
                  }}
                  activeDot={{
                    r: 6,
                    stroke: '#4F46E5',
                    strokeWidth: 2,
                    fill: '#6366F1',
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sentiment Trend */}
        <Card className="h-[400px]">
          <CardHeader>
            <CardTitle>Sentiment Trend</CardTitle>
            <CardDescription>Your sentiment analysis over time</CardDescription>
          </CardHeader>
          <CardContent className="h-[calc(100%-80px)]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sentimentTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280' }}
                />
                <YAxis 
                  domain={[-1, 1]} 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#6B7280' }}
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const sentiment = payload[0].value as number;
                      const sentimentLabel = 
                        sentiment > 0.3 ? 'Positive' : 
                        sentiment < -0.3 ? 'Negative' : 'Neutral';
                      
                      return (
                        <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                          <p className="font-medium">{label}</p>
                          <p className="text-sm">
                            Sentiment: {sentimentLabel} ({sentiment.toFixed(2)})
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine y={0} stroke="#9CA3AF" strokeDasharray="3 3" />
                <Line 
                  type="monotone" 
                  dataKey="sentiment" 
                  stroke="#10B981" 
                  strokeWidth={2}
                  dot={{
                    r: 4,
                    stroke: '#10B981',
                    strokeWidth: 2,
                    fill: '#fff',
                  }}
                  activeDot={{
                    r: 6,
                    stroke: '#059669',
                    strokeWidth: 2,
                    fill: '#10B981',
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Emotion Distribution */}
        <Card className="h-[400px]">
          <CardHeader>
            <CardTitle>Emotion Distribution</CardTitle>
            <CardDescription>Your most common emotional states</CardDescription>
          </CardHeader>
          <CardContent className="h-[calc(100%-80px)]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={emotionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={renderCustomizedLabel}
                  labelLine={false}
                >
                  {emotionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number, name: string, props: any) => [
                    `${props.payload.name}: ${value} entries`,
                    'Count'
                  ]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Stress and Burnout Scale */}
        <Card className="h-[400px]">
          <CardHeader>
            <CardTitle>Stress Levels</CardTitle>
            <CardDescription>Distribution of your stress levels</CardDescription>
          </CardHeader>
          <CardContent className="h-[calc(100%-80px)]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stressBurnoutData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid horizontal={true} vertical={false} strokeDasharray="3 3" />
                <XAxis type="number" axisLine={false} tickLine={false} />
                <YAxis 
                  dataKey="level" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#6B7280' }}
                />
                <Tooltip 
                  formatter={(value: number) => [`${value} entries`, 'Count']}
                />
                <Bar 
                  dataKey="count" 
                  radius={[0, 4, 4, 0]}
                  label={renderCustomBarLabel}
                >
                  {stressBurnoutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sentiment Distribution */}
        <Card className="h-[400px]">
          <CardHeader>
            <CardTitle>Sentiment Analysis</CardTitle>
            <CardDescription>Distribution of sentiment in your entries</CardDescription>
          </CardHeader>
          <CardContent className="h-[calc(100%-80px)]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart 
                innerRadius="20%" 
                outerRadius="100%" 
                barSize={20} 
                data={sentimentDistribution}
                startAngle={90}
                endAngle={-270}
              >
                <RadialBar
                  label={{ position: 'insideStart', fill: '#fff', fontSize: 12 }}
                  background
                  dataKey="value"
                >
                  {sentimentDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </RadialBar>
                <Legend 
                  iconSize={10} 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right"
                  formatter={(value, entry: any, index) => {
                    const total = sentimentDistribution.reduce((sum, item) => sum + item.value, 0);
                    const percentage = total > 0 
                      ? Math.round((entry.payload.value / total) * 100) 
                      : 0;
                    return `${value} (${percentage}%)`;
                  }}
                />
                <Tooltip 
                  formatter={(value: number, name: string, props: any) => [
                    `${props.payload.name}: ${value} entries`,
                    'Count'
                  ]}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Topics and Entities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top Topics */}
        <Card>
          <CardHeader>
            <CardTitle>Recurring Topics</CardTitle>
            <CardDescription>Most frequently mentioned topics in your notes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mt-4">
              {topics.map((topic, index) => (
                <span 
                  key={index}
                  className={cn(
                    'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium',
                    'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
                    'transition-all hover:scale-105 cursor-pointer'
                  )}
                  style={{
                    fontSize: `${Math.min(14, 10 + topic.value * 2)}px`,
                    opacity: 0.7 + (topic.value * 0.3)
                  }}
                >
                  {topic.name}
                </span>
              ))}
              {topics.length === 0 && (
                <p className="text-sm text-muted-foreground">No topic data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Entities */}
        <Card>
          <CardHeader>
            <CardTitle>Frequent Mentions</CardTitle>
            <CardDescription>People, places, and things you mention often</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mt-4">
              {entities.map((entity, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-sm font-medium">{entity.text}</span>
                    <span className="ml-2 text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full">
                      {entity.type}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {entity.count} {entity.count === 1 ? 'time' : 'times'}
                  </span>
                </div>
              ))}
              {entities.length === 0 && (
                <p className="text-sm text-muted-foreground">No entity data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Mood Entries */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Mood Entries</CardTitle>
          <CardDescription>Your most recent mood records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {moodHistory.slice(-5).reverse().map((entry, index) => (
              <div 
                key={index} 
                className="flex items-start p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-shrink-0 mr-4">
                  <div className={cn(
                    'h-10 w-10 rounded-full flex items-center justify-center text-white',
                    entry.mood === 'great' && 'bg-green-500',
                    entry.mood === 'good' && 'bg-blue-500',
                    entry.mood === 'neutral' && 'bg-gray-500',
                    entry.mood === 'bad' && 'bg-yellow-500',
                    entry.mood === 'awful' && 'bg-red-500'
                  )}>
                    {entry.mood === 'great' && '😊'}
                    {entry.mood === 'good' && '🙂'}
                    {entry.mood === 'neutral' && '😐'}
                    {entry.mood === 'bad' && '😕'}
                    {entry.mood === 'awful' && '😞'}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">
                      {entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1)} Mood
                    </h4>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(entry.timestamp), 'MMM d, yyyy h:mm a')}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {entry.note}
                    </p>
                  )}
                  {entry.analysis?.emotion && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                        {entry.analysis.emotion.dominantEmotion}
                      </span>
                      {entry.analysis.sentiment && (
                        <span className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                          entry.analysis.sentiment.label === 'positive' && 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                          entry.analysis.sentiment.label === 'neutral' && 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
                          entry.analysis.sentiment.label === 'negative' && 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        )}>
                          {entry.analysis.sentiment.label}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {moodHistory.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No mood entries found. Start tracking your mood to see analytics.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;
