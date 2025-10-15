import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Popup from './components/Popup';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import ThemeProvider from './contexts/ThemeContext';
import MoodProvider from './contexts/MoodContext';
import AIProvider from './contexts/AIContext';

function App() {
  return (
    <ThemeProvider>
      <MoodProvider>
        <AIProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Popup />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Router>
        </AIProvider>
      </MoodProvider>
    </ThemeProvider>
  );
}

export default App;