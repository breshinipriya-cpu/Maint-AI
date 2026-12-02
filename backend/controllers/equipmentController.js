const Equipment = require('../models/Equipment');
const MaintenanceRequest = require('../models/MaintenanceRequest');

exports.getAllEquipment = async (req, res) => {
  try {
    const { category, status, search } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (status && status !== 'all') filter.status = status;

    let equipmentList = await Equipment.find(filter).sort({ healthScore: 1, failureCount: -1 });

    if (search) {
      const q = search.toLowerCase();
      equipmentList = equipmentList.filter(e => 
        e.assetTag.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, count: equipmentList.length, equipment: equipmentList });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch equipment', error: err.message });
  }
};

exports.getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    // Fetch related maintenance history
    const history = await MaintenanceRequest.find({ equipmentId: equipment._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      equipment,
      history
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch equipment details', error: err.message });
  }
};

exports.getEquipmentByAssetTag = async (req, res) => {
  try {
    const { assetTag } = req.params;
    const equipment = await Equipment.findOne({ assetTag: assetTag.toUpperCase() });
    if (!equipment) {
      return res.status(404).json({ success: false, message: `No asset found with tag: ${assetTag}` });
    }

    const history = await MaintenanceRequest.find({ equipmentId: equipment._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      equipment,
      history
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Scan lookup failed', error: err.message });
  }
};

exports.createEquipment = async (req, res) => {
  try {
    const { assetTag, name, category, location, building, floor, room, specifications } = req.body;

    if (!assetTag || !name || !category || !location) {
      return res.status(400).json({ success: false, message: 'Asset tag, name, category, and location are required.' });
    }

    const cleanTag = assetTag.toUpperCase().trim();
    const existing = await Equipment.findOne({ assetTag: cleanTag });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Asset tag already registered.' });
    }

    const qrPayload = JSON.stringify({
      assetTag: cleanTag,
      name,
      category,
      location,
      scanUrl: `/assets/scan/${cleanTag}`
    });

    const newEquip = await Equipment.create({
      assetTag: cleanTag,
      name,
      category,
      location,
      building: building || 'Building A',
      floor: floor || '1st Floor',
      room: room || 'Room 101',
      qrCodeData: qrPayload,
      specifications: specifications || {},
      status: 'operational',
      healthScore: 98,
      failureCount: 0
    });

    res.status(201).json({ success: true, message: 'Equipment registered successfully', equipment: newEquip });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to register equipment', error: err.message });
  }
};

exports.updateEquipment = async (req, res) => {
  try {
    const updated = await Equipment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    res.json({ success: true, message: 'Equipment updated successfully', equipment: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update equipment', error: err.message });
  }
};

// Predictive Maintenance Analytics
exports.getPredictiveAnalytics = async (req, res) => {
  try {
    const allEquipment = await Equipment.find({});
    const requests = await MaintenanceRequest.find({});

    // Equipment failure frequency
    const equipmentHealthOverview = allEquipment.map(eq => {
      const tickets = requests.filter(r => String(r.equipmentId) === String(eq._id));
      const failureCount = tickets.length;
      
      // Calculate degraded health score based on failures & priority of past issues
      let deduction = failureCount * 8;
      const criticalCount = tickets.filter(t => t.priority === 'Critical').length;
      deduction += criticalCount * 12;

      const healthScore = Math.max(15, 100 - deduction);

      return {
        _id: eq._id,
        assetTag: eq.assetTag,
        name: eq.name,
        category: eq.category,
        location: eq.location,
        status: eq.status,
        failureCount,
        criticalIncidents: criticalCount,
        calculatedHealthScore: healthScore,
        riskLevel: healthScore < 50 ? 'High Risk' : healthScore < 75 ? 'Moderate Risk' : 'Healthy',
        nextRecommendedMaintenance: new Date(Date.now() + (healthScore < 50 ? 3 : 14) * 86400 * 1000).toISOString()
      };
    });

    equipmentHealthOverview.sort((a, b) => a.calculatedHealthScore - b.calculatedHealthScore);

    res.json({
      success: true,
      equipmentAtRisk: equipmentHealthOverview.filter(e => e.calculatedHealthScore < 75),
      allEquipmentHealth: equipmentHealthOverview
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to compute predictive analytics', error: err.message });
  }
};
