const MaintenanceRequest = require('../models/MaintenanceRequest');
const Technician = require('../models/Technician');
const Equipment = require('../models/Equipment');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const Schedule = require('../models/Schedule');
const User = require('../models/User');

const { calculatePriority } = require('../services/priorityEngine');
const { matchTechnicians } = require('../services/technicianMatcher');
const { checkDuplicate } = require('../services/duplicateDetector');
const { analyzeDescription } = require('../services/aiAssistant');
const { evaluateDelayRisk } = require('../services/predictiveDelayAlert');

// Helper to generate ticket number
async function generateTicketNumber() {
  const count = await MaintenanceRequest.countDocuments();
  const year = new Date().getFullYear();
  const sequence = String(count + 1).padStart(4, '0');
  return `REQ-${year}-${sequence}`;
}

// POST /api/requests/ai-triage
exports.aiTriage = async (req, res) => {
  try {
    const { title = '', description = '' } = req.body;
    const analysis = analyzeDescription(description, title);
    
    // Also run quick priority estimation
    const priorityPreview = calculatePriority({
      title,
      description,
      ...analysis.predictedFactors
    });

    res.json({
      success: true,
      analysis: {
        ...analysis,
        priorityPreview
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'AI Triage error', error: err.message });
  }
};

// POST /api/requests/check-duplicate
exports.checkDuplicatePreview = async (req, res) => {
  try {
    const activeRequests = await MaintenanceRequest.find({ status: { $nin: ['Completed', 'Rejected'] } });
    const duplicateResult = checkDuplicate(req.body, activeRequests);
    res.json({ success: true, ...duplicateResult });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Duplicate check failed', error: err.message });
  }
};

// POST /api/requests
exports.createRequest = async (req, res) => {
  try {
    const {
      title,
      description,
      category = 'Other',
      location,
      building = 'Building A',
      floor = '1st Floor',
      room = 'Room 101',
      equipmentId,
      initialImages = [],
      problemSeverity = 'medium',
      safetyImpact = 'none',
      affectedUsers = 'single',
      operationalImpact = 'minor',
      urgency = 'moderate',
      autoAssign = true
    } = req.body;

    if (!title || !description || !location) {
      return res.status(400).json({ success: false, message: 'Title, description, and location are required.' });
    }

    // 1. Smart Priority Engine
    const priorityResult = calculatePriority({
      title,
      description,
      problemSeverity,
      safetyImpact,
      affectedUsers,
      operationalImpact,
      urgency
    });

    // 2. Check for Duplicates
    const activeRequests = await MaintenanceRequest.find({ status: { $nin: ['Completed', 'Rejected'] } });
    const duplicateResult = checkDuplicate({
      title,
      description,
      category,
      location,
      building,
      floor,
      room,
      equipmentId
    }, activeRequests);

    // 3. Ticket Number & SLA Deadlines
    const ticketNumber = await generateTicketNumber();
    const now = new Date();
    const slaDeadline = new Date(now.getTime() + priorityResult.slaHours * 3600 * 1000);

    // 4. Intelligent Technician Matching (Pre-calculate best recommendation)
    const allTechnicians = await Technician.find({});
    const rankedMatches = matchTechnicians({ category, location, building }, allTechnicians);
    const topMatch = rankedMatches.length > 0 ? rankedMatches[0] : null;

    let assignedTechId = null;
    let matchDetails = { matchScore: 0, reason: '', isManualAssignment: false };
    let initialStatus = 'Submitted';

    // Auto-assign if enabled and suitable technician found
    if (autoAssign && topMatch && topMatch.matchScore >= 50) {
      assignedTechId = topMatch.technicianId;
      matchDetails = {
        matchScore: topMatch.matchScore,
        reason: topMatch.reason,
        isManualAssignment: false
      };
      initialStatus = 'Assigned';
    }

    // 5. Construct & Save Maintenance Request
    const newRequest = await MaintenanceRequest.create({
      ticketNumber,
      title,
      description,
      category,
      location,
      building,
      floor,
      room,
      equipmentId: equipmentId || null,
      requesterId: req.user._id,
      initialImages,
      problemSeverity,
      safetyImpact,
      affectedUsers,
      operationalImpact,
      urgency,
      priority: priorityResult.priority,
      priorityScore: priorityResult.priorityScore,
      priorityBreakdown: priorityResult.breakdown,
      status: initialStatus,
      assignedTechnicianId: assignedTechId,
      technicianMatchDetails: matchDetails,
      isEmergency: priorityResult.isEmergency,
      duplicateAlert: duplicateResult,
      scheduling: {
        slaDeadline,
        slaHours: priorityResult.slaHours,
        estimatedHours: priorityResult.priority === 'Critical' ? 2 : 4,
        scheduledStartTime: initialStatus === 'Assigned' ? now : null,
        estimatedEndTime: initialStatus === 'Assigned' ? new Date(now.getTime() + 4 * 3600 * 1000) : null
      },
      resolution: {
        notes: '',
        rootCause: '',
        actionsTaken: '',
        beforeImages: [],
        afterImages: [],
        completionTime: null
      },
      costTracking: {
        laborHours: 0,
        laborHourlyRate: 45,
        laborCost: 0,
        parts: [],
        totalPartsCost: 0,
        totalCost: 0
      },
      auditTrail: [{
        action: 'CREATED',
        performedBy: req.user.name,
        role: req.user.role,
        timestamp: now,
        details: `Request submitted with ${priorityResult.priority} priority (Score: ${priorityResult.priorityScore}).`
      }]
    });

    // Update equipment failure stats if linked
    if (equipmentId) {
      await Equipment.findByIdAndUpdate(equipmentId, {
        $inc: { failureCount: 1 },
        $set: { status: priorityResult.priority === 'Critical' ? 'offline' : 'degraded' }
      });
    }

    // Update technician workload if assigned
    if (assignedTechId) {
      await Technician.findByIdAndUpdate(assignedTechId, {
        $inc: { currentWorkload: 1 }
      });

      // Create calendar schedule entry
      await Schedule.create({
        requestId: newRequest._id,
        technicianId: assignedTechId,
        title: `${ticketNumber}: ${title}`,
        startTime: now,
        endTime: new Date(now.getTime() + 4 * 3600 * 1000),
        status: 'scheduled'
      });

      // Technician notification
      const tech = await Technician.findById(assignedTechId);
      if (tech && tech.userId) {
        await Notification.create({
          recipient: tech.userId,
          title: `New Task Assigned: ${ticketNumber}`,
          message: `You have been assigned to "${title}" (${priorityResult.priority} Priority).`,
          type: 'assignment',
          link: `/requests/${newRequest._id}`
        });
      }
    }

    // Emergency broadcast notification
    if (priorityResult.isEmergency) {
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await Notification.create({
          recipient: admin._id,
          title: `CRITICAL EMERGENCY ALERT: ${ticketNumber}`,
          message: `Emergency detected in ${building} - ${location}: "${title}". Immediate response required.`,
          type: 'emergency',
          link: `/requests/${newRequest._id}`
        });
      }
    }

    // Audit Log
    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'REQUEST_CREATED',
      targetEntity: 'MaintenanceRequest',
      targetId: newRequest._id,
      details: `Created ${ticketNumber} with priority ${priorityResult.priority}`
    });

    res.status(201).json({
      success: true,
      message: 'Maintenance request created successfully',
      request: newRequest
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create maintenance request', error: err.message });
  }
};

