const mongoose = require('mongoose');
const { getModel } = require('../config/store');

const scheduleSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'MaintenanceRequest', required: true },
  technicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician', required: true },
  title: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['scheduled', 'in_progress', 'completed', 'rescheduled', 'cancelled'], 
    default: 'scheduled' 
  },
  conflictDetected: { type: Boolean, default: false },
  conflictDetails: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongooseSchedule = mongoose.models.Schedule || mongoose.model('Schedule', scheduleSchema);
const Schedule = getModel('schedules', MongooseSchedule);

module.exports = Schedule;
