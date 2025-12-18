import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from './components/ui/toaster';
import Popup from './components/Popup';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import ThemeProvider from './contexts/ThemeContext';
import MoodProvider from './contexts/MoodContext';
import AIProvider from './contexts/AIContext';
import { MoodTracker } from './components/mood/mood-tracker';
import Analytics from './pages/Analytics';
import Navigation from './components/Navigation';
import Journal from './components/Journal';
import BreathingExercise from './components/BreathingExercise';
import MeditationTimer from './components/MeditationTimer';
import Achievements from './components/Achievements';

// ✅ Added this import for emotion analysis
import { analyzeEmotion } from "./ai/tfEmotion";

// Main layout component that includes the navigation
const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      <Navigation />
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        {children}
      </main>
    </div>
  );
};

// Wrapper component for pages that should have the main layout
const PageWithLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <MainLayout>
    <div className="max-w-6xl mx-auto w-full">
      {children}
    </div>
  </MainLayout>
);

function App() {
  return (
    <ThemeProvider>
      <MoodProvider>
        <AIProvider>
          <Router>
            <Toaster />
            <Routes>
              <Route path="/" element={<Popup />} />
              <Route
                path="/dashboard"
                element={
                  <PageWithLayout>
                    <Dashboard />
                  </PageWithLayout>
                }
              />
              <Route
                path="/settings"
                element={
                  <PageWithLayout>
                    <Settings />
                  </PageWithLayout>
                }
              />
              <Route
                path="/track"
                element={
                  <PageWithLayout>
                    <MoodTracker />
                  </PageWithLayout>
                }
              />
              <Route
                path="/analytics"
                element={
                  <PageWithLayout>
                    <Analytics />
                  </PageWithLayout>
                }
              />
              <Route
                path="/journal"
                element={
                  <PageWithLayout>
                    <Journal />
                  </PageWithLayout>
                }
              />
              <Route
                path="/breathing"
                element={
                  <PageWithLayout>
                    <BreathingExercise />
                  </PageWithLayout>
                }
              />
              <Route
                path="/meditation"
                element={
                  <PageWithLayout>
                    <MeditationTimer />
                  </PageWithLayout>
                }
              />
              <Route
                path="/achievements"
                element={
                  <PageWithLayout>
                    <Achievements />
                  </PageWithLayout>
                }
              />
            </Routes>
          </Router>
        </AIProvider>
      </MoodProvider>
    </ThemeProvider>
  );
}

export default App;