// GET /api/requests
exports.getAllRequests = async (req, res) => {
  try {
    const { status, priority, category, search, myRequests, technicianTasks, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }
    if (priority && priority !== 'all') {
      filter.priority = priority;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }

    // Role-specific scoping
    if (req.user.role === 'requester') {
      filter.requesterId = req.user._id;
    } else if (req.user.role === 'technician') {
      const tech = await Technician.findOne({ userId: req.user._id });
      if (tech) {
        filter.assignedTechnicianId = tech._id;
      } else {
        return res.json({ success: true, count: 0, requests: [] });
      }
    } else if (req.user.role === 'admin') {
      if (myRequests === 'true') {
        filter.requesterId = req.user._id;
      } else if (technicianTasks === 'true' && req.query.technicianId) {
        filter.assignedTechnicianId = req.query.technicianId;
      }
    }

    let requests = await MaintenanceRequest.find(filter)
      .populate('requesterId', 'name email department phone')
      .populate('assignedTechnicianId', 'name email phone rating currentWorkload skills')
      .populate('equipmentId', 'assetTag name category location healthScore')
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 });

    // Client search filter if provided
    if (search) {
      const q = search.toLowerCase();
      requests = requests.filter(r => 
        (r.ticketNumber && r.ticketNumber.toLowerCase().includes(q)) ||
        (r.title && r.title.toLowerCase().includes(q)) ||
        (r.description && r.description.toLowerCase().includes(q)) ||
        (r.location && r.location.toLowerCase().includes(q)) ||
        (r.category && r.category.toLowerCase().includes(q))
      );
    }

    // Attach real-time delay risk assessments
    const enriched = requests.map(r => {
      const risk = evaluateDelayRisk(r);
      return {
        ...r,
        delayRiskAssessment: risk
      };
    });

    res.json({
      success: true,
      count: enriched.length,
      requests: enriched
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch requests', error: err.message });
  }
};

