/**
 * MaintAI Predictive Delay Alert System
 * Continuously evaluates active tickets for SLA breach risks and bottlenecks.
 */

function evaluateDelayRisk(request) {
  if (['Completed', 'Rejected'].includes(request.status)) {
    return {
      delayRisk: false,
      delayRiskReason: '',
      percentSlaElapsed: 100,
      isOverdue: false
    };
  }

  const now = new Date();
  const createdAt = new Date(request.createdAt || now);
  const slaDeadline = request.scheduling?.slaDeadline ? new Date(request.scheduling.slaDeadline) : new Date(createdAt.getTime() + (request.scheduling?.slaHours || 24) * 3600 * 1000);
  const estimatedEndTime = request.scheduling?.estimatedEndTime ? new Date(request.scheduling.estimatedEndTime) : null;

  const totalSlaDurationMs = slaDeadline.getTime() - createdAt.getTime();
  const elapsedMs = now.getTime() - createdAt.getTime();
  const percentElapsed = totalSlaDurationMs > 0 ? Math.round((elapsedMs / totalSlaDurationMs) * 100) : 0;

  const isOverdue = now > slaDeadline;

  let delayRisk = false;
  let reason = '';

  if (isOverdue) {
    delayRisk = true;
    const hoursOverdue = Math.round((now - slaDeadline) / (3600 * 1000));
    reason = `SLA Breached: Overdue by ${hoursOverdue} hour(s)`;
  } else if (percentElapsed >= 75 && request.status !== 'In Progress') {
    delayRisk = true;
    reason = `High Bottleneck Risk: 75%+ of SLA window consumed but ticket is still in '${request.status}' status`;
  } else if (estimatedEndTime && now > estimatedEndTime && request.status !== 'Completed') {
    delayRisk = true;
    reason = `Exceeded technician's estimated completion time`;
  } else if (percentElapsed >= 60 && request.status === 'Submitted') {
    delayRisk = true;
    reason = `Unassigned ticket approaching half of total SLA window`;
  }

  return {
    delayRisk,
    delayRiskReason: reason,
    percentSlaElapsed: Math.min(100, percentElapsed),
    isOverdue,
    hoursRemaining: Math.max(0, Math.round((slaDeadline.getTime() - now.getTime()) / (3600 * 1000)))
  };
}

module.exports = {
  evaluateDelayRisk
};
