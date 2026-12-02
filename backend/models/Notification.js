const mongoose = require('mongoose');
const { getModel } = require('../config/store');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['info', 'warning', 'emergency', 'assignment', 'status_change', 'sla_alert', 'escalation'], 
    default: 'info' 
  },
  read: { type: Boolean, default: false },
  link: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const MongooseNotification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
const Notification = getModel('notifications', MongooseNotification);

module.exports = Notification;
