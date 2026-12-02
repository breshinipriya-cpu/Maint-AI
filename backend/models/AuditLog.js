const mongoose = require('mongoose');
const { getModel } = require('../config/store');

const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: { type: String, required: true },
  userRole: { type: String, required: true },
  action: { type: String, required: true },
  targetEntity: { type: String, required: true },
  targetId: { type: String },
  details: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now }
});

const MongooseAuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
const AuditLog = getModel('auditlogs', MongooseAuditLog);

module.exports = AuditLog;
