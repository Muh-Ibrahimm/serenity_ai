import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useTheme } from 'next-themes';

type AppContextType = {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  theme: string | undefined;
  setTheme: (theme: string) => void;
  isMounted: boolean;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);

  // Ensure component is mounted before accessing theme
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const value = {
    isSidebarOpen,
    toggleSidebar,
    theme: resolvedTheme || theme,
    setTheme: (newTheme: string) => setTheme(newTheme),
    isMounted,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
