/**
 * Ranks DOM elements based on their relevance to the structured intent.
 */
class PathFinder {
  findBestPath(pageData, intent) {
    const candidates = pageData.elements;
    let bestMatch = null;
    let highestScore = 0;

    // Check if we have reached the goal on this page
    const isGoalReached = this.checkGoalCompletion(pageData, intent);

    if (isGoalReached) {
      return { status: 'goal_reached', element: null };
    }

    // Score elements
    for (const candidate of candidates) {
      // We only want to guide the user to click navigation links/buttons right now
      if (!candidate.isNavigation) continue;

      let score = this.scoreElement(candidate, intent.keywords);
      
      if (score > highestScore) {
        highestScore = score;
        bestMatch = candidate;
      }
    }

    // If we found a reasonable match
    if (bestMatch && highestScore > 0.2) {
      return { status: 'path_found', element: bestMatch, score: highestScore };
    }

    return { status: 'no_path', element: null };
  }

  scoreElement(candidate, keywords) {
    let score = 0;
    const text = candidate.text.toLowerCase();
    const href = candidate.href.toLowerCase();

    for (const keyword of keywords) {
      // Match text exactly
      if (new RegExp(`\\b${keyword}\\b`).test(text)) {
        score += 1.0;
      } 
      // Partial text match
      else if (text.includes(keyword)) {
        score += 0.5;
      }

      // URL match indicates it might lead to the right place
      if (href.includes(keyword)) {
        score += 0.8;
      }
    }

    return score;
  }

  checkGoalCompletion(pageData, intent) {
    const pageText = pageData.pageTitle.toLowerCase() + ' ' + 
                     pageData.elements.filter(e => e.isHeading || e.isForm).map(e => e.text.toLowerCase()).join(' ');

    if (intent.goal === 'find_application_form') {
      // Check if there is an actual form and heading indicating application
      const hasForm = pageData.elements.some(e => e.isForm);
      if (hasForm && (pageText.includes('application form') || pageText.includes('apply'))) {
        return true;
      }
    } else if (intent.goal === 'find_contact_info') {
      if (pageText.includes('contact us') || (pageText.includes('phone') && pageText.includes('email'))) {
        return true;
      }
    }

    return false;
  }
}

window.PathFinder = PathFinder;
