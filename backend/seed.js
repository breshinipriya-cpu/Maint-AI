const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Technician = require('./models/Technician');
const Equipment = require('./models/Equipment');
const MaintenanceRequest = require('./models/MaintenanceRequest');
const Schedule = require('./models/Schedule');
const Notification = require('./models/Notification');
const AuditLog = require('./models/AuditLog');
const { calculatePriority } = require('./services/priorityEngine');

async function seedDatabaseIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) {
    console.log(`[Seed] Database already contains ${userCount} users. Skipping auto-seed.`);
    return;
  }
  await seedDatabase();
}

async function seedDatabase() {
  console.log('[Seed] Seeding realistic demo data for MaintAI...');

  // 1. Clear existing
  await User.deleteMany({});
  await Technician.deleteMany({});
  await Equipment.deleteMany({});
  await MaintenanceRequest.deleteMany({});
  await Schedule.deleteMany({});
  await Notification.deleteMany({});
  await AuditLog.deleteMany({});

  const salt = await bcrypt.genSalt(10);
  const adminPass = await bcrypt.hash('Admin123!', salt);
  const techPass = await bcrypt.hash('Tech123!', salt);
  const userPass = await bcrypt.hash('User123!', salt);

  // 2. Create Users
  const adminUser = await User.create({
    name: 'Elena Vance',
    email: 'admin@maintai.com',
    password: adminPass,
    role: 'admin',
    department: 'Facilities & Infrastructure Command',
    phone: '+1 (555) 234-5670',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  });

  const tech1User = await User.create({
    name: 'Alex Rivera',
    email: 'tech.alex@maintai.com',
    password: techPass,
    role: 'technician',
    department: 'Electrical & Power Systems',
    phone: '+1 (555) 345-6781',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  });

  const tech2User = await User.create({
    name: 'Sarah Chen',
    email: 'tech.sarah@maintai.com',
    password: techPass,
    role: 'technician',
    department: 'IT Hardware & Infrastructure',
    phone: '+1 (555) 456-7892',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80'
  });

  const tech3User = await User.create({
    name: 'Marcus Brody',
    email: 'tech.marcus@maintai.com',
    password: techPass,
    role: 'technician',
    department: 'HVAC & Mechanical',
    phone: '+1 (555) 567-8903',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  });

  const tech4User = await User.create({
    name: 'Jessica Taylor',
    email: 'tech.jessica@maintai.com',
    password: techPass,
    role: 'technician',
    department: 'Safety & Environmental Control',
    phone: '+1 (555) 678-9014',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
  });

  const requester1User = await User.create({
    name: 'David Miller',
    email: 'requester@maintai.com',
    password: userPass,
    role: 'requester',
    department: 'Operations & Logistics',
    phone: '+1 (555) 789-0125',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  });

  const requester2User = await User.create({
    name: 'Dr. Rachel Green',
    email: 'requester.john@maintai.com',
    password: userPass,
    role: 'requester',
    department: 'Biotech Research Lab',
    phone: '+1 (555) 890-1236',
    avatar: 'https://images.unsplash.com/photo-1548142813-c348350df52b?w=150&auto=format&fit=crop&q=80'
  });

  // 3. Create Technicians
  const tech1 = await Technician.create({
    userId: tech1User._id,
    name: tech1User.name,
    email: tech1User.email,
    phone: tech1User.phone,
    skills: ['Electrical', 'Safety & Security', 'HVAC', 'Facilities'],
    certificationLevel: 'Master',
    baseLocation: 'Building B - Substation Wing',
    availabilityStatus: 'available',
    currentWorkload: 1,
    maxCapacity: 5,
    rating: 4.9,
    ratingCount: 28,
    completedTasksCount: 42,
    avgResolutionHours: 2.8,
    hourlyRate: 55
  });

  const tech2 = await Technician.create({
    userId: tech2User._id,
    name: tech2User.name,
    email: tech2User.email,
    phone: tech2User.phone,
    skills: ['Hardware', 'Software', 'IT / Software', 'Electrical'],
    certificationLevel: 'Senior',
    baseLocation: 'Building A - Datacenter Core',
    availabilityStatus: 'available',
    currentWorkload: 2,
    maxCapacity: 5,
    rating: 4.8,
    ratingCount: 32,
    completedTasksCount: 38,
    avgResolutionHours: 3.2,
    hourlyRate: 50
  });

  const tech3 = await Technician.create({
    userId: tech3User._id,
    name: tech3User.name,
    email: tech3User.email,
    phone: tech3User.phone,
    skills: ['HVAC', 'Plumbing', 'Facilities', 'Mechanical'],
    certificationLevel: 'Senior',
    baseLocation: 'Central Utility Plant',
    availabilityStatus: 'busy',
    currentWorkload: 3,
    maxCapacity: 5,
    rating: 4.7,
    ratingCount: 19,
    completedTasksCount: 29,
    avgResolutionHours: 3.9,
    hourlyRate: 48
  });

  const tech4 = await Technician.create({
    userId: tech4User._id,
    name: tech4User.name,
    email: tech4User.email,
    phone: tech4User.phone,
    skills: ['Safety & Security', 'Electrical', 'Hardware'],
    certificationLevel: 'Certified Specialist',
    baseLocation: 'Security Operations Center',
    availabilityStatus: 'available',
    currentWorkload: 1,
    maxCapacity: 4,
    rating: 4.9,
    ratingCount: 15,
    completedTasksCount: 19,
    avgResolutionHours: 2.4,
    hourlyRate: 52
  });

  // 4. Create Equipment Assets
  const eq1 = await Equipment.create({
    assetTag: 'EQ-SRV-303',
    name: 'High-Density Blade Server Rack Alpha',
    category: 'Hardware',
    location: 'Building A, 1st Floor, Datacenter Room 102',
    building: 'Building A',
    floor: '1st Floor',
    room: 'Room 102',
    status: 'operational',
    qrCodeData: JSON.stringify({ assetTag: 'EQ-SRV-303', name: 'High-Density Blade Server Rack Alpha', category: 'Hardware', location: 'Building A Room 102' }),
    failureCount: 2,
    healthScore: 84,
    specifications: { powerRating: '16kW', dualRedundantPSU: true, formFactor: '42U Rack' }
  });

  const eq2 = await Equipment.create({
    assetTag: 'EQ-ELEC-202',
    name: 'Main Distribution Transformer Substation TX-2',
    category: 'Electrical',
    location: 'Building B, Basement Level, High Voltage Vault',
    building: 'Building B',
    floor: 'Basement',
    room: 'Vault B-01',
    status: 'degraded',
    qrCodeData: JSON.stringify({ assetTag: 'EQ-ELEC-202', name: 'Main Distribution Transformer Substation TX-2', category: 'Electrical', location: 'Building B Vault B-01' }),
    failureCount: 3,
    healthScore: 72,
    specifications: { inputVoltage: '13.8kV', outputVoltage: '480V/277V', capacity: '1500kVA' }
  });

  const eq3 = await Equipment.create({
    assetTag: 'EQ-HVAC-106',
    name: 'Cleanroom Precision Air Handling Unit AHU-04',
    category: 'HVAC',
    location: 'Research Lab Wing, 3rd Floor, Mechanical Loft',
    building: 'Research Lab Wing',
    floor: '3rd Floor',
    room: 'Loft 308',
    status: 'under_maintenance',
    qrCodeData: JSON.stringify({ assetTag: 'EQ-HVAC-106', name: 'Cleanroom Precision Air Handling Unit AHU-04', category: 'HVAC', location: 'Research Lab Wing Loft 308' }),
    failureCount: 5,
    healthScore: 48,
    specifications: { cfm: '12,500', filtration: 'HEPA 99.99%', variableFrequencyDrive: true }
  });

  const eq4 = await Equipment.create({
    assetTag: 'EQ-PLMB-404',
    name: 'Commercial Water Booster Pump Array 02',
    category: 'Plumbing',
    location: 'Central Utility Plant, Ground Level, Pump Bay',
    building: 'Central Utility Plant',
    floor: 'Ground Floor',
    room: 'Bay 02',
    status: 'degraded',
    qrCodeData: JSON.stringify({ assetTag: 'EQ-PLMB-404', name: 'Commercial Water Booster Pump Array 02', category: 'Plumbing', location: 'Central Utility Plant Bay 02' }),
    failureCount: 2,
    healthScore: 76,
    specifications: { pressureHead: '120 PSI', pumpCount: 3, motorHp: '15HP' }
  });

  const eq5 = await Equipment.create({
    assetTag: 'EQ-SEC-505',
    name: 'Biometric Perimeter Access Portal Gate A',
    category: 'Safety & Security',
    location: 'Building A Main Lobby, East Turnstile',
    building: 'Building A',
    floor: 'Ground Floor',
    room: 'Lobby',
    status: 'operational',
    qrCodeData: JSON.stringify({ assetTag: 'EQ-SEC-505', name: 'Biometric Perimeter Access Portal Gate A', category: 'Safety & Security', location: 'Building A Lobby' }),
    failureCount: 1,
    healthScore: 94,
    specifications: { opticalScanner: 'Iris & RFID Dual', failSafeMode: true }
  });

  // 5. Create Maintenance Requests
  const now = new Date();

  // Ticket 1: Critical Emergency (In Progress)
  const p1 = calculatePriority({
    title: 'Critical Overheating in Server Room 102 Blade Rack',
    description: 'Datacenter thermal sensors alerted rack temperature exceeded 42°C. High risk of hardware thermal shutdown for core production cluster.',
    problemSeverity: 'critical',
    safetyImpact: 'hazard',
    affectedUsers: 'organization',
    operationalImpact: 'shutdown',
    urgency: 'immediate'
  });

  const req1 = await MaintenanceRequest.create({
    ticketNumber: 'REQ-2026-0001',
    title: 'Critical Overheating in Server Room 102 Blade Rack',
    description: 'Datacenter thermal sensors alerted rack temperature exceeded 42°C. High risk of hardware thermal shutdown for core production cluster.',
    category: 'Hardware',
    location: 'Building A, Room 102',
    building: 'Building A',
    floor: '1st Floor',
    room: 'Room 102',
    equipmentId: eq1._id,
    requesterId: requester1User._id,
    problemSeverity: 'critical',
    safetyImpact: 'hazard',
    affectedUsers: 'organization',
    operationalImpact: 'shutdown',
    urgency: 'immediate',
    priority: p1.priority,
    priorityScore: p1.priorityScore,
    priorityBreakdown: p1.breakdown,
    status: 'In Progress',
    assignedTechnicianId: tech2._id,
    technicianMatchDetails: {
      matchScore: 96,
      reason: 'Top hardware & datacenter specialist; situated in Building A; immediate response availability.',
      isManualAssignment: false
    },
    isEmergency: true,
    scheduling: {
      scheduledStartTime: new Date(now.getTime() - 1 * 3600 * 1000),
      estimatedEndTime: new Date(now.getTime() + 2 * 3600 * 1000),
      actualStartTime: new Date(now.getTime() - 45 * 60 * 1000),
      slaDeadline: new Date(now.getTime() + 3 * 3600 * 1000),
      slaHours: 4,
      estimatedHours: 2,
      delayRisk: false,
      delayRiskReason: ''
    },
    costTracking: {
      laborHours: 2,
      laborHourlyRate: 50,
      laborCost: 100,
      parts: [
        { partName: 'Replacement Dual Fan Module 120mm', quantity: 2, unitCost: 45, totalCost: 90 },
        { partName: 'Thermal Interface Material & Dust Purge', quantity: 1, unitCost: 35, totalCost: 35 }
      ],
      totalPartsCost: 125,
      totalCost: 225
    },
    auditTrail: [
      { action: 'CREATED', performedBy: 'David Miller', role: 'requester', timestamp: new Date(now.getTime() - 2 * 3600 * 1000), details: 'Critical alarm submitted.' },
      { action: 'AUTO_ASSIGNED', performedBy: 'MaintAI Intelligent Engine', role: 'system', timestamp: new Date(now.getTime() - 2 * 3600 * 1000), details: 'Assigned to Sarah Chen (96% Match).' },
      { action: 'STATUS_CHANGED', performedBy: 'Sarah Chen', role: 'technician', timestamp: new Date(now.getTime() - 45 * 60 * 1000), details: 'Technician on site; troubleshooting airflow duct.' }
    ]
  });

  // Ticket 2: Critical High Voltage Arcing (Assigned)
  const p2 = calculatePriority({
    title: 'Phase 3 Main Transformer Sparking and Audible Arcing',
    description: 'Electrician spotted sparks and loud humming near feeder terminal 3B. Danger of electrical fire or building power blackout.',
    problemSeverity: 'critical',
    safetyImpact: 'hazard',
    affectedUsers: 'organization',
    operationalImpact: 'severely_degraded',
    urgency: 'immediate'
  });

  const req2 = await MaintenanceRequest.create({
    ticketNumber: 'REQ-2026-0002',
    title: 'Phase 3 Main Transformer Sparking and Audible Arcing',
    description: 'Electrician spotted sparks and loud humming near feeder terminal 3B. Danger of electrical fire or building power blackout.',
    category: 'Electrical',
    location: 'Building B, Basement Vault',
    building: 'Building B',
    floor: 'Basement',
    room: 'Vault B-01',
    equipmentId: eq2._id,
    requesterId: requester1User._id,
    problemSeverity: 'critical',
    safetyImpact: 'hazard',
    affectedUsers: 'organization',
    operationalImpact: 'severely_degraded',
    urgency: 'immediate',
    priority: p2.priority,
    priorityScore: p2.priorityScore,
    priorityBreakdown: p2.breakdown,
    status: 'Assigned',
    assignedTechnicianId: tech1._id,
    technicianMatchDetails: {
      matchScore: 98,
      reason: 'Master High-Voltage certified technician; stationed in Building B Vault zone; 4.9★ rating.',
      isManualAssignment: false
    },
    isEmergency: true,
    scheduling: {
      scheduledStartTime: now,
      estimatedEndTime: new Date(now.getTime() + 3 * 3600 * 1000),
      slaDeadline: new Date(now.getTime() + 4 * 3600 * 1000),
      slaHours: 4,
      estimatedHours: 3
    },
    costTracking: {
      laborHours: 3,
      laborHourlyRate: 55,
      laborCost: 165,
      parts: [
        { partName: 'Ceramic High Voltage Bus Insulator', quantity: 2, unitCost: 180, totalCost: 360 }
      ],
      totalPartsCost: 360,
      totalCost: 525
    },
    auditTrail: [
      { action: 'CREATED', performedBy: 'David Miller', role: 'requester', timestamp: new Date(now.getTime() - 1 * 3600 * 1000), details: 'Emergency electrical hazard reported.' },
      { action: 'ASSIGNED', performedBy: 'Elena Vance', role: 'admin', timestamp: new Date(now.getTime() - 30 * 60 * 1000), details: 'Assigned to Master Electrician Alex Rivera.' }
    ]
  });

  // Ticket 3: High Priority AHU Fan Bearing (In Progress - Delay Risk Alert)
  const p3 = calculatePriority({
    title: 'Cleanroom AHU-04 Fan Motor Bearing Severe Vibration',
    description: 'Excessive acoustic vibration detected on AHU supply plenum. Risk of cleanroom ISO classification loss for Biotech research.',
    problemSeverity: 'high',
    safetyImpact: 'moderate',
    affectedUsers: 'department',
    operationalImpact: 'severely_degraded',
    urgency: 'high'
  });

  const req3 = await MaintenanceRequest.create({
    ticketNumber: 'REQ-2026-0003',
    title: 'Cleanroom AHU-04 Fan Motor Bearing Severe Vibration',
    description: 'Excessive acoustic vibration detected on AHU supply plenum. Risk of cleanroom ISO classification loss for Biotech research.',
    category: 'HVAC',
    location: 'Research Lab Wing, Loft 308',
    building: 'Research Lab Wing',
    floor: '3rd Floor',
    room: 'Loft 308',
    equipmentId: eq3._id,
    requesterId: requester2User._id,
    problemSeverity: 'high',
    safetyImpact: 'moderate',
    affectedUsers: 'department',
    operationalImpact: 'severely_degraded',
    urgency: 'high',
    priority: p3.priority,
    priorityScore: p3.priorityScore,
    priorityBreakdown: p3.breakdown,
    status: 'In Progress',
    assignedTechnicianId: tech3._id,
    technicianMatchDetails: {
      matchScore: 92,
      reason: 'Senior HVAC specialist with cleanroom mechanical certification.',
      isManualAssignment: false
    },
    isEmergency: false,
    scheduling: {
      scheduledStartTime: new Date(now.getTime() - 10 * 3600 * 1000),
      estimatedEndTime: new Date(now.getTime() - 2 * 3600 * 1000), // In past -> triggers delay alert!
      actualStartTime: new Date(now.getTime() - 9 * 3600 * 1000),
      slaDeadline: new Date(now.getTime() + 2 * 3600 * 1000),
      slaHours: 12,
      estimatedHours: 6,
      delayRisk: true,
      delayRiskReason: 'Exceeded technician estimated completion time; waiting on specialized bearing replacement.'
    },
    costTracking: {
      laborHours: 6,
      laborHourlyRate: 48,
      laborCost: 288,
      parts: [
        { partName: 'SKF Heavy Duty Sealed Ball Bearing Set', quantity: 2, unitCost: 110, totalCost: 220 }
      ],
      totalPartsCost: 220,
      totalCost: 508
    },
    auditTrail: [
      { action: 'CREATED', performedBy: 'Dr. Rachel Green', role: 'requester', timestamp: new Date(now.getTime() - 12 * 3600 * 1000), details: 'Submitted ticket for cleanroom AHU vibration.' },
      { action: 'ASSIGNED', performedBy: 'System', role: 'system', timestamp: new Date(now.getTime() - 11 * 3600 * 1000), details: 'Assigned to Marcus Brody.' }
    ]
  });

  // Ticket 4: Medium Priority (Submitted / Pending Approval)
  const p4 = calculatePriority({
    title: 'Commercial Water Booster Pump Pressure Drop & Cavitation',
    description: 'Domestic water pressure dropping below 35 PSI in top floor laboratory sinks during peak morning hours.',
    problemSeverity: 'medium',
    safetyImpact: 'none',
    affectedUsers: 'multiple',
    operationalImpact: 'minor',
    urgency: 'moderate'
  });

  const req4 = await MaintenanceRequest.create({
    ticketNumber: 'REQ-2026-0004',
    title: 'Commercial Water Booster Pump Pressure Drop & Cavitation',
    description: 'Domestic water pressure dropping below 35 PSI in top floor laboratory sinks during peak morning hours.',
    category: 'Plumbing',
    location: 'Central Utility Plant Bay 02',
    building: 'Central Utility Plant',
    floor: 'Ground Floor',
    room: 'Bay 02',
    equipmentId: eq4._id,
    requesterId: requester2User._id,
    problemSeverity: 'medium',
    safetyImpact: 'none',
    affectedUsers: 'multiple',
    operationalImpact: 'minor',
    urgency: 'moderate',
    priority: p4.priority,
    priorityScore: p4.priorityScore,
    priorityBreakdown: p4.breakdown,
    status: 'Submitted',
    isEmergency: false,
    scheduling: {
      slaDeadline: new Date(now.getTime() + 32 * 3600 * 1000),
      slaHours: 36,
      estimatedHours: 3
    },
    auditTrail: [
      { action: 'CREATED', performedBy: 'Dr. Rachel Green', role: 'requester', timestamp: new Date(now.getTime() - 4 * 3600 * 1000), details: 'Reported water booster cavitation.' }
    ]
  });

  // Ticket 5: Completed with Before-and-After Verification, Feedback & Rating
  const p5 = calculatePriority({
    title: 'Biometric Access Gate Optical Sensor Recalibration',
    description: 'Turnstile A optical sensor failing to read ID badges reliably; caused pedestrian queuing during 9 AM entry.',
    problemSeverity: 'low',
    safetyImpact: 'none',
    affectedUsers: 'multiple',
    operationalImpact: 'minor',
    urgency: 'low'
  });

  const req5 = await MaintenanceRequest.create({
    ticketNumber: 'REQ-2026-0005',
    title: 'Biometric Access Gate Optical Sensor Recalibration',
    description: 'Turnstile A optical sensor failing to read ID badges reliably; caused pedestrian queuing during 9 AM entry.',
    category: 'Safety & Security',
    location: 'Building A Lobby Turnstiles',
    building: 'Building A',
    floor: 'Ground Floor',
    room: 'Lobby',
    equipmentId: eq5._id,
    requesterId: requester1User._id,
    problemSeverity: 'low',
    safetyImpact: 'none',
    affectedUsers: 'multiple',
    operationalImpact: 'minor',
    urgency: 'low',
    priority: p5.priority,
    priorityScore: p5.priorityScore,
    priorityBreakdown: p5.breakdown,
    status: 'Completed',
    assignedTechnicianId: tech4._id,
    technicianMatchDetails: {
      matchScore: 95,
      reason: 'Security systems specialist; stationed in Building A lobby post.',
      isManualAssignment: false
    },
    isEmergency: false,
    scheduling: {
      scheduledStartTime: new Date(now.getTime() - 28 * 3600 * 1000),
      estimatedEndTime: new Date(now.getTime() - 26 * 3600 * 1000),
      actualStartTime: new Date(now.getTime() - 28 * 3600 * 1000),
      actualEndTime: new Date(now.getTime() - 26 * 3600 * 1000),
      slaDeadline: new Date(now.getTime() + 44 * 3600 * 1000),
      slaHours: 72,
      estimatedHours: 2
    },
    resolution: {
      notes: 'Cleaned optic lens assembly from atmospheric dust and updated firmware to revision 4.12.',
      rootCause: 'Dust buildup over optical photodiode sensor aperture.',
      actionsTaken: 'Disassembled sensor cover, cleaned glass prism with isopropyl alcohol, recalibrated infrared gain.',
      beforeImages: ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=80'],
      afterImages: ['https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=500&auto=format&fit=crop&q=80'],
      completionTime: new Date(now.getTime() - 26 * 3600 * 1000)
    },
    costTracking: {
      laborHours: 1.5,
      laborHourlyRate: 52,
      laborCost: 78,
      parts: [
        { partName: 'Optic Sensor Protective Lens Cover', quantity: 1, unitCost: 24, totalCost: 24 }
      ],
      totalPartsCost: 24,
      totalCost: 102
    },
    feedback: {
      rating: 5,
      timelinessRating: 5,
      qualityRating: 5,
      comment: 'Super fast response! Turnstiles are scanning instantly with zero morning delays.',
      submittedAt: new Date(now.getTime() - 24 * 3600 * 1000)
    },
    auditTrail: [
      { action: 'CREATED', performedBy: 'David Miller', role: 'requester', timestamp: new Date(now.getTime() - 30 * 3600 * 1000), details: 'Lobby turnstile lag reported.' },
      { action: 'STATUS_CHANGED', performedBy: 'Jessica Taylor', role: 'technician', timestamp: new Date(now.getTime() - 26 * 3600 * 1000), details: 'Marked Completed with verification photographs.' },
      { action: 'FEEDBACK_SUBMITTED', performedBy: 'David Miller', role: 'requester', timestamp: new Date(now.getTime() - 24 * 3600 * 1000), details: 'Rated 5 stars.' }
    ]
  });

  // Ticket 6: Suspected Duplicate Request
  const req6 = await MaintenanceRequest.create({
    ticketNumber: 'REQ-2026-0006',
    title: 'Lobby Turnstile Scanning Very Slow',
    description: 'Pedestrian badge gate at the main lobby entrance is hesitating when scanning employees in the morning.',
    category: 'Safety & Security',
    location: 'Building A Main Lobby',
    building: 'Building A',
    floor: 'Ground Floor',
    room: 'Lobby',
    equipmentId: eq5._id,
    requesterId: requester2User._id,
    problemSeverity: 'low',
    safetyImpact: 'none',
    affectedUsers: 'multiple',
    operationalImpact: 'minor',
    urgency: 'low',
    priority: 'Low',
    priorityScore: 30,
    priorityBreakdown: {
      severityScore: 25,
      safetyImpactScore: 10,
      affectedUsersScore: 50,
      operationalImpactScore: 15,
      urgencyScore: 20,
      explanation: 'Low severity routine turnstile issue.'
    },
    status: 'Submitted',
    isEmergency: false,
    duplicateAlert: {
      isSuspectedDuplicate: true,
      duplicateOfTicketNumber: 'REQ-2026-0005',
      similarityScore: 88,
      matchDetails: 'High similarity (88%) detected with ticket REQ-2026-0005: Identical equipment asset tag, Identical location, Same category'
    },
    scheduling: {
      slaDeadline: new Date(now.getTime() + 68 * 3600 * 1000),
      slaHours: 72,
      estimatedHours: 2
    },
    auditTrail: [
      { action: 'CREATED', performedBy: 'Dr. Rachel Green', role: 'requester', timestamp: new Date(now.getTime() - 1 * 3600 * 1000), details: 'Duplicate warning flagged by system.' }
    ]
  });

  // 6. Create Calendar Schedules
  await Schedule.create([
    {
      requestId: req1._id,
      technicianId: tech2._id,
      title: 'REQ-2026-0001: Blade Rack Server Overheating Inspection',
      startTime: new Date(now.getTime() - 1 * 3600 * 1000),
      endTime: new Date(now.getTime() + 2 * 3600 * 1000),
      status: 'in_progress',
      conflictDetected: false
    },
    {
      requestId: req2._id,
      technicianId: tech1._id,
      title: 'REQ-2026-0002: Main Transformer TX-2 Arcing Repair',
      startTime: now,
      endTime: new Date(now.getTime() + 3 * 3600 * 1000),
      status: 'scheduled',
      conflictDetected: false
    },
    {
      requestId: req3._id,
      technicianId: tech3._id,
      title: 'REQ-2026-0003: Cleanroom AHU-04 Motor Overhaul',
      startTime: new Date(now.getTime() - 9 * 3600 * 1000),
      endTime: new Date(now.getTime() + 3 * 3600 * 1000),
      status: 'in_progress',
      conflictDetected: false
    }
  ]);

  // 7. Create Notifications
  await Notification.create([
    {
      recipient: adminUser._id,
      title: '🚨 CRITICAL EMERGENCY ALERT: REQ-2026-0001',
      message: 'Server Room 102 Blade Rack overheating (42°C+). Dispatched technician Sarah Chen.',
      type: 'emergency',
      read: false,
      link: `/requests/${req1._id}`,
      createdAt: new Date(now.getTime() - 2 * 3600 * 1000)
    },
    {
      recipient: adminUser._id,
      title: '⚠️ Predictive Delay Risk: REQ-2026-0003',
      message: 'Cleanroom AHU-04 has exceeded estimated completion time by 2 hours.',
      type: 'sla_alert',
      read: false,
      link: `/requests/${req3._id}`,
      createdAt: new Date(now.getTime() - 1 * 3600 * 1000)
    },
    {
      recipient: tech2User._id,
      title: 'New Emergency Assignment: REQ-2026-0001',
      message: 'You have been assigned to Server Room 102 Blade Rack Overheating.',
      type: 'assignment',
      read: true,
      link: `/requests/${req1._id}`,
      createdAt: new Date(now.getTime() - 2 * 3600 * 1000)
    },
    {
      recipient: requester1User._id,
      title: 'Request REQ-2026-0005 Completed',
      message: 'Biometric Access Gate service completed by Jessica Taylor. Please provide feedback.',
      type: 'status_change',
      read: true,
      link: `/requests/${req5._id}`,
      createdAt: new Date(now.getTime() - 26 * 3600 * 1000)
    }
  ]);

  // 8. Create Audit Logs
  await AuditLog.create([
    {
      userId: adminUser._id,
      userName: adminUser.name,
      userRole: adminUser.role,
      action: 'SYSTEM_INITIALIZATION',
      targetEntity: 'System',
      targetId: 'INIT-01',
      details: 'MaintAI Intelligent System initialized with default enterprise operational rules.',
      timestamp: new Date(now.getTime() - 48 * 3600 * 1000)
    },
    {
      userId: adminUser._id,
      userName: adminUser.name,
      userRole: adminUser.role,
      action: 'ASSET_REGISTERED',
      targetEntity: 'Equipment',
      targetId: String(eq1._id),
      details: 'Registered EQ-SRV-303 with QR code identifier.',
      timestamp: new Date(now.getTime() - 40 * 3600 * 1000)
    }
  ]);

  console.log('[Seed] Database successfully populated with realistic enterprise demo data!');
}

module.exports = {
  seedDatabase,
  seedDatabaseIfEmpty
};

if (require.main === module) {
  const { connectDB } = require('./config/db');
  (async () => {
    await connectDB();
    await seedDatabase();
    process.exit(0);
  })();
}
