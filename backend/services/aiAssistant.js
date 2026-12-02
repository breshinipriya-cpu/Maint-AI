/**
 * MaintAI AI Maintenance Assistant (Local Rule-Based NLP)
 * Analyzes raw user problem descriptions to automatically suggest:
 * 1. Recommended category
 * 2. Likely priority level
 * 3. Self-service / safety troubleshooting guidance
 * 4. Equipment type extraction
 */

const CATEGORY_RULES = [
  {
    category: 'Electrical',
    keywords: ['power', 'outlet', 'spark', 'flicker', 'breaker', 'fuse', 'voltage', 'wire', 'wiring', 'light', 'lamp', 'socket', 'shock', 'switch', 'generator'],
    troubleshooting: [
      'Do not touch any exposed wires or visibly charred outlets.',
      'If sparking or burning smell is detected, turn off the localized circuit breaker if trained and safe to do so.',
      'Unplug any high-draw electrical equipment connected to the suspect circuit.',
      'Keep the surrounding area dry and clear of personnel.'
    ]
  },
  {
    category: 'HVAC',
    keywords: ['ac', 'air conditioning', 'cooling', 'heat', 'heating', 'thermostat', 'temperature', 'vent', 'chiller', 'fan', 'airflow', 'hot', 'cold', 'freezing', 'humidity'],
    troubleshooting: [
      'Check if the thermostat screen is illuminated and set to the desired mode (Cool/Heat).',
      'Verify that airflow supply and return registers are not physically blocked by furniture or boxes.',
      'Check if any unusual rattling or grinding noises are emanating from the air handling unit.',
      'Ensure server room doors and exterior windows are fully closed.'
    ]
  },
  {
    category: 'Plumbing',
    keywords: ['leak', 'leaking', 'water', 'pipe', 'sink', 'toilet', 'flush', 'drain', 'clog', 'clogged', 'faucet', 'sewage', 'overflow', 'pressure', 'sprinkler'],
    troubleshooting: [
      'Locate and shut off the local isolation water valve if water is overflowing.',
      'Place buckets or absorbent barriers around leaking pipes to protect flooring and electronics.',
      'Do not flush toilets that appear clogged or backed up.',
      'Avoid running taps or disposals in adjacent rooms.'
    ]
  },
  {
    category: 'Hardware',
    keywords: ['server', 'computer', 'laptop', 'printer', 'monitor', 'router', 'switch', 'cisco', 'ups', 'battery', 'cable', 'hard drive', 'screen', 'keyboard', 'mouse', 'dock'],
    troubleshooting: [
      'Check power cables and verify LED status lights on the device.',
      'Attempt a controlled device reboot (power cycle: hold power for 10s, wait 30s, power on).',
      'Ensure network Ethernet cable is firmly seated and link lights are blinking.',
      'Check device heat vents for dust blockage.'
    ]
  },
  {
    category: 'Software',
    keywords: ['software', 'app', 'crash', 'error', 'database', 'login', 'password', 'slow', 'bug', 'website', 'portal', 'api', 'vpn', 'license', 'access denied'],
    troubleshooting: [
      'Try refreshing or clearing browser cache and cookies.',
      'Verify that your VPN connection is active if accessing intranet services.',
      'Take a screenshot of the exact error message or stack trace code.',
      'Check if colleagues in your department are experiencing the same error.'
    ]
  },
  {
    category: 'Safety & Security',
    keywords: ['fire', 'alarm', 'smoke', 'camera', 'cctv', 'badge', 'door', 'lock', 'access', 'scanner', 'emergency', 'extinguisher', 'sensor', 'exit'],
    troubleshooting: [
      'If immediate threat to life or health exists, initiate standard building evacuation protocol.',
      'Do not tamper with emergency exit latch mechanisms or fire suppression heads.',
      'Report any bypassed or unlocked exterior perimeter doors immediately.',
      'Notify on-site building security personnel.'
    ]
  },
  {
    category: 'Facilities',
    keywords: ['ceiling', 'tile', 'door', 'window', 'desk', 'chair', 'carpet', 'paint', 'wall', 'glass', 'crack', 'stair', 'elevator', 'blinds'],
    troubleshooting: [
      'Place warning cones or signage around loose tiles or slippery floor sections.',
      'Do not force jammed doors or windows if hinges are damaged.',
      'Take clear photographs of the damage from multiple angles for facilities review.'
    ]
  }
];

function analyzeDescription(description = '', title = '') {
  const combined = `${title} ${description}`.toLowerCase();
  
  let bestCategory = 'Facilities';
  let maxMatches = 0;
  let recommendedSteps = [];

  for (const rule of CATEGORY_RULES) {
    let matchCount = 0;
    for (const kw of rule.keywords) {
      if (combined.includes(kw)) {
        matchCount++;
      }
    }
    if (matchCount > maxMatches) {
      maxMatches = matchCount;
      bestCategory = rule.category;
      recommendedSteps = rule.troubleshooting;
    }
  }

  // Predict priority estimation
  let predictedSeverity = 'medium';
  let predictedUrgency = 'moderate';
  let predictedSafety = 'none';

  if (combined.includes('fire') || combined.includes('smoke') || combined.includes('gas') || combined.includes('shock') || combined.includes('explosion')) {
    predictedSeverity = 'critical';
    predictedSafety = 'hazard';
    predictedUrgency = 'immediate';
  } else if (combined.includes('flood') || combined.includes('leak') || combined.includes('server down') || combined.includes('outage')) {
    predictedSeverity = 'high';
    predictedSafety = 'high';
    predictedUrgency = 'high';
  } else if (combined.includes('slow') || combined.includes('paint') || combined.includes('cosmetic') || combined.includes('minor')) {
    predictedSeverity = 'low';
    predictedUrgency = 'low';
  }

  return {
    recommendedCategory: bestCategory,
    confidence: maxMatches > 0 ? Math.min(95, 40 + maxMatches * 15) : 30,
    predictedFactors: {
      problemSeverity: predictedSeverity,
      safetyImpact: predictedSafety,
      urgency: predictedUrgency
    },
    troubleshootingSteps: recommendedSteps.length > 0 ? recommendedSteps : [
      'Take photos of the issue for documentation.',
      'Clear the immediate work area to allow technician access.',
      'Submit detailed symptom descriptions and error messages.'
    ]
  };
}

module.exports = {
  analyzeDescription
};
