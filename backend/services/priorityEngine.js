/**
 * MaintAI Smart Priority Engine
 * Computes deterministic multi-factor priority scores (0-100),
 * classifies into Critical, High, Medium, Low,
 * and generates human-readable explanations.
 */

const SEVERITY_WEIGHT = 0.25;
const SAFETY_WEIGHT = 0.25;
const AFFECTED_USERS_WEIGHT = 0.20;
const OPERATIONAL_WEIGHT = 0.15;
const URGENCY_WEIGHT = 0.15;

const EMERGENCY_KEYWORDS = [
  'fire', 'smoke', 'spark', 'sparking', 'explosion', 'gas leak', 'chemical spill',
  'flood', 'flooding', 'blackout', 'power outage', 'shock', 'electrocution',
  'structural failure', 'server down', 'datacenter overheating', 'data center overheating'
];

function calculatePriority(input) {
  const {
    title = '',
    description = '',
    problemSeverity = 'medium',
    safetyImpact = 'none',
    affectedUsers = 'single',
    operationalImpact = 'minor',
    urgency = 'moderate'
  } = input;

  const combinedText = `${title} ${description}`.toLowerCase();

  // 1. Severity Score (0 - 100)
  let severityScore = 50;
  switch (problemSeverity.toLowerCase()) {
    case 'critical': severityScore = 100; break;
    case 'high': severityScore = 75; break;
    case 'medium': severityScore = 50; break;
    case 'low': severityScore = 25; break;
  }

  // 2. Safety Impact Score (0 - 100)
  let safetyImpactScore = 10;
  switch (safetyImpact.toLowerCase()) {
    case 'hazard': safetyImpactScore = 100; break;
    case 'high': safetyImpactScore = 80; break;
    case 'moderate': safetyImpactScore = 50; break;
    case 'none': safetyImpactScore = 10; break;
  }

  // Check emergency keywords boost
  const detectedEmergencies = EMERGENCY_KEYWORDS.filter(k => combinedText.includes(k));
  if (detectedEmergencies.length > 0) {
    safetyImpactScore = Math.max(safetyImpactScore, 95);
    severityScore = Math.max(severityScore, 90);
  }

  // 3. Affected Users Score (0 - 100)
  let affectedUsersScore = 25;
  switch (affectedUsers.toLowerCase()) {
    case 'organization': affectedUsersScore = 100; break;
    case 'department': affectedUsersScore = 75; break;
    case 'multiple': affectedUsersScore = 50; break;
    case 'single': affectedUsersScore = 20; break;
  }

  // 4. Operational Impact Score (0 - 100)
  let operationalImpactScore = 30;
  switch (operationalImpact.toLowerCase()) {
    case 'shutdown': operationalImpactScore = 100; break;
    case 'severely_degraded': operationalImpactScore = 75; break;
    case 'minor': operationalImpactScore = 40; break;
    case 'none': operationalImpactScore = 15; break;
  }

  // 5. Urgency Score (0 - 100)
  let urgencyScore = 40;
  switch (urgency.toLowerCase()) {
    case 'immediate': urgencyScore = 100; break;
    case 'high': urgencyScore = 75; break;
    case 'moderate': urgencyScore = 50; break;
    case 'low': urgencyScore = 20; break;
  }

  // Calculate weighted total score
  const rawScore = (
    (severityScore * SEVERITY_WEIGHT) +
    (safetyImpactScore * SAFETY_WEIGHT) +
    (affectedUsersScore * AFFECTED_USERS_WEIGHT) +
    (operationalImpactScore * OPERATIONAL_WEIGHT) +
    (urgencyScore * URGENCY_WEIGHT)
  );

  const priorityScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  // Classify into brackets
  let priority = 'Medium';
  let slaHours = 24; // SLA standard hours

  if (priorityScore >= 80) {
    priority = 'Critical';
    slaHours = 4;
  } else if (priorityScore >= 60) {
    priority = 'High';
    slaHours = 12;
  } else if (priorityScore >= 40) {
    priority = 'Medium';
    slaHours = 36;
  } else {
    priority = 'Low';
    slaHours = 72;
  }

  // Generate justification explanation
  const reasons = [];
  if (detectedEmergencies.length > 0) {
    reasons.push(`Emergency trigger detected keywords: "${detectedEmergencies.join(', ')}"`);
  }
  if (safetyImpactScore >= 80) {
    reasons.push(`High or hazardous safety risk identified (${safetyImpactScore}/100)`);
  }
  if (affectedUsersScore >= 75) {
    reasons.push(`Widespread user blast radius affecting ${affectedUsers}`);
  }
  if (operationalImpactScore >= 75) {
    reasons.push(`Significant operational disruption (${operationalImpact})`);
  }
  if (severityScore >= 75) {
    reasons.push(`Assessed high technical problem severity`);
  }

  if (reasons.length === 0) {
    reasons.push(`Routine maintenance issue affecting single or isolated equipment`);
  }

  const explanation = `Score ${priorityScore}/100 (${priority} Priority): ${reasons.join('; ')}. Standard SLA is ${slaHours} hours.`;

  return {
    priority,
    priorityScore,
    slaHours,
    isEmergency: detectedEmergencies.length > 0 || priority === 'Critical',
    breakdown: {
      severityScore,
      safetyImpactScore,
      affectedUsersScore,
      operationalImpactScore,
      urgencyScore,
      explanation
    }
  };
}

module.exports = {
  calculatePriority,
  EMERGENCY_KEYWORDS
};