// GET /api/requests/:id
exports.getRequestById = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findById(req.params.id)
      .populate('requesterId', 'name email department phone')
      .populate('assignedTechnicianId', 'name email phone rating currentWorkload skills baseLocation')
      .populate('equipmentId', 'assetTag name category location status healthScore qrCodeData lastMaintenanceDate');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Role-based access authorization guard
    if (req.user.role === 'requester') {
      const reqOwnerId = request.requesterId?._id ? String(request.requesterId._id) : String(request.requesterId);
      if (reqOwnerId !== String(req.user._id)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Access denied: You are only authorized to view maintenance requests submitted by yourself.' 
        });
      }
    } else if (req.user.role === 'technician') {
      const tech = await Technician.findOne({ userId: req.user._id });
      const assignedId = request.assignedTechnicianId?._id ? String(request.assignedTechnicianId._id) : String(request.assignedTechnicianId);
      if (!tech || assignedId !== String(tech._id)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Access denied: You are only authorized to view maintenance tasks assigned to you.' 
        });
      }
    }

    // Compute delay risk evaluation
    const delayRiskAssessment = evaluateDelayRisk(request);

    // Compute matching technicians recommendation for this request
    const allTechnicians = await Technician.find({});
    const matches = matchTechnicians(request, allTechnicians);

    res.json({
      success: true,
      request: {
        ...request,
        delayRiskAssessment
      },
      recommendedTechnicians: matches
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch request details', error: err.message });
  }
};

// PUT /api/requests/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status, notes = '' } = req.body;
    const request = await MaintenanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Role-based access authorization guard
    if (req.user.role === 'requester') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied: Requesters are not permitted to change work order lifecycle status.' 
      });
    } else if (req.user.role === 'technician') {
      const tech = await Technician.findOne({ userId: req.user._id });
      const assignedId = request.assignedTechnicianId?._id ? String(request.assignedTechnicianId._id) : String(request.assignedTechnicianId);
      if (!tech || assignedId !== String(tech._id)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Access denied: You are only authorized to view maintenance tasks assigned to you.' 
        });
      }
    }

    const previousStatus = request.status;
    request.status = status;

    const now = new Date();
    if (!request.scheduling) {
      request.scheduling = {};
    }
    if (!request.resolution) {
      request.resolution = {
        notes: '',
        rootCause: '',
        actionsTaken: '',
        beforeImages: [],
        afterImages: [],
        completionTime: null
      };
    }

    if (status === 'In Progress' && !request.scheduling.actualStartTime) {
      request.scheduling.actualStartTime = now;
    } else if (status === 'Completed') {
      request.scheduling.actualEndTime = now;
      request.resolution.completionTime = now;
      
      // Reduce workload for technician
      if (request.assignedTechnicianId) {
        await Technician.findByIdAndUpdate(request.assignedTechnicianId, {
          $inc: { currentWorkload: -1, completedTasksCount: 1 }
        });
      }

      // Update equipment status if linked
      if (request.equipmentId) {
        await Equipment.findByIdAndUpdate(request.equipmentId, {
          $set: { status: 'operational', lastMaintenanceDate: now }
        });
      }
    }

    request.auditTrail.push({
      action: 'STATUS_CHANGED',
      performedBy: req.user.name,
      role: req.user.role,
      timestamp: now,
      details: `Status transitioned from ${previousStatus} to ${status}. ${notes}`
    });

    const updated = await MaintenanceRequest.findByIdAndUpdate(request._id, request, { new: true });

    // Notify requester of status change
    await Notification.create({
      recipient: request.requesterId,
      title: `Request ${request.ticketNumber} Update`,
      message: `Status updated to "${status}".`,
      type: 'status_change',
      link: `/requests/${request._id}`
    });

    res.json({ success: true, message: 'Status updated successfully', request: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update status', error: err.message });
  }
};

