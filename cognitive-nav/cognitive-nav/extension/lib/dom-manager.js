/**
 * Manages the DOM to simplify the interface based on user preferences.
 */
class DOMManager {
  constructor(prefs) {
    this.prefs = prefs;
    this.originalStyles = new Map();
  }

  applySimplification(targetElement) {
    if (this.prefs.reduceClutter || this.prefs.showOnlyRelevant) {
      this.hideIrrelevantContent(targetElement);
    }
    
    if (this.prefs.largeFont) {
      document.body.classList.add('cn-large-font');
    }
    
    if (this.prefs.highContrast) {
      document.body.classList.add('cn-high-contrast');
    }

    if (this.prefs.highlightTask && targetElement) {
      this.highlightElement(targetElement);
    }
  }

  hideIrrelevantContent(targetElement) {
    // Instead of deleting DOM, we add a class to body that dims/hides things,
    // and explicitly keep the target element's ancestry visible.
    document.body.classList.add('cn-simplify-mode');
    
    if (!targetElement) return;

    // Mark the target and its ancestors so they stay fully visible
    let current = targetElement;
    while (current && current !== document.body) {
      current.classList.add('cn-keep-visible');
      // Also keep siblings of the main content area somewhat visible if needed, 
      // but for strict cognitive load reduction, we want a spotlight effect.
      current = current.parentElement;
    }
    
    // Also keep main headings visible for context
    document.querySelectorAll('h1').forEach(h => h.classList.add('cn-keep-visible'));
  }

  highlightElement(el) {
    el.classList.add('cn-target-highlight');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  restore() {
    document.body.classList.remove('cn-simplify-mode', 'cn-large-font', 'cn-high-contrast');
    
    document.querySelectorAll('.cn-keep-visible').forEach(el => {
      el.classList.remove('cn-keep-visible');
    });
    
    document.querySelectorAll('.cn-target-highlight').forEach(el => {
      el.classList.remove('cn-target-highlight');
    });
  }
}

window.DOMManager = DOMManager;
