chrome.runtime.onInstalled.addListener(() => {
  console.log("Cognitive Navigation Layer Installed");
  // Set default settings
  chrome.storage.sync.get(['prefs'], (res) => {
    if (!res.prefs) {
      chrome.storage.sync.set({
        prefs: {
          reduceClutter: true,
          highContrast: false,
          largeFont: false,
          showOnlyRelevant: true,
          readAloud: false,
          highlightTask: true,
          showProgress: true
        }
      });
    }
  });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'START_NAVIGATION') {
    // Inject scripts into the tab
    chrome.scripting.insertCSS({
      target: { tabId: request.tabId },
      files: ['content.css']
    });
    
    // Using type module for ES module support if necessary, or just run scripts
    chrome.scripting.executeScript({
      target: { tabId: request.tabId },
      files: [
        'lib/analyzer.js',
        'lib/intent-parser.js',
        'lib/pathfinder.js',
        'lib/dom-manager.js',
        'lib/panel.js',
        'content.js'
      ]
    }).then(() => {
      // Small delay to ensure scripts are loaded
      setTimeout(() => {
        chrome.tabs.sendMessage(request.tabId, {
          type: 'INIT_NAVIGATION',
          goal: request.goal
        });
      }, 200);
    });
  } else if (request.type === 'STOP_NAVIGATION') {
    chrome.tabs.sendMessage(request.tabId, { type: 'TEARDOWN_NAVIGATION' });
  }
});

// Watch for tab updates to resume navigation automatically on multi-page flows
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    chrome.storage.local.get(['isNavigating', 'currentGoal'], (res) => {
      if (res.isNavigating && res.currentGoal) {
        if (tab.url && (tab.url.startsWith('http') || tab.url.startsWith('file'))) {
          // Re-inject on new page
          chrome.scripting.insertCSS({
            target: { tabId: tabId },
            files: ['content.css']
          }).catch(()=>{});

          chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: [
              'lib/analyzer.js',
              'lib/intent-parser.js',
              'lib/pathfinder.js',
              'lib/dom-manager.js',
              'lib/panel.js',
              'content.js'
            ]
          }).then(() => {
            setTimeout(() => {
              chrome.tabs.sendMessage(tabId, {
                type: 'INIT_NAVIGATION',
                goal: res.currentGoal
              });
            }, 500);
          }).catch(()=>{});
        }
      }
    });
  }
});
