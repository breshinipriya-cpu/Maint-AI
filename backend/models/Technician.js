const mongoose = require('mongoose');
const { getModel } = require('../config/store');

const technicianSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: '' },
  skills: [{ type: String }],
  certificationLevel: { 
    type: String, 
    enum: ['Master', 'Senior', 'Certified Specialist', 'Apprentice'], 
    default: 'Certified Specialist' 
  },
  baseLocation: { type: String, default: 'Main Operations Hub' },
  availabilityStatus: { 
    type: String, 
    enum: ['available', 'busy', 'on_leave'], 
    default: 'available' 
  },
  currentWorkload: { type: Number, default: 0 },
  maxCapacity: { type: Number, default: 5 },
  rating: { type: Number, default: 5.0 },
  ratingCount: { type: Number, default: 1 },
  completedTasksCount: { type: Number, default: 0 },
  avgResolutionHours: { type: Number, default: 3.5 },
  hourlyRate: { type: Number, default: 45 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongooseTechnician = mongoose.models.Technician || mongoose.model('Technician', technicianSchema);
const Technician = getModel('technicians', MongooseTechnician);

module.exports = Technician;
