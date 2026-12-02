/**
 * MaintAI Intelligent Technician Matching Algorithm
 * Multi-Criteria Decision Analysis (MCDA) evaluating:
 * 1. Skill Compatibility (40%)
 * 2. Workload & Capacity (25%)
 * 3. Availability (15%)
 * 4. Location Proximity (10%)
 * 5. Performance Rating & Track Record (10%)
 */

function matchTechnicians(request, technicians = []) {
  if (!technicians || technicians.length === 0) {
    return [];
  }

  const category = (request.category || '').toLowerCase();
  const reqLocation = (request.location || request.building || '').toLowerCase();

  const scoredTechnicians = technicians.map(tech => {
    let skillScore = 20; // baseline
    let workloadScore = 50;
    let availabilityScore = 0;
    let locationScore = 40;
    let performanceScore = 70;
    const reasons = [];

    // 1. Skill compatibility (40% weight)
    const skillsLower = (tech.skills || []).map(s => s.toLowerCase());
    const matchesExactCategory = skillsLower.some(s => s.includes(category) || category.includes(s));
    
    if (matchesExactCategory) {
      skillScore = 100;
      reasons.push(`Direct skill match for ${request.category}`);
    } else {
      // Partial or related skills check
      const relatedKeywords = {
        'hvac': ['ventilation', 'air conditioning', 'cooling', 'heating', 'mechanical'],
        'electrical': ['wiring', 'power', 'lighting', 'circuits', 'electronics'],
        'plumbing': ['pipes', 'water', 'drainage', 'sanitary'],
        'hardware': ['servers', 'computers', 'peripherals', 'cables', 'it'],
        'software': ['network', 'operating systems', 'applications', 'firmware', 'it'],
        'safety & security': ['fire alarm', 'cctv', 'access control', 'emergency systems', 'facilities'],
        'facilities': ['structural', 'carpentry', 'doors', 'locks', 'general']
      };

      const related = relatedKeywords[category] || [];
      const hasRelated = skillsLower.some(s => related.some(r => s.includes(r)));
      if (hasRelated) {
        skillScore = 75;
        reasons.push(`Complementary expertise in related systems`);
      } else {
        skillScore = 30;
        reasons.push(`General technical competence`);
      }
    }

    // 2. Workload & Capacity (25% weight)
    const current = tech.currentWorkload || 0;
    const max = tech.maxCapacity || 5;
    const capacityRatio = Math.max(0, 1 - (current / max));
    workloadScore = Math.round(capacityRatio * 100);

    if (current === 0) {
      reasons.push(`Zero active tickets (immediate bandwidth)`);
    } else if (current < max) {
      reasons.push(`Manageable workload (${current}/${max} active orders)`);
    } else {
      reasons.push(`At maximum capacity (${current}/${max} active orders)`);
    }

    // 3. Availability (15% weight)
    if (tech.availabilityStatus === 'available') {
      availabilityScore = 100;
      reasons.push(`Currently on-duty and available`);
    } else if (tech.availabilityStatus === 'busy') {
      availabilityScore = 40;
      reasons.push(`Busy with another task`);
    } else {
      availabilityScore = 0;
      reasons.push(`Currently off-duty or on leave`);
    }

    // 4. Location Proximity (10% weight)
    const techBase = (tech.baseLocation || '').toLowerCase();
    if (reqLocation && (techBase.includes(reqLocation) || reqLocation.includes(techBase))) {
      locationScore = 100;
      reasons.push(`Stationed in same building/campus (${tech.baseLocation})`);
    } else {
      locationScore = 60;
      reasons.push(`Stationed at ${tech.baseLocation || 'Central Operations'}`);
    }

    // 5. Performance Rating & Speed (10% weight)
    const rating = tech.rating || 4.5;
    const normalizedRating = Math.min(100, (rating / 5) * 100);
    performanceScore = Math.round(normalizedRating);
    reasons.push(`${rating.toFixed(1)}★ average customer rating`);

    // Weighted Total Score
    const totalScore = Math.round(
      (skillScore * 0.40) +
      (workloadScore * 0.25) +
      (availabilityScore * 0.15) +
      (locationScore * 0.10) +
      (performanceScore * 0.10)
    );

    return {
      technician: tech,
      technicianId: tech._id,
      name: tech.name,
      email: tech.email,
      skills: tech.skills,
      matchScore: totalScore,
      breakdown: {
        skillScore,
        workloadScore,
        availabilityScore,
        locationScore,
        performanceScore
      },
      reason: reasons.join(' • ')
    };
  });

  // Sort descending by matchScore
  return scoredTechnicians.sort((a, b) => b.matchScore - a.matchScore);
}

module.exports = {
  matchTechnicians
};