// PUT /api/requests/:id/override-priority (Admin only)
exports.overridePriority = async (req, res) => {
  try {
    const { newPriority, reason } = req.body;
    if (!newPriority || !reason) {
      return res.status(400).json({ success: false, message: 'New priority and reason are required.' });
    }

    const request = await MaintenanceRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const originalPriority = request.priority;
    const originalScore = request.priorityScore;

    let newScore = 50;
    let newSlaHours = 24;
    switch (newPriority) {
      case 'Critical': newScore = 95; newSlaHours = 4; break;
      case 'High': newScore = 75; newSlaHours = 12; break;
      case 'Medium': newScore = 50; newSlaHours = 36; break;
      case 'Low': newScore = 25; newSlaHours = 72; break;
    }

    request.priority = newPriority;
    request.priorityScore = newScore;
    request.scheduling.slaHours = newSlaHours;
    request.scheduling.slaDeadline = new Date(Date.now() + newSlaHours * 3600 * 1000);

    request.priorityOverride = {
      isOverridden: true,
      originalPriority,
      originalScore,
      overriddenBy: req.user._id,
      reason,
      timestamp: new Date()
    };

    request.auditTrail.push({
      action: 'PRIORITY_OVERRIDDEN',
      performedBy: req.user.name,
      role: req.user.role,
      timestamp: new Date(),
      details: `Admin priority override: changed from ${originalPriority} (${originalScore}) to ${newPriority} (${newScore}). Reason: "${reason}"`
    });

    const updated = await MaintenanceRequest.findByIdAndUpdate(request._id, request, { new: true });

    // Audit Log
    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'PRIORITY_OVERRIDE',
      targetEntity: 'MaintenanceRequest',
      targetId: request._id,
      details: `Changed ${request.ticketNumber} from ${originalPriority} to ${newPriority}. Reason: ${reason}`
    });

    res.json({ success: true, message: 'Priority overridden successfully', request: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to override priority', error: err.message });
  }
};

