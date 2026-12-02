const Technician = require('../models/Technician');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const Schedule = require('../models/Schedule');
const { matchTechnicians } = require('../services/technicianMatcher');

exports.getAllTechnicians = async (req, res) => {
  try {
    const { status, skill } = req.query;
    const filter = {};
    if (status) filter.availabilityStatus = status;

    let technicians = await Technician.find(filter).sort({ rating: -1, currentWorkload: 1 });

    if (skill) {
      const q = skill.toLowerCase();
      technicians = technicians.filter(t => (t.skills || []).some(s => s.toLowerCase().includes(q)));
    }

    res.json({ success: true, count: technicians.length, technicians });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch technicians', error: err.message });
  }
};

exports.getTechnicianById = async (req, res) => {
  try {
    const technician = await Technician.findById(req.params.id);
    if (!technician) {
      return res.status(404).json({ success: false, message: 'Technician not found' });
    }

    // Active tasks
    const activeTasks = await MaintenanceRequest.find({
      assignedTechnicianId: technician._id,
      status: { $in: ['Assigned', 'In Progress', 'On Hold'] }
    });

    // Upcoming schedules
    const schedules = await Schedule.find({
      technicianId: technician._id,
      status: { $in: ['scheduled', 'in_progress'] }
    }).sort({ startTime: 1 });

    res.json({
      success: true,
      technician,
      activeTasks,
      schedules
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch technician details', error: err.message });
  }
};

exports.createTechnician = async (req, res) => {
  try {
    const { name, email, phone, skills = [], baseLocation, maxCapacity = 5, certificationLevel = 'Certified Specialist' } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required.' });
    }

    const tech = await Technician.create({
      name,
      email,
      phone: phone || '',
      skills,
      baseLocation: baseLocation || 'Main Hub',
      maxCapacity,
      certificationLevel,
      availabilityStatus: 'available'
    });

    res.status(201).json({ success: true, message: 'Technician added successfully', technician: tech });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create technician', error: err.message });
  }
};

exports.updateTechnician = async (req, res) => {
  try {
    const updated = await Technician.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Technician not found' });
    }
    res.json({ success: true, message: 'Technician updated successfully', technician: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update technician', error: err.message });
  }
};

exports.getRecommendations = async (req, res) => {
  try {
    const { category, location, building } = req.query;
    const technicians = await Technician.find({});
    const matches = matchTechnicians({ category, location, building }, technicians);

    res.json({ success: true, count: matches.length, recommendations: matches });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to compute recommendations', error: err.message });
  }
};
