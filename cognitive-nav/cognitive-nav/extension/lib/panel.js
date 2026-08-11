/**
 * Manages the fixed navigation panel.
 */
class NavigationPanel {
  constructor() {
    this.container = null;
    this.onNextClick = null;
    this.onExitClick = null;
  }

  inject() {
    if (document.getElementById('cn-nav-panel')) return;

    this.container = document.createElement('div');
    this.container.id = 'cn-nav-panel';
    this.container.innerHTML = `
      <div class="cn-panel-header">COGNITIVE NAVIGATION</div>
      <div class="cn-panel-body">
        <div class="cn-panel-goal-label">Goal:</div>
        <div id="cn-panel-goal" class="cn-panel-goal"></div>
        
        <div id="cn-panel-status-area">
          <div class="cn-panel-next-label">Recommended next step:</div>
          <div id="cn-panel-next-step" class="cn-panel-next-step"></div>
        </div>
      </div>
      <div class="cn-panel-footer">
        <button id="cn-btn-exit" class="cn-btn cn-btn-secondary">EXIT</button>
        <button id="cn-btn-next" class="cn-btn cn-btn-primary">NEXT</button>
      </div>
    `;
    
    document.body.appendChild(this.container);

    document.getElementById('cn-btn-next').addEventListener('click', () => {
      if (this.onNextClick) this.onNextClick();
    });

    document.getElementById('cn-btn-exit').addEventListener('click', () => {
      if (this.onExitClick) this.onExitClick();
    });
  }

  update(goalStr, result, prefs = {}) {
    if (!this.container) this.inject();

    document.getElementById('cn-panel-goal').textContent = goalStr;
    const statusArea = document.getElementById('cn-panel-status-area');
    const nextBtn = document.getElementById('cn-btn-next');
    
    let speechText = "";

    if (result.status === 'goal_reached') {
      statusArea.innerHTML = `
        <div class="cn-success-msg">✓ Goal reached</div>
      `;
      nextBtn.style.display = 'none';
      speechText = "Goal reached.";
    } else if (result.status === 'path_found') {
      statusArea.innerHTML = `
        <div class="cn-panel-next-label">Recommended next step:</div>
        <div id="cn-panel-next-step" class="cn-panel-next-step">${result.element.text}</div>
      `;
      nextBtn.style.display = 'block';
      speechText = `Recommended next step: ${result.element.text}`;
    } else {
      statusArea.innerHTML = `
        <div class="cn-error-msg">No relevant path found on this page.</div>
      `;
      nextBtn.style.display = 'none';
      speechText = "No relevant path found on this page.";
    }

    if (prefs.readAloud && speechText) {
      window.speechSynthesis.cancel(); // Stop current speaking
      const utterance = new SpeechSynthesisUtterance(speechText);
      window.speechSynthesis.speak(utterance);
    }
  }

  remove() {
    if (this.container) {
      this.container.remove();
      this.container = null;
    }
  }
}

window.NavigationPanel = NavigationPanel;
