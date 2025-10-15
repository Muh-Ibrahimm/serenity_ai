import React from 'react';

const DecorativeIllustrations: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Floating shapes */}
      <div className="absolute top-20 right-10 w-16 h-16 opacity-20">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="2" className="text-primary animate-pulse" />
        </svg>
      </div>
      
      <div className="absolute bottom-20 left-10 w-12 h-12 opacity-20">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="20" width="60" height="60" stroke="currentColor" strokeWidth="2" className="text-secondary animate-pulse delay-100" />
        </svg>
      </div>
      
      <div className="absolute top-1/2 left-5 w-8 h-8 opacity-20">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M50 10L90 90H10L50 10Z" stroke="currentColor" strokeWidth="2" className="text-accent animate-pulse delay-200" />
        </svg>
      </div>

      {/* Animated dots */}
      <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-ping"></div>
      <div className="absolute top-3/4 right-1/4 w-2 h-2 bg-secondary rounded-full animate-ping delay-100"></div>
      <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-accent rounded-full animate-ping delay-200"></div>

      {/* Gradient orbs */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-secondary/10 to-transparent rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
      <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-gradient-to-r from-accent/5 to-transparent rounded-full blur-2xl transform -translate-x-1/2 -translate-y-1/2"></div>
    </div>
  );
};

export default DecorativeIllustrations; 