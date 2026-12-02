const Schedule = require('../models/Schedule');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const Technician = require('../models/Technician');
const Notification = require('../models/Notification');

exports.getSchedules = async (req, res) => {
  try {
    const { technicianId, start, end } = req.query;
    const filter = {};

    // Strict role scoping
    if (req.user.role === 'technician') {
      const myTech = await Technician.findOne({ userId: req.user._id });
      if (myTech) {
        filter.technicianId = myTech._id;
      } else {
        return res.json({ success: true, count: 0, schedules: [] });
      }
    } else if (technicianId && technicianId !== 'all') {
      filter.technicianId = technicianId;
    }

    const schedules = await Schedule.find(filter)
      .populate('technicianId', 'name email phone skills baseLocation')
      .populate('requestId', 'ticketNumber title priority status category location')
      .sort({ startTime: 1 });

    res.json({ success: true, count: schedules.length, schedules });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch schedules', error: err.message });
  }
};

exports.createSchedule = async (req, res) => {
  try {
    const { requestId, technicianId, title, startTime, endTime } = req.body;

    if (!technicianId || !startTime || !endTime) {
      return res.status(400).json({ success: false, message: 'Technician, start time, and end time are required' });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    // Conflict detection
    const existing = await Schedule.find({
      technicianId,
      status: { $in: ['scheduled', 'in_progress'] }
    });

    const conflict = existing.find(s => {
      const sStart = new Date(s.startTime);
      const sEnd = new Date(s.endTime);
      return (start < sEnd && end > sStart);
    });

    const schedule = await Schedule.create({
      requestId: requestId || null,
      technicianId,
      title: title || 'Maintenance Window',
      startTime: start,
      endTime: end,
      status: 'scheduled',
      conflictDetected: !!conflict,
      conflictDetails: conflict ? `Overlaps with slot "${conflict.title}"` : ''
    });

    // Update maintenance request scheduling if linked
    if (requestId) {
      await MaintenanceRequest.findByIdAndUpdate(requestId, {
        assignedTechnicianId: technicianId,
        status: 'Assigned',
        'scheduling.scheduledStartTime': start,
        'scheduling.estimatedEndTime': end
      });
    }

    res.status(201).json({
      success: true,
      message: conflict ? 'Schedule created with conflict warning' : 'Schedule created successfully',
      schedule,
      hasConflict: !!conflict,
      conflictMessage: conflict ? `Technician is already booked during this time: ${conflict.title}` : null
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create schedule', error: err.message });
  }
};

exports.reschedule = async (req, res) => {
  try {
    const { startTime, endTime, reason = '' } = req.body;
    const schedule = await Schedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    // Check conflict
    const existing = await Schedule.find({
      technicianId: schedule.technicianId,
      _id: { $ne: schedule._id },
      status: { $in: ['scheduled', 'in_progress'] }
    });

    const conflict = existing.find(s => {
      const sStart = new Date(s.startTime);
      const sEnd = new Date(s.endTime);
      return (start < sEnd && end > sStart);
    });

    schedule.startTime = start;
    schedule.endTime = end;
    schedule.status = 'rescheduled';
    schedule.conflictDetected = !!conflict;
    schedule.conflictDetails = conflict ? `Overlaps with "${conflict.title}"` : '';

    const updated = await Schedule.findByIdAndUpdate(schedule._id, schedule, { new: true });

    // Update linked request
    if (schedule.requestId) {
      const reqDoc = await MaintenanceRequest.findById(schedule.requestId);
      if (reqDoc) {
        reqDoc.scheduling.scheduledStartTime = start;
        reqDoc.scheduling.estimatedEndTime = end;
        reqDoc.auditTrail.push({
          action: 'RESCHEDULED',
          performedBy: req.user.name,
          role: req.user.role,
          timestamp: new Date(),
          details: `Rescheduled to ${start.toLocaleString()} - ${end.toLocaleString()}. Reason: ${reason}`
        });
        await MaintenanceRequest.findByIdAndUpdate(reqDoc._id, reqDoc);
      }
    }

    res.json({
      success: true,
      message: 'Rescheduled successfully',
      schedule: updated,
      hasConflict: !!conflict
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to reschedule', error: err.message });
  }
};
