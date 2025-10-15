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
  });
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'showNotification') {
    chrome.notifications.create('', {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'MoodFlow',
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

// Set up periodic check for wellness
const checkInterval = 4 * 60 * 60 * 1000; // 4 hours
setInterval(() => {
  chrome.storage.local.get(['isTrackingPaused', 'lastWellnessCheck'], (result) => {
    if (result.isTrackingPaused) return;
    
    const now = new Date().getTime();
    const lastCheck = result.lastWellnessCheck || 0;
    
    if (now - lastCheck >= checkInterval) {
      chrome.storage.local.set({ lastWellnessCheck: now });
      
      // Send wellness message to active tab
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, { type: 'wellnessCheck' });
        }
      });
    }
  });
}, 60 * 1000); // Check every minute if we need to send a wellness check