/**
 * MaintAI Smart Duplicate Detection Service
 * Analyzes active/open maintenance tickets to detect duplicates based on:
 * - Equipment Match
 * - Location Hierarchy (Building/Floor/Room)
 * - Category Match
 * - Lexical similarity (Jaccard similarity on normalized token sets)
 */

function tokenize(text = '') {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 2)
  );
}

function calculateJaccardSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersectionCount = 0;
  for (const token of setA) {
    if (setB.has(token)) intersectionCount++;
  }
  const unionCount = setA.size + setB.size - intersectionCount;
  return intersectionCount / unionCount;
}

function checkDuplicate(newRequest, existingRequests = []) {
  if (!existingRequests || existingRequests.length === 0) {
    return {
      isSuspectedDuplicate: false,
      duplicateOfTicketNumber: '',
      similarityScore: 0,
      matchDetails: 'No active tickets to compare.'
    };
  }

  const newTokens = tokenize(`${newRequest.title} ${newRequest.description}`);
  const newCat = (newRequest.category || '').toLowerCase();
  const newEquip = newRequest.equipmentId ? String(newRequest.equipmentId) : null;
  const newLoc = `${newRequest.building || ''} ${newRequest.floor || ''} ${newRequest.room || ''} ${newRequest.location || ''}`.toLowerCase().trim();

  let highestScore = 0;
  let topCandidate = null;
  let matchReason = '';

  for (const ticket of existingRequests) {
    // Only compare against active/open tickets
    if (['Completed', 'Rejected'].includes(ticket.status)) continue;
    // Don't compare ticket with itself if updating
    if (newRequest._id && String(ticket._id) === String(newRequest._id)) continue;

    let totalScore = 0;
    const reasons = [];

    // 1. Equipment check (35 pts if same asset)
    const ticketEquip = ticket.equipmentId ? String(ticket.equipmentId) : null;
    if (newEquip && ticketEquip && newEquip === ticketEquip) {
      totalScore += 40;
      reasons.push('Identical equipment asset tag');
    }

    // 2. Location check (25 pts)
    const ticketLoc = `${ticket.building || ''} ${ticket.floor || ''} ${ticket.room || ''} ${ticket.location || ''}`.toLowerCase().trim();
    if (newLoc && ticketLoc && (newLoc.includes(ticketLoc) || ticketLoc.includes(newLoc))) {
      totalScore += 25;
      reasons.push('Identical location');
    }

    // 3. Category check (15 pts)
    const ticketCat = (ticket.category || '').toLowerCase();
    if (newCat && ticketCat && newCat === ticketCat) {
      totalScore += 15;
      reasons.push('Same category');
    }

    // 4. Text Jaccard similarity (up to 30 pts)
    const ticketTokens = tokenize(`${ticket.title} ${ticket.description}`);
    const jaccard = calculateJaccardSimilarity(newTokens, ticketTokens);
    const textScore = Math.round(jaccard * 30);
    totalScore += textScore;

    if (jaccard > 0.4) {
      reasons.push(`${Math.round(jaccard * 100)}% text description overlap`);
    }

    if (totalScore > highestScore) {
      highestScore = totalScore;
      topCandidate = ticket;
      matchReason = reasons.join(', ');
    }
  }

  // Threshold for suspected duplicate: 65%
  const isDuplicate = highestScore >= 65;

  return {
    isSuspectedDuplicate: isDuplicate,
    duplicateOfTicketNumber: isDuplicate && topCandidate ? topCandidate.ticketNumber : '',
    duplicateTicketId: isDuplicate && topCandidate ? topCandidate._id : null,
    similarityScore: Math.min(100, highestScore),
    matchDetails: isDuplicate ? `High similarity (${highestScore}%) detected with ticket ${topCandidate?.ticketNumber}: ${matchReason}` : 'No significant duplicates detected.'
  };
}

module.exports = {
  checkDuplicate
};
