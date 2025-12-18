import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useMood } from '../contexts/MoodContext';

type SettingsProps = {
  onClose: () => void;
};

const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { isTrackingPaused, toggleTracking, clearData, exportData } = useMood();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  return (
    <div style={{ padding: 12 }}>
      <h3 style={{ marginTop: 0 }}>Settings</h3>

      <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
        <input type="checkbox" checked={isDarkMode} onChange={toggleTheme} />
        Dark mode
      </label>

      <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        <input type="checkbox" checked={!isTrackingPaused} onChange={toggleTracking} />
        Enable detection
      </label>

      <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        <input
          type="checkbox"
          checked={notificationsEnabled}
          onChange={(e) => setNotificationsEnabled(e.target.checked)}
        />
        Notifications
      </label>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" onClick={exportData}>Export Data</button>
        <button type="button" onClick={clearData}>Clear Data</button>
        <button type="button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default Settings;