// Minimal onboarding script to persist consent
document.addEventListener('DOMContentLoaded', () => {
  const enableBtn = document.getElementById('enable');
  const notNowBtn = document.getElementById('not-now');

  function closeTab() {
    if (chrome && chrome.tabs) {
      chrome.tabs.getCurrent((tab) => {
        if (tab && tab.id) {
          chrome.tabs.remove(tab.id);
        }
      });
    }
  }

  enableBtn?.addEventListener('click', () => {
    chrome.storage.local.set({ emotionDetectionEnabled: true, consentGiven: true }, () => {
      closeTab();
    });
  });

  notNowBtn?.addEventListener('click', () => {
    chrome.storage.local.set({ emotionDetectionEnabled: false, consentGiven: false }, () => {
      closeTab();
    });
  });
});

