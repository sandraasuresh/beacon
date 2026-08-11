document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);

function saveOptions() {
  const prefs = {
    reduceClutter: document.getElementById('reduceClutter').checked,
    highContrast: document.getElementById('highContrast').checked,
    largeFont: document.getElementById('largeFont').checked,
    showOnlyRelevant: document.getElementById('showOnlyRelevant').checked,
    readAloud: document.getElementById('readAloud').checked,
    highlightTask: document.getElementById('highlightTask').checked,
    showProgress: document.getElementById('showProgress').checked
  };

  chrome.storage.sync.set({ prefs }, () => {
    const status = document.getElementById('status');
    status.textContent = 'Options saved.';
    setTimeout(() => {
      status.textContent = '';
    }, 2000);
  });
}

function restoreOptions() {
  chrome.storage.sync.get({
    prefs: {
      reduceClutter: true,
      highContrast: false,
      largeFont: false,
      showOnlyRelevant: true,
      readAloud: false,
      highlightTask: true,
      showProgress: true
    }
  }, (items) => {
    document.getElementById('reduceClutter').checked = items.prefs.reduceClutter;
    document.getElementById('highContrast').checked = items.prefs.highContrast;
    document.getElementById('largeFont').checked = items.prefs.largeFont;
    document.getElementById('showOnlyRelevant').checked = items.prefs.showOnlyRelevant;
    document.getElementById('readAloud').checked = items.prefs.readAloud;
    document.getElementById('highlightTask').checked = items.prefs.highlightTask;
    document.getElementById('showProgress').checked = items.prefs.showProgress;
  });
}
