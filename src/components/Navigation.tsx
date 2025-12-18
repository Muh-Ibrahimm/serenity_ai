import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  BarChart2, 
  Settings, 
  PlusCircle,
  Activity,
  Calendar as CalendarIcon,
  Trophy,
  BookOpen,
  Wind
} from 'lucide-react';
import { cn } from '../lib/utils';

const Navigation: React.FC = () => {
  const location = useLocation();
  
  const navItems = [
    { 
      name: 'Home', 
      path: '/dashboard', 
      icon: <Home className="w-5 h-5" /> 
    },
    { 
      name: 'Analytics', 
      path: '/analytics', 
      icon: <BarChart2 className="w-5 h-5" /> 
    },
    { 
      name: 'Track Mood', 
      path: '/track', 
      icon: <PlusCircle className="w-5 h-5" />,
      className: 'bg-primary text-primary-foreground hover:bg-primary/90 rounded-full p-2 -mt-2'
    },
    { 
      name: 'Journal', 
      path: '/journal', 
      icon: <BookOpen className="w-5 h-5" /> 
    },
    { 
      name: 'Breathing', 
      path: '/breathing', 
      icon: <Wind className="w-5 h-5" /> 
    },
    { 
      name: 'Achievements', 
      path: '/achievements', 
      icon: <Trophy className="w-5 h-5" /> 
    },
    { 
      name: 'Settings', 
      path: '/settings', 
      icon: <Settings className="w-5 h-5" /> 
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 md:relative md:border-r md:border-t-0 md:w-20 md:h-screen">
      <div className="flex justify-around md:flex-col md:justify-start md:py-4 md:h-full">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center p-3 text-muted-foreground hover:text-foreground transition-colors',
                isActive && 'text-foreground bg-muted',
                item.className
              )}
            >
              <div className={cn(
                'p-2 rounded-lg',
                isActive && 'bg-primary/10'
              )}>
                {React.cloneElement(item.icon, {
                  className: cn(
                    'w-5 h-5',
                    isActive && 'text-primary'
                  )
                })}
              </div>
              <span className="text-xs mt-1">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;
