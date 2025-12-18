// Content script for the extension

// Initialize
let notificationContainer = null;
let currentHostname = window.location.hostname;

// Create container for notifications if it doesn't exist
function createNotificationContainer() {
  if (notificationContainer) return;
  
  notificationContainer = document.createElement('div');
  notificationContainer.id = 'serenity-ai-notification-container';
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
  notification.className = 'serenity-ai-notification';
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
    .serenity-ai-notification.removing {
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

// Detect critical distress keywords
function detectDistress(text) {
  const distressPatterns = {
    critical: /suicide|kill myself|want to die|end it all|no reason to live|better off dead|self harm|hurt myself/i,
    severe: /hopeless|can't go on|worthless|no point|give up|end my life/i,
    moderate: /depressed|really sad|extremely lonely|very anxious|overwhelming|can't cope/i
  };
  
  for (const [level, pattern] of Object.entries(distressPatterns)) {
    if (pattern.test(text)) {
      return level;
    }
  }
  
  return null;
}

// Show emergency support banner
function showEmergencyBanner(level) {
  // Don't show multiple banners
  if (document.getElementById('serenity-emergency-banner')) return;
  
  const banner = document.createElement('div');
  banner.id = 'serenity-emergency-banner';
  banner.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 10000000;
    max-width: 500px;
    width: 90%;
    background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%);
    color: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    animation: slideDown 0.4s ease-out;
  `;
  
  banner.innerHTML = `
    <style>
      @keyframes slideDown {
        from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
    </style>
    <div style="display: flex; align-items: start; gap: 12px;">
      <div style="font-size: 24px;">🆘</div>
      <div style="flex: 1;">
        <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600;">
          We're Here for You
        </h3>
        <p style="margin: 0 0 12px 0; font-size: 14px; line-height: 1.5; opacity: 0.95;">
          If you're having thoughts of self-harm or suicide, please reach out for help. You're not alone.
        </p>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <a href="tel:988" style="display: inline-flex; align-items: center; gap: 6px; background: white; color: #DC2626; padding: 8px 16px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600;">
            📞 Call 988
          </a>
          <a href="https://988lifeline.org/chat/" target="_blank" style="display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.2); color: white; padding: 8px 16px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 500;">
            💬 Chat Now
          </a>
          <button id="serenity-emergency-close" style="background: none; border: none; color: white; opacity: 0.8; cursor: pointer; padding: 8px; font-size: 14px;">
            Dismiss
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(banner);
  
  // Close button
  document.getElementById('serenity-emergency-close')?.addEventListener('click', () => {
    banner.style.animation = 'slideDown 0.3s ease-in reverse';
    setTimeout(() => banner.remove(), 300);
  });
  
  // Auto-dismiss after 30 seconds (but keep available in extension)
  setTimeout(() => {
    if (banner.parentNode) {
      banner.style.animation = 'slideDown 0.3s ease-in reverse';
      setTimeout(() => banner.remove(), 300);
    }
  }, 30000);
  
  // Log distress detection for potential intervention
  chrome.storage.local.get(['distressDetections'], (data) => {
    const detections = data.distressDetections || [];
    detections.push({
      level,
      timestamp: new Date().toISOString(),
      handled: true
    });
    // Keep only last 10 detections
    chrome.storage.local.set({ 
      distressDetections: detections.slice(-10),
      lastDistressAlert: new Date().toISOString()
    });
  });
}

// Map detected emotion to app Mood scale
function mapEmotionToMood(emotion) {
  switch (emotion) {
    case 'happy':
    case 'calm':
      return 'good'; // could escalate to 'great' with higher confidence later
    case 'stressed':
    case 'angry':
    case 'sad':
      return 'bad'; // could escalate to 'awful' with stronger cues
    default:
      return 'neutral';
  }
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
          
          // Only check if we have enough new text (lower threshold for search queries)
          if (text.length >= 8 && text !== lastCheckedText) {
            lastCheckedText = text;
            
            // PRIORITY: Check for distress keywords first
            const distressLevel = detectDistress(text);
            if (distressLevel) {
              showEmergencyBanner(distressLevel);
              // Continue to detect emotion but prioritize safety
            }
            
            const detectedEmotion = detectEmotion(text);
            
            if (detectedEmotion) {
              chrome.storage.local.get(['moodHistory', 'currentMood'], (data) => {
                const lastMood = data.currentMood;
                if (lastMood === detectedEmotion) return;
                const now = Date.now();
                const entry = {
                  id: crypto.randomUUID(),
                  mood: detectedEmotion,
                  timestamp: new Date(now).toISOString(),
                  source: 'auto'
                };
                const updatedHistory = [...(data.moodHistory || []), entry];
                chrome.storage.local.set({
                  moodHistory: updatedHistory,
                  currentMood: detectedEmotion
                }, () => {
                  try { console.log('[Serenity AI] currentMood set to', detectedEmotion); } catch {}
                });
                
                // Show encouraging message (unless distress was detected)
                if (!distressLevel) {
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

// Add the missing function before init()
function setupSearchObservers() {
  // Observer for search inputs
  const searchInputs = document.querySelectorAll('input[type="search"], input[role="search"], input[aria-label*="search" i]');
  
  searchInputs.forEach(input => {
    input.addEventListener('input', debounce((event) => {
      if (enabled && event.target.value.length > 10) {
        const emotion = detectEmotion(event.target.value);
        if (emotion) {
          console.log('[Content Script] Search emotion detected:', emotion);
        }
      }
    }, 2000));
  });
}

// Initialize the content script
function init() {
  console.log('[Content Script] Initializing...');
  
  // Set up text input listeners
  document.addEventListener('input', (event) => {
    if (!enabled) return;
    
    const target = event.target;
    if (target.tagName === 'TEXTAREA' || 
        (target.tagName === 'INPUT' && target.type === 'text') ||
        target.contentEditable === 'true') {
      
      const text = target.value || target.textContent || '';
      if (text.length < 10) return;
      
      debounce(() => {
        const emotion = detectEmotion(text);
        if (emotion) {
          console.log('[Content Script] Emotion detected:', emotion);
          chrome.runtime.sendMessage({
            type: 'EMOTION_DETECTED',
            emotion: emotion,
            text: text.substring(0, 100)
          });
        }
      }, 2000)();
    }
  });
  
  // Set up search observers
  setupSearchObservers();
  
  console.log('[Content Script] Initialized successfully');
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
  if (message.type === 'TOGGLE_TRACKING') {
    enabled = message.enabled;
    console.log('[Content Script] Emotion detection', enabled ? 'enabled' : 'disabled');
    sendResponse({ success: true });
  }
  return true;
});

// Add error handling for extension context invalidation
if (typeof chrome !== 'undefined' && chrome.runtime) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    try {
      if (message.type === 'TOGGLE_TRACKING') {
        enabled = message.enabled;
        console.log('[Content Script] Emotion detection', enabled ? 'enabled' : 'disabled');
        sendResponse({ success: true });
      }
    } catch (error) {
      if (error.message.includes('Extension context invalidated')) {
        console.log('[Content Script] Extension reloaded, please refresh page');
      }
    }
    return true;
  });
}

// Initialize content script
function init() {
  createNotificationContainer();
  setupTextListeners();
  setupSearchObservers();
  
  // Inject custom styles
  const style = document.createElement('style');
  document.head.appendChild(style);
  style.innerHTML = `
    .serenity-ai-notification button {
      background: #3B82F6;
      color: white;
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      font-size: 12px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .serenity-ai-notification button:hover {
      background: #2563EB;
    }
  `;
}

// Run the initialization
init();