import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getMoodEmoji(mood: string): string {
  const emojis: Record<string, string> = {
    great: '😊',
    good: '🙂',
    neutral: '😐',
    bad: '😕',
    awful: '😞',
  };
  return emojis[mood] || '😊';
}

export function getMoodColor(mood: string): string {
  const colors: Record<string, string> = {
    great: 'bg-green-100 text-green-800',
    good: 'bg-blue-100 text-blue-800',
    neutral: 'bg-gray-100 text-gray-800',
    bad: 'bg-yellow-100 text-yellow-800',
    awful: 'bg-red-100 text-red-800',
  };
  return colors[mood] || 'bg-gray-100 text-gray-800';
}