// PUT /api/requests/:id/assign
exports.assignTechnician = async (req, res) => {
  try {
    const { technicianId, scheduledStartTime, estimatedHours = 2, notes = '' } = req.body;
    const request = await MaintenanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const tech = await Technician.findById(technicianId);
    if (!tech) {
      return res.status(404).json({ success: false, message: 'Technician not found' });
    }

    const start = scheduledStartTime ? new Date(scheduledStartTime) : new Date();
    const end = new Date(start.getTime() + estimatedHours * 3600 * 1000);

    // Conflict detection in technician's schedule
    const existingSchedules = await Schedule.find({
      technicianId,
      status: { $in: ['scheduled', 'in_progress'] }
    });

    const conflict = existingSchedules.find(s => {
      const sStart = new Date(s.startTime);
      const sEnd = new Date(s.endTime);
      return (start < sEnd && end > sStart);
    });

    // Update Request
    request.assignedTechnicianId = tech._id;
    request.status = request.status === 'Submitted' ? 'Assigned' : request.status;
    request.scheduling.scheduledStartTime = start;
    request.scheduling.estimatedEndTime = end;
    request.scheduling.estimatedHours = estimatedHours;
    request.technicianMatchDetails = {
      matchScore: 90,
      reason: `Assigned by ${req.user.name}. ${conflict ? 'Warning: schedule conflict detected with existing slot.' : 'Slot confirmed.'}`,
      isManualAssignment: true
    };

    request.auditTrail.push({
      action: 'TECHNICIAN_ASSIGNED',
      performedBy: req.user.name,
      role: req.user.role,
      timestamp: new Date(),
      details: `Assigned to technician ${tech.name}. Scheduled window: ${start.toLocaleString()} to ${end.toLocaleString()}. ${notes}`
    });

    const updated = await MaintenanceRequest.findByIdAndUpdate(request._id, request, { new: true });

    // Create schedule record
    await Schedule.create({
      requestId: request._id,
      technicianId: tech._id,
      title: `${request.ticketNumber}: ${request.title}`,
      startTime: start,
      endTime: end,
      status: 'scheduled',
      conflictDetected: !!conflict,
      conflictDetails: conflict ? `Overlaps with schedule ${conflict.title}` : ''
    });

    // Notify technician
    if (tech.userId) {
      await Notification.create({
        recipient: tech.userId,
        title: `Work Order Assignment: ${request.ticketNumber}`,
        message: `You were assigned to "${request.title}" scheduled for ${start.toLocaleTimeString()}.`,
        type: 'assignment',
        link: `/requests/${request._id}`
      });
    }

    res.json({
      success: true,
      message: 'Technician assigned successfully',
      request: updated,
      hasConflict: !!conflict,
      conflictMessage: conflict ? `Conflict detected with existing schedule: ${conflict.title}` : null
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to assign technician', error: err.message });
  }
};

// PUT /api/requests/:id/repair-proof
exports.addRepairProof = async (req, res) => {
  try {
    const { beforeImages = [], afterImages = [], rootCause = '', actionsTaken = '', notes = '' } = req.body;
    const request = await MaintenanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Role-based access authorization guard
    if (req.user.role === 'requester') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied: Requesters are not permitted to change work order lifecycle status.' 
      });
    } else if (req.user.role === 'technician') {
      const tech = await Technician.findOne({ userId: req.user._id });
      const assignedId = request.assignedTechnicianId?._id ? String(request.assignedTechnicianId._id) : String(request.assignedTechnicianId);
      if (!tech || assignedId !== String(tech._id)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Access denied: You are only authorized to view maintenance tasks assigned to you.' 
        });
      }
    }

    if (!request.resolution) {
      request.resolution = {
        notes: '',
        rootCause: '',
        actionsTaken: '',
        beforeImages: [],
        afterImages: [],
        completionTime: null
      };
    }

    request.resolution.beforeImages = beforeImages.length > 0 ? beforeImages : (request.resolution.beforeImages || []);
    request.resolution.afterImages = afterImages.length > 0 ? afterImages : (request.resolution.afterImages || []);
    request.resolution.rootCause = rootCause || request.resolution.rootCause || '';
    request.resolution.actionsTaken = actionsTaken || request.resolution.actionsTaken || '';
    request.resolution.notes = notes || request.resolution.notes || '';

    if (!request.auditTrail) {
      request.auditTrail = [];
    }

    request.auditTrail.push({
      action: 'REPAIR_PROOF_UPLOADED',
      performedBy: req.user.name,
      role: req.user.role,
      timestamp: new Date(),
      details: `Uploaded verification images & notes: ${actionsTaken}`
    });

    const updated = await MaintenanceRequest.findByIdAndUpdate(request._id, request, { new: true });
    res.json({ success: true, message: 'Repair proof recorded successfully', request: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to save repair proof', error: err.message });
  }
};

