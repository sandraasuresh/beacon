/**
 * Analyzes the DOM to extract relevant navigation elements.
 */
class DOMAnalyzer {
  constructor() {
    // Elements that typically indicate navigation or important content
    this.targetSelectors = 'a[href], button, form, input, select, h1, h2, h3, [role="link"], [role="button"]';
  }

  analyze() {
    const rawElements = Array.from(document.querySelectorAll(this.targetSelectors));
    const elements = [];

    rawElements.forEach((el, index) => {
      // Skip hidden elements
      if (!this.isVisible(el)) return;

      const tag = el.tagName.toLowerCase();
      const id = `cn-el-${index}`;
      el.dataset.cnId = id; // Tag for later reference

      let text = el.innerText || el.textContent || '';
      text = text.trim();
      
      const href = el.getAttribute('href') || '';
      const ariaLabel = el.getAttribute('aria-label') || '';
      const altText = el.getAttribute('alt') || '';
      const title = el.getAttribute('title') || '';
      
      // Combine all meaningful text
      const fullText = [text, ariaLabel, altText, title].filter(Boolean).join(' ');

      // Only care about elements with some semantic meaning
      if (fullText.length > 0 || (tag === 'input' || tag === 'form')) {
        elements.push({
          id,
          element: el,
          tag,
          type: el.type || '',
          text: fullText,
          href,
          isNavigation: tag === 'a' || tag === 'button' || el.hasAttribute('role'),
          isForm: tag === 'form' || tag === 'input' || tag === 'select',
          isHeading: tag.match(/^h[1-6]$/) !== null
        });
      }
    });

    return {
      pageTitle: document.title,
      url: window.location.href,
      elements
    };
  }

  isVisible(el) {
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0' &&
      style.display !== 'none'
    );
  }
}

window.DOMAnalyzer = DOMAnalyzer;
