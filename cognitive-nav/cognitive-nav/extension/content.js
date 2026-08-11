// Main execution script injected into the page

class CognitiveNavigationController {
  constructor() {
    this.analyzer = new window.DOMAnalyzer();
    this.intentParser = new window.IntentParser();
    this.pathfinder = new window.PathFinder();
    
    // Default prefs, will be overwritten by storage
    this.prefs = {
      reduceClutter: true,
      showOnlyRelevant: true,
      highlightTask: true,
      showProgress: true
    };
    
    this.domManager = null;
    this.panel = new window.NavigationPanel();
    this.currentGoal = null;
    this.currentResult = null;
  }

  async init(goal) {
    this.currentGoal = goal;
    
    // Fetch prefs
    return new Promise((resolve) => {
      chrome.storage.sync.get(['prefs'], (res) => {
        if (res.prefs) {
          this.prefs = res.prefs;
        }
        this.domManager = new window.DOMManager(this.prefs);
        this.execute();
        resolve();
      });
    });
  }

  execute() {
    console.log(`[Cognitive Nav] Executing goal: ${this.currentGoal}`);
    
    // 1. Parse Intent
    const intent = this.intentParser.parse(this.currentGoal);
    console.log(`[Cognitive Nav] Intent:`, intent);

    // 2. Analyze Page
    const pageData = this.analyzer.analyze();
    console.log(`[Cognitive Nav] Page Elements:`, pageData.elements.length);

    // 3. Find Path
    this.currentResult = this.pathfinder.findBestPath(pageData, intent);
    console.log(`[Cognitive Nav] Path Result:`, this.currentResult);

    // 4. Simplify Page
    if (this.currentResult.element) {
      this.domManager.applySimplification(this.currentResult.element.element);
    } else {
      // If goal reached or no path, just apply general visual settings without a specific target
      this.domManager.applySimplification(null);
    }

    // 5. Show Panel
    if (this.prefs.showProgress) {
      this.panel.inject();
      this.panel.update(this.currentGoal, this.currentResult, this.prefs);
      
      this.panel.onNextClick = () => this.handleNextClick();
      this.panel.onExitClick = () => this.stop();
    }
  }

  handleNextClick() {
    if (this.currentResult && this.currentResult.status === 'path_found' && this.currentResult.element) {
      const el = this.currentResult.element.element;
      
      // Attempt to click it safely
      console.log(`[Cognitive Nav] Clicking target element...`);
      el.click();
      
      // If it's a link, click() should trigger navigation.
      // If the page doesn't reload, we might need a MutationObserver in a real SPA scenario.
      // For this demo, clicking links reloads the page, which triggers background.js to re-inject.
    }
  }

  stop() {
    console.log(`[Cognitive Nav] Stopping navigation.`);
    if (this.domManager) {
      this.domManager.restore();
    }
    this.panel.remove();
    
    // Inform background
    chrome.runtime.sendMessage({ type: 'STOP_NAVIGATION_FROM_CONTENT' });
  }
}

// Global instance to prevent multiple injections from causing issues
if (!window.cognitiveNavController) {
  window.cognitiveNavController = new CognitiveNavigationController();
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'INIT_NAVIGATION') {
    window.cognitiveNavController.init(request.goal);
  } else if (request.type === 'TEARDOWN_NAVIGATION') {
    window.cognitiveNavController.stop();
  }
});