// PUT /api/requests/:id/cost
exports.updateCostTracking = async (req, res) => {
  try {
    const { laborHours = 0, laborHourlyRate = 45, parts = [] } = req.body;
    const request = await MaintenanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Role-based access authorization guard
    if (req.user.role === 'requester') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied: Requesters are not permitted to change work order lifecycle status.' 
      });
    } else if (req.user.role === 'technician') {
      const tech = await Technician.findOne({ userId: req.user._id });
      const assignedId = request.assignedTechnicianId?._id ? String(request.assignedTechnicianId._id) : String(request.assignedTechnicianId);
      if (!tech || assignedId !== String(tech._id)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Access denied: You are only authorized to view maintenance tasks assigned to you.' 
        });
      }
    }

    const calculatedLaborCost = Number(laborHours) * Number(laborHourlyRate);
    const calculatedPartsCost = parts.reduce((acc, p) => acc + (Number(p.quantity || 1) * Number(p.unitCost || 0)), 0);
    const totalCost = calculatedLaborCost + calculatedPartsCost;

    request.costTracking = {
      laborHours: Number(laborHours),
      laborHourlyRate: Number(laborHourlyRate),
      laborCost: calculatedLaborCost,
      parts: parts.map(p => ({
        partName: p.partName,
        quantity: Number(p.quantity || 1),
        unitCost: Number(p.unitCost || 0),
        totalCost: Number(p.quantity || 1) * Number(p.unitCost || 0)
      })),
      totalPartsCost: calculatedPartsCost,
      totalCost
    };

    if (!request.auditTrail) {
      request.auditTrail = [];
    }

    request.auditTrail.push({
      action: 'COST_UPDATED',
      performedBy: req.user.name,
      role: req.user.role,
      timestamp: new Date(),
      details: `Maintenance cost calculated: Labor $${calculatedLaborCost} + Parts $${calculatedPartsCost} = Total $${totalCost}`
    });

    const updated = await MaintenanceRequest.findByIdAndUpdate(request._id, request, { new: true });
    res.json({ success: true, message: 'Cost tracking updated', costTracking: request.costTracking, request: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update cost tracking', error: err.message });
  }
};

// POST /api/requests/:id/feedback
exports.submitFeedback = async (req, res) => {
  try {
    const { rating, timelinessRating = 5, qualityRating = 5, comment = '' } = req.body;
    const request = await MaintenanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Role-based access authorization guard
    if (req.user.role === 'requester') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied: Requesters are not permitted to change work order lifecycle status.' 
      });
    } else if (req.user.role === 'technician') {
      const tech = await Technician.findOne({ userId: req.user._id });
      const assignedId = request.assignedTechnicianId?._id ? String(request.assignedTechnicianId._id) : String(request.assignedTechnicianId);
      if (!tech || assignedId !== String(tech._id)) {
        return res.status(403).json({ 
          success: false, 
          message: 'Access denied: You are only authorized to view maintenance tasks assigned to you.' 
        });
      }
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating between 1 and 5 is required' });
    }

    request.feedback = {
      rating: Number(rating),
      timelinessRating: Number(timelinessRating),
      qualityRating: Number(qualityRating),
      comment,
      submittedAt: new Date()
    };

    // Update technician average rating if assigned
    if (request.assignedTechnicianId) {
      const tech = await Technician.findById(request.assignedTechnicianId);
      if (tech) {
        const currentCount = tech.ratingCount || 1;
        const currentRating = tech.rating || 5;
        const newRating = ((currentRating * currentCount) + Number(rating)) / (currentCount + 1);
        await Technician.findByIdAndUpdate(tech._id, {
          rating: Number(newRating.toFixed(1)),
          ratingCount: currentCount + 1
        });
      }
    }

    request.auditTrail.push({
      action: 'FEEDBACK_SUBMITTED',
      performedBy: req.user.name,
      role: req.user.role,
      timestamp: new Date(),
      details: `Requester provided ${rating}★ feedback: "${comment}"`
    });

    const updated = await MaintenanceRequest.findByIdAndUpdate(request._id, request, { new: true });
    res.json({ success: true, message: 'Thank you for your feedback!', request: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to record feedback', error: err.message });
  }
};
