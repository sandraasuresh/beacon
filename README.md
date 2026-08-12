# Cognitive Navigation Layer Chrome Extension

## 1. Problem Statement
Complex websites with excessive visual clutter, deep navigation hierarchies, and competing calls-to-action cause cognitive overload for many users. Finding specific information (like an admission application or fee payment form) requires understanding the website's mental model, which can be exhausting or impossible for users with cognitive disabilities.

## 2. Proposed Solution
The **Cognitive Navigation Layer** Chrome Extension acts as a digital guide. Instead of navigating manually, users provide a natural-language goal (e.g., "Find the admission application form"). The extension analyzes the website, finds the shortest path, visually hides irrelevant clutter, and guides the user step-by-step through the interface using a simplified navigation panel.

## 3. Features
- **Natural Language Intent Parsing:** Converts plain English goals into actionable search criteria.
- **Cognitive Simplification:** Visually dims and disables irrelevant content (ads, sidebars, unrelated links) without breaking the underlying DOM.
- **Multi-page Pathfinding:** Detects the best link to click on the current page to get closer to the goal.
- **Guided Navigation Panel:** A fixed UI that tells the user their goal, their current step, and provides a clear "NEXT" button to proceed.
- **Accessibility Options:** Customizable settings for high contrast, large fonts, and clutter reduction.
- **Safe Execution:** Does not automatically submit forms or make irreversible actions.

## 4. Architecture
The extension uses a Manifest V3 architecture with modular ES6 classes:
- `manifest.json`: Configuration and permissions.
- `background.js`: Service worker handling state and injecting scripts across page loads.
- `popup.html/js`: The entry point for the user to type their goal.
- `options.html/js`: Settings page for cognitive preferences.
- `content.js`: Orchestrator injected into the page.
- `lib/analyzer.js`: Parses the DOM into a navigation tree.
- `lib/intent-parser.js`: Maps goals to keywords and intents.
- `lib/pathfinder.js`: Scores elements and determines the next best click.
- `lib/dom-manager.js`: Handles CSS modifications for visual simplification.
- `lib/panel.js`: Renders the guided UI.

## 5. Installation
1. Open Google Chrome.
2. Go to `chrome://extensions/`.
3. Enable **Developer mode** in the top right.
4. Click **Load unpacked** and select the `extension/` directory.

## 6. How the Extension Works
1. **User Input**: User enters a goal in the extension popup.
2. **Analysis**: The content script reads the current page's links, buttons, headings, and ARIA labels.
3. **Matching**: The `PathFinder` scores elements based on the intent keywords.
4. **Simplification**: `DOMManager` applies CSS classes to dim non-target elements.
5. **Guidance**: The `NavigationPanel` appears. When the user clicks "NEXT", the extension clicks the target element.
6. **Continuation**: `background.js` detects the page load and re-injects the scripts to continue the path on the next page until the goal is detected.

## 7. AI Integration
For this MVP prototype, the `IntentParser` and `PathFinder` use a deterministic, rule-based keyword scoring system. This ensures the extension works locally without requiring an API key. However, the architecture strictly isolates these modules so that an LLM API call can be dropped into the `IntentParser.parse()` and `PathFinder.findBestPath()` methods in a production environment for advanced semantic reasoning.

## 8. Privacy Considerations
- All DOM analysis currently happens locally on the device.
- We do not send raw HTML to external servers.
- The extension does not record keystrokes or submit forms.

## 9. Limitations
- Single Page Applications (SPAs) that do not trigger full page reloads or update the URL may require additional `MutationObserver` logic to detect "page" changes reliably.
- The current rule-based pathfinding requires predictable link text. 

## 10. Future Improvements
- **LLM Integration:** Full semantic pathfinding using an AI backend.
- **Voice Commands:** Allow users to speak their goal.
- **Adaptive Profiles:** Auto-adjust settings based on user behavior metrics.

## 11. Demo Instructions
Included in this repository is a `demo-site/` folder representing a complex, multi-page university website.
1. Load the extension in Chrome.
2. Open `demo-site/index.html` in Chrome.
3. Open the Cognitive Navigation extension popup.
4. Type: **"Find the admission application form"** and click **Guide Me**.
5. Observe the page simplify and highlight the "Admissions" link.
6. Click **NEXT** on the panel. The page will navigate to Admissions.
7. Observe it highlight "Undergraduate". Click **NEXT**.
8. Observe it highlight "Application Form". Click **NEXT**.
9. The extension will detect the form and display **"✓ Goal reached"**.
