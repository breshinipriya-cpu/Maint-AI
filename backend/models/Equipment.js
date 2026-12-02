const mongoose = require('mongoose');
const { getModel } = require('../config/store');

const equipmentSchema = new mongoose.Schema({
  assetTag: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['HVAC', 'Electrical', 'Hardware', 'Software', 'Plumbing', 'Safety & Security', 'Machinery', 'Facilities'],
    required: true 
  },
  location: { type: String, required: true },
  building: { type: String, default: 'Building A' },
  floor: { type: String, default: '1st Floor' },
  room: { type: String, default: 'Room 101' },
  status: { 
    type: String, 
    enum: ['operational', 'degraded', 'offline', 'under_maintenance'], 
    default: 'operational' 
  },
  qrCodeData: { type: String, default: '' },
  purchaseDate: { type: Date, default: Date.now },
  warrantyExpiry: { type: Date },
  lastMaintenanceDate: { type: Date, default: Date.now },
  nextScheduledMaintenance: { type: Date },
  failureCount: { type: Number, default: 0 },
  healthScore: { type: Number, default: 95 },
  specifications: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongooseEquipment = mongoose.models.Equipment || mongoose.model('Equipment', equipmentSchema);
const Equipment = getModel('equipment', MongooseEquipment);

module.exports = Equipment;
