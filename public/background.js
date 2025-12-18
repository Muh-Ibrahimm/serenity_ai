// Background script for the extension

// Initialize storage with default values if not set
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['isTrackingPaused', 'moodHistory', 'currentMood', 'emotionDetectionEnabled', 'consentGiven', 'allowedSites', 'deniedSites'], (result) => {
    const defaults = {};
    
    if (result.isTrackingPaused === undefined) {
      defaults.isTrackingPaused = false;
    }
    
    if (!result.moodHistory) {
      defaults.moodHistory = [];
    }
    
    // Default consent to false until explicitly granted via onboarding
    if (result.emotionDetectionEnabled === undefined) {
      defaults.emotionDetectionEnabled = false;
    }
    if (result.consentGiven === undefined) {
      defaults.consentGiven = false;
    }
    
    // Initialize empty site lists
    if (!result.allowedSites) {
      defaults.allowedSites = [];
    }
    if (!result.deniedSites) {
      defaults.deniedSites = [];
    }
    
    if (Object.keys(defaults).length > 0) {
      chrome.storage.local.set(defaults);
    }
    
    // Open onboarding to request consent
    try {
      const url = chrome.runtime.getURL('onboarding.html');
      chrome.tabs.create({ url });
    } catch (e) {
      // no-op
    }
    // Optionally, open dashboard on install (uncomment if desired)
    // const dashboardUrl = chrome.runtime.getURL('popup.html#/dashboard');
    // chrome.tabs.create({ url: dashboardUrl });
  });
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Add handler to open dashboard route from extension
  if (message.type === 'openDashboard') {
    const dashboardUrl = chrome.runtime.getURL('popup.html#/dashboard');
    chrome.tabs.create({ url: dashboardUrl });
    sendResponse({ success: true });
    return true;
  }
  if (message.type === 'showNotification') {
    chrome.notifications.create('', {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Serenity AI',
      message: message.content
    });
    sendResponse({ success: true });
    return true;
  }
  
  if (message.type === 'getCurrentTab') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        sendResponse({ hostname: new URL(tabs[0].url).hostname });
      } else {
        sendResponse({ hostname: null });
      }
    });
    return true;
  }
  
  if (message.type === 'updateSitePermission') {
    const { hostname, action } = message;
    chrome.storage.local.get(['allowedSites', 'deniedSites'], (result) => {
      const allowedSites = result.allowedSites || [];
      const deniedSites = result.deniedSites || [];
      
      if (action === 'allow') {
        // Remove from denied list and add to allowed list
        const newDeniedSites = deniedSites.filter(site => site !== hostname);
        const newAllowedSites = allowedSites.includes(hostname) ? allowedSites : [...allowedSites, hostname];
        chrome.storage.local.set({ allowedSites: newAllowedSites, deniedSites: newDeniedSites });
      } else if (action === 'deny') {
        // Remove from allowed list and add to denied list
        const newAllowedSites = allowedSites.filter(site => site !== hostname);
        const newDeniedSites = deniedSites.includes(hostname) ? deniedSites : [...deniedSites, hostname];
        chrome.storage.local.set({ allowedSites: newAllowedSites, deniedSites: newDeniedSites });
      } else if (action === 'remove') {
        // Remove from both lists
        const newAllowedSites = allowedSites.filter(site => site !== hostname);
        const newDeniedSites = deniedSites.filter(site => site !== hostname);
        chrome.storage.local.set({ allowedSites: newAllowedSites, deniedSites: newDeniedSites });
      }
      
      sendResponse({ success: true });
    });
    return true;
  }
  
  if (message.type === 'checkWellness') {
    chrome.storage.local.get(['moodHistory', 'isTrackingPaused'], (result) => {
      if (result.isTrackingPaused) {
        sendResponse({ shouldAlert: false });
        return;
      }
      
      // Check for consistent negative moods
      const recentEntries = result.moodHistory
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);
      
      const negativeCount = recentEntries.filter(entry => 
        ['sad', 'stressed', 'angry'].includes(entry.mood)
      ).length;
      
      sendResponse({ 
        shouldAlert: negativeCount >= 3,
        recentMoods: recentEntries.map(e => e.mood)
      });
    });
    return true;
  }
});

// Smart notification timing - avoid disturbing hours
function isGoodTimeForNotification() {
  const hour = new Date().getHours();
  // Avoid notifications between 11 PM and 8 AM
  return hour >= 8 && hour < 23;
}

// Set up periodic check for wellness with smart timing
const checkInterval = 4 * 60 * 60 * 1000; // 4 hours
setInterval(() => {
  chrome.storage.local.get(['isTrackingPaused', 'lastWellnessCheck', 'moodHistory'], (result) => {
    if (result.isTrackingPaused) return;
    if (!isGoodTimeForNotification()) return;
    
    const now = new Date().getTime();
    const lastCheck = result.lastWellnessCheck || 0;
    
    if (now - lastCheck >= checkInterval) {
      chrome.storage.local.set({ lastWellnessCheck: now });
      
      // Analyze mood patterns
      const recentMoods = result.moodHistory?.slice(-10) || [];
      const negativeCount = recentMoods.filter(entry => 
        ['sad', 'stressed', 'angry'].includes(entry.mood)
      ).length;
      
      // Send personalized wellness message
      let message = 'Time for your wellness check-in 😊';
      let priority = 1;
      
      if (negativeCount >= 5) {
        message = 'We noticed you\'ve been having a tough time. Would you like to try a breathing exercise? 🌿';
        priority = 2;
      } else if (recentMoods.length === 0) {
        message = 'How are you feeling today? Track your mood to continue your wellness journey 🌟';
        priority = 1;
      } else {
        message = 'Great to see you maintaining your wellness routine! 💪';
        priority = 1;
      }
      
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: 'Serenity AI Wellness Check',
        message: message,
        priority: priority
      });
      
      // Send wellness message to active tab
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, { type: 'wellnessCheck' });
        }
      });
    }
  });
}, 60 * 1000); // Check every minute if we need to send a wellness check

// Achievement tracking - update breathing exercises count
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'breathingComplete') {
    chrome.storage.local.get(['breathingExercises'], (result) => {
      const count = (result.breathingExercises || 0) + 1;
      chrome.storage.local.set({ breathingExercises: count });
      
      // Show achievement notification at milestones
      if (count === 1) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: '🏆 First Breathing Exercise!',
          message: 'You completed your first breathing exercise. Keep it up!',
          priority: 1
        });
      } else if (count === 5) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: '🏆 Deep Breather Achievement!',
          message: 'You\'ve completed 5 breathing exercises. You\'re building a great habit!',
          priority: 2
        });
      }
      
      sendResponse({ success: true, count });
    });
    return true;
  }
  
  if (message.type === 'meditationComplete') {
    chrome.storage.local.get(['meditationMinutes'], (result) => {
      const minutes = (result.meditationMinutes || 0) + (message.duration || 0);
      chrome.storage.local.set({ meditationMinutes: minutes });
      
      // Show achievement notification at milestones
      if (minutes >= 30 && result.meditationMinutes < 30) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: '🏆 Meditation Novice!',
          message: 'You\'ve meditated for 30 minutes total. Keep going!',
          priority: 2
        });
      } else if (minutes >= 300 && result.meditationMinutes < 300) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: '🏆 Mindfulness Master!',
          message: 'Amazing! You\'ve meditated for 300 minutes total!',
          priority: 2
        });
      }
      
      sendResponse({ success: true, minutes });
    });
    return true;
  }
});