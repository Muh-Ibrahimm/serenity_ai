import React from 'react';
import { Quote } from '../types';
import { RefreshCw, Quote as QuoteIcon } from 'lucide-react';

interface QuoteDisplayProps {
  quote: Quote;
  onRefresh?: () => void;
}

const QuoteDisplay: React.FC<QuoteDisplayProps> = ({ quote, onRefresh }) => {
  return (
    <div className="relative p-2">
      <div className="absolute top-0 left-0 transform -translate-x-1 -translate-y-1">
        <QuoteIcon size={16} className="text-primary/30" />
      </div>
      <blockquote className="text-sm leading-relaxed text-text/90 pl-4">
        <p className="italic font-light">{quote.text}</p>
        <footer className="text-xs text-text/60 mt-3 font-medium not-italic flex items-center">
          <div className="h-px w-8 bg-gradient-to-r from-primary/50 to-secondary/50 mr-2" />
          {quote.author}
        </footer>
      </blockquote>
      {onRefresh && (
        <button 
          onClick={onRefresh}
          className="absolute top-2 right-2 p-2 rounded-full hover:bg-surface/80 transition-all duration-300 hover:shadow-lg transform hover:scale-110"
          aria-label="Get new quote"
        >
          <RefreshCw size={14} className="text-primary" />
        </button>
      )}
    </div>
  );
};

export default QuoteDisplay;