document.addEventListener('DOMContentLoaded', () => {
  const taskInput = document.getElementById('task-input');
  const startBtn = document.getElementById('start-btn');
  const stopBtn = document.getElementById('stop-btn');
  const settingsBtn = document.getElementById('settings-btn');
  const micBtn = document.getElementById('mic-btn');
  
  const initialView = document.getElementById('initial-view');
  const activeView = document.getElementById('active-view');
  const currentTaskDisplay = document.getElementById('current-task-display');

  // Load current state
  chrome.storage.local.get(['isNavigating', 'currentGoal'], (res) => {
    if (res.isNavigating && res.currentGoal) {
      showActiveView(res.currentGoal);
    }
  });

  startBtn.addEventListener('click', () => {
    const goal = taskInput.value.trim();
    if (!goal) return;

    chrome.storage.local.set({ isNavigating: true, currentGoal: goal }, () => {
      showActiveView(goal);
      
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.runtime.sendMessage({
            type: 'START_NAVIGATION',
            goal: goal,
            tabId: tabs[0].id
          });
        }
      });
    });
  });

  stopBtn.addEventListener('click', () => {
    chrome.storage.local.set({ isNavigating: false, currentGoal: null }, () => {
      showInitialView();
      
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.runtime.sendMessage({
            type: 'STOP_NAVIGATION',
            tabId: tabs[0].id
          });
        }
      });
    });
  });

  settingsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Speech Recognition
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    let isRecording = false;

    micBtn.addEventListener('click', () => {
      if (isRecording) {
        recognition.stop();
        return;
      }
      
      try {
        recognition.start();
      } catch (e) {
        console.error("Speech recognition error:", e);
      }
    });

    recognition.onstart = () => {
      isRecording = true;
      micBtn.classList.add('recording');
      taskInput.placeholder = "Listening...";
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      taskInput.value = transcript;
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      isRecording = false;
      micBtn.classList.remove('recording');
      taskInput.placeholder = "e.g. Find the admission application form...";
    };

    recognition.onend = () => {
      isRecording = false;
      micBtn.classList.remove('recording');
      taskInput.placeholder = "e.g. Find the admission application form...";
    };
  } else {
    micBtn.style.display = 'none'; // Hide if not supported
  }

  function showActiveView(goal) {
    initialView.classList.add('hidden');
    activeView.classList.remove('hidden');
    currentTaskDisplay.textContent = `"${goal}"`;
  }

  function showInitialView() {
    activeView.classList.add('hidden');
    initialView.classList.remove('hidden');
    taskInput.value = '';
  }
});
