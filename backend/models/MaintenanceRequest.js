const mongoose = require('mongoose');
const { getModel } = require('../config/store');

const maintenanceRequestSchema = new mongoose.Schema({
  ticketNumber: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['HVAC', 'Electrical', 'Hardware', 'Software', 'Plumbing', 'Safety & Security', 'Facilities', 'Other'],
    default: 'Other' 
  },
  location: { type: String, required: true },
  building: { type: String, default: 'Building A' },
  floor: { type: String, default: '1st Floor' },
  room: { type: String, default: 'Room 101' },
  equipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment' },
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  initialImages: [{ type: String }],
  
  // Intelligent factors
  problemSeverity: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
  safetyImpact: { type: String, enum: ['hazard', 'high', 'moderate', 'none'], default: 'none' },
  affectedUsers: { type: String, enum: ['organization', 'department', 'multiple', 'single'], default: 'single' },
  operationalImpact: { type: String, enum: ['shutdown', 'severely_degraded', 'minor', 'none'], default: 'minor' },
  urgency: { type: String, enum: ['immediate', 'high', 'moderate', 'low'], default: 'moderate' },
  
  // Smart Priority Engine Output
  priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
  priorityScore: { type: Number, default: 50 },
  priorityBreakdown: {
    severityScore: { type: Number, default: 0 },
    safetyImpactScore: { type: Number, default: 0 },
    affectedUsersScore: { type: Number, default: 0 },
    operationalImpactScore: { type: Number, default: 0 },
    urgencyScore: { type: Number, default: 0 },
    explanation: { type: String, default: '' }
  },
  priorityOverride: {
    isOverridden: { type: Boolean, default: false },
    originalPriority: { type: String },
    originalScore: { type: Number },
    overriddenBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: { type: String },
    timestamp: { type: Date }
  },
  
  // Lifecycle Status
  status: { 
    type: String, 
    enum: ['Submitted', 'Approved', 'Assigned', 'In Progress', 'On Hold', 'Completed', 'Rejected'],
    default: 'Submitted' 
  },
  
  // Intelligent Technician Matching
  assignedTechnicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician' },
  technicianMatchDetails: {
    matchScore: { type: Number, default: 0 },
    reason: { type: String, default: '' },
    isManualAssignment: { type: Boolean, default: false }
  },
  
  // Scheduling & SLA
  scheduling: {
    scheduledStartTime: { type: Date },
    estimatedEndTime: { type: Date },
    estimatedHours: { type: Number, default: 2 },
    actualStartTime: { type: Date },
    actualEndTime: { type: Date },
    slaDeadline: { type: Date },
    slaHours: { type: Number, default: 24 },
    delayRisk: { type: Boolean, default: false },
    delayRiskReason: { type: String, default: '' }
  },
  
  // Resolution & Proof of Repair
  resolution: {
    notes: { type: String, default: '' },
    rootCause: { type: String, default: '' },
    actionsTaken: { type: String, default: '' },
    beforeImages: [{ type: String }],
    afterImages: [{ type: String }],
    completionTime: { type: Date }
  },
  
  // Maintenance Cost Tracking
  costTracking: {
    laborHours: { type: Number, default: 0 },
    laborHourlyRate: { type: Number, default: 45 },
    laborCost: { type: Number, default: 0 },
    parts: [{
      partName: { type: String },
      quantity: { type: Number, default: 1 },
      unitCost: { type: Number, default: 0 },
      totalCost: { type: Number, default: 0 }
    }],
    totalPartsCost: { type: Number, default: 0 },
    totalCost: { type: Number, default: 0 }
  },
  
  // Innovative flags
  isEmergency: { type: Boolean, default: false },
  duplicateAlert: {
    isSuspectedDuplicate: { type: Boolean, default: false },
    duplicateOfTicketNumber: { type: String, default: '' },
    similarityScore: { type: Number, default: 0 }
  },
  
  // Requester Feedback
  feedback: {
    rating: { type: Number },
    timelinessRating: { type: Number },
    qualityRating: { type: Number },
    comment: { type: String },
    submittedAt: { type: Date }
  },
  
  // Audit Trail
  auditTrail: [{
    action: { type: String },
    performedBy: { type: String },
    role: { type: String },
    timestamp: { type: Date, default: Date.now },
    details: { type: String }
  }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongooseMaintenanceRequest = mongoose.models.MaintenanceRequest || mongoose.model('MaintenanceRequest', maintenanceRequestSchema);
const MaintenanceRequest = getModel('maintenancerequests', MongooseMaintenanceRequest);

module.exports = MaintenanceRequest;
