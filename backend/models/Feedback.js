const mongoose = require('mongoose');
const { getModel } = require('../config/store');

const feedbackSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'MaintenanceRequest', required: true },
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  technicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  timelinessRating: { type: Number, min: 1, max: 5, default: 5 },
  qualityRating: { type: Number, min: 1, max: 5, default: 5 },
  comment: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const MongooseFeedback = mongoose.models.Feedback || mongoose.model('Feedback', feedbackSchema);
const Feedback = getModel('feedback', MongooseFeedback);

module.exports = Feedback;
