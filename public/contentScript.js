// Content script for the extension

// Initialize
let notificationContainer = null;
let currentHostname = window.location.hostname;

// Create container for notifications if it doesn't exist
function createNotificationContainer() {
  if (notificationContainer) return;
  
  notificationContainer = document.createElement('div');
  notificationContainer.id = 'moodflow-notification-container';
  notificationContainer.style.position = 'fixed';
  notificationContainer.style.bottom = '20px';
  notificationContainer.style.right = '20px';
  notificationContainer.style.zIndex = '9999999';
  document.body.appendChild(notificationContainer);
}

// Show a passive notification
function showNotification(message, duration = 5000) {
  createNotificationContainer();
  
  const notification = document.createElement('div');
  notification.className = 'moodflow-notification';
  notification.innerHTML = `
    <div style="
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      padding: 12px 16px;
      margin-top: 8px;
      max-width: 280px;
      position: relative;
      transition: all 0.3s;
      animation: slideIn 0.3s forwards;
    ">
      <div style="
        position: absolute;
        top: 8px;
        right: 8px;
        cursor: pointer;
        color: #6B7280;
        width: 16px;
        height: 16px;
      ">×</div>
      <p style="
        margin: 0;
        padding-right: 16px;
        color: #374151;
        font-size: 14px;
      ">${message}</p>
    </div>
  `;
  
  notificationContainer.appendChild(notification);
  
  // Add styles
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes slideIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(20px); }
    }
    .moodflow-notification.removing {
      animation: slideOut 0.3s forwards;
    }
  `;
  document.head.appendChild(style);
  
  // Handle close button
  const closeButton = notification.querySelector('div > div');
  closeButton.addEventListener('click', () => {
    removeNotification(notification);
  });
  
  // Auto remove after duration
  setTimeout(() => {
    removeNotification(notification);
  }, duration);
  
  return notification;
}

function removeNotification(notification) {
  notification.classList.add('removing');
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 300);
}

// Process text to detect emotion
function detectEmotion(text) {
  // Simple keyword-based detection
  // In a real extension, this would use more sophisticated NLP
  const emotionPatterns = {
    happy: /happy|joy|great|excellent|awesome|😊|🙂|😄/i,
    sad: /sad|upset|unhappy|disappointed|😢|😔|😞/i,
    angry: /angry|furious|mad|annoyed|😠|😡|🤬/i,
    stressed: /stress|anxious|worried|nervous|😩|😫|😰/i,
    calm: /calm|peaceful|relaxed|tranquil|😌|😇/i
  };
  
  for (const [emotion, pattern] of Object.entries(emotionPatterns)) {
    if (pattern.test(text)) {
      return emotion;
    }
  }
  
  return null;
}

// Listen for input in text areas and content editable elements
let typingTimer;
let lastCheckedText = '';

// Check if current site is allowed for emotion detection
function isSiteAllowed(allowedSites, deniedSites) {
  // If site is explicitly denied, block it
  if (deniedSites && deniedSites.includes(currentHostname)) {
    return false;
  }
  
  // If allowedSites is empty or undefined, allow all sites (default behavior)
  if (!allowedSites || allowedSites.length === 0) {
    return true;
  }
  
  // Check if current site is in the allowlist
  return allowedSites.includes(currentHostname);
}

function setupTextListeners() {
  document.addEventListener('input', (e) => {
    chrome.storage.local.get(['isTrackingPaused', 'emotionDetectionEnabled', 'consentGiven', 'allowedSites', 'deniedSites'], (result) => {
      if (result.isTrackingPaused || result.emotionDetectionEnabled === false || result.consentGiven === false) return;
      
      // Check per-site permissions
      if (!isSiteAllowed(result.allowedSites, result.deniedSites)) return;
      
      // Check if we're typing in a text input element
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT' || e.target.isContentEditable) {
        clearTimeout(typingTimer);
        
        typingTimer = setTimeout(() => {
          const text = e.target.value || e.target.innerText || '';
          
          // Only check if we have enough new text
          if (text.length > 20 && text !== lastCheckedText) {
            lastCheckedText = text;
            const detectedEmotion = detectEmotion(text);
            
            if (detectedEmotion) {
              // Store the detected emotion
              chrome.storage.local.get(['moodHistory', 'currentMood'], (data) => {
                const now = new Date().toISOString();
                
                // Only record if it's been at least 30 minutes since the last automatic recording
                const recentAutoEntry = data.moodHistory && data.moodHistory.find(entry => 
                  entry.source === 'auto' && 
                  (new Date(now) - new Date(entry.timestamp)) < 30 * 60 * 1000
                );
                
                if (!recentAutoEntry) {
                  const newEntry = {
                    id: crypto.randomUUID(),
                    mood: detectedEmotion,
                    timestamp: now,
                    source: 'auto'
                  };
                  
                  const updatedHistory = [...(data.moodHistory || []), newEntry];
                  chrome.storage.local.set({
                    moodHistory: updatedHistory,
                    currentMood: detectedEmotion
                  });
                  
                  // Show encouraging message
                  showNotification(getEncouragingMessage(detectedEmotion));
                }
              });
            }
          }
        }, 2000);
      }
    });
  });
}

function getEncouragingMessage(emotion) {
  const messages = {
    happy: [
      "It's great to see you're feeling happy! 😊",
      "Your positive energy is wonderful! Keep it up! 🌟",
      "Happiness looks good on you! 🌈"
    ],
    sad: [
      "I noticed you might be feeling down. Remember, it's okay not to be okay. 💙",
      "Take a moment for yourself today. You deserve care and kindness. 🌿",
      "Sending you a virtual hug. This feeling will pass. 🤗"
    ],
    angry: [
      "It seems like you might be frustrated. Take a deep breath. 🌬️",
      "When in doubt, count to ten and breathe deeply. 🧘",
      "Your emotions are valid. Maybe step away for a moment? 🚶"
    ],
    stressed: [
      "Stress detected! Remember to take breaks and breathe deeply. 🌿",
      "You've got this! One step at a time. 🌱",
      "Consider a 2-minute mindfulness break to reset. 🧘"
    ],
    calm: [
      "Your calm energy is wonderful! 🌊",
      "Tranquility is a superpower. You're doing great! ✨",
      "Peaceful vibes detected! Keep nurturing this feeling. 🌿"
    ]
  };
  
  const options = messages[emotion] || messages.neutral;
  return options[Math.floor(Math.random() * options.length)];
}

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'wellnessCheck') {
    chrome.storage.local.get(['moodHistory', 'isTrackingPaused'], (result) => {
      if (result.isTrackingPaused) return;
      
      // Check the recent mood history
      const recentEntries = result.moodHistory
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);
      
      const negativeCount = recentEntries.filter(entry => 
        ['sad', 'stressed', 'angry'].includes(entry.mood)
      ).length;
      
      if (negativeCount >= 3) {
        // Show a wellness suggestion
        showNotification(
          "Taking a moment for yourself can make a big difference. How about a quick breathing exercise? 🌿",
          10000
        );
      } else {
        // Show a random positive reinforcement
        const messages = [
          "Remember to stay hydrated today! 💧",
          "Taking short breaks can boost your productivity. 🌱",
          "You're doing great! Keep it up! ✨",
          "Don't forget to stretch occasionally. 🧘"
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        showNotification(randomMessage);
      }
    });
    
    sendResponse({ received: true });
    return true;
  }
});

// Initialize content script
function init() {
  createNotificationContainer();
  setupTextListeners();
  
  // Inject custom styles
  const style = document.createElement('style');
  document.head.appendChild(style);
  style.innerHTML = `
    .moodflow-notification button {
      background: #3B82F6;
      color: white;
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      font-size: 12px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .moodflow-notification button:hover {
      background: #2563EB;
    }
  `;
}

// Run the initialization
init();