/**
 * Parses natural language input into a structured intent.
 * (Currently deterministic/rule-based MVP).
 */
class IntentParser {
  parse(rawInput) {
    const input = rawInput.toLowerCase();
    
    // Fallback/Default intent
    let intent = {
      action: 'explore',
      goal: 'unknown',
      keywords: input.split(' ').filter(w => w.length > 3)
    };

    if (input.includes('admission') || input.includes('apply') || input.includes('application')) {
      intent = {
        action: 'navigate',
        goal: 'find_application_form',
        keywords: ['admission', 'apply', 'application', 'undergraduate', 'form']
      };
    } else if (input.includes('contact') || input.includes('phone') || input.includes('email')) {
      intent = {
        action: 'navigate',
        goal: 'find_contact_info',
        keywords: ['contact', 'phone', 'email', 'address', 'reach']
      };
    } else if (input.includes('fee') || input.includes('pay')) {
      intent = {
        action: 'navigate',
        goal: 'find_fee_payment',
        keywords: ['fee', 'pay', 'payment', 'tuition']
      };
    }

    return intent;
  }
}

window.IntentParser = IntentParser;
