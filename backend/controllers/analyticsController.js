const MaintenanceRequest = require('../models/MaintenanceRequest');
const Technician = require('../models/Technician');
const Schedule = require('../models/Schedule');
const Equipment = require('../models/Equipment');
const { evaluateDelayRisk } = require('../services/predictiveDelayAlert');
const { generateExcelReport, generatePDFReport } = require('../services/reportGenerator');

exports.getDashboardMetrics = async (req, res) => {
  try {
    const allRequests = await MaintenanceRequest.find({})
      .populate('assignedTechnicianId', 'name rating')
      .populate('requesterId', 'name department');

    const allTechnicians = await Technician.find({});
    const upcomingSchedules = await Schedule.find({ status: 'scheduled' })
      .populate('technicianId', 'name')
      .populate('requestId', 'ticketNumber title priority')
      .sort({ startTime: 1 })
      .limit(6);

    const totalRequests = allRequests.length;
    const criticalRequests = allRequests.filter(r => r.priority === 'Critical').length;
    const pendingRequests = allRequests.filter(r => ['Submitted', 'Approved'].includes(r.status)).length;
    const inProgressRequests = allRequests.filter(r => r.status === 'In Progress').length;
    const completedRequests = allRequests.filter(r => r.status === 'Completed').length;
    
    // Calculate overdue & at-risk requests
    const overdueList = allRequests.filter(r => {
      const risk = evaluateDelayRisk(r);
      return risk.isOverdue || risk.delayRisk;
    });
    const overdueRequests = overdueList.length;

    // Average resolution time
    const completedWithDates = allRequests.filter(r => r.status === 'Completed' && r.resolution?.completionTime);
    let avgResolutionHours = 3.6;
    if (completedWithDates.length > 0) {
      const totalResolutionMs = completedWithDates.reduce((acc, r) => {
        const start = new Date(r.createdAt).getTime();
        const end = new Date(r.resolution.completionTime).getTime();
        return acc + Math.max(0, end - start);
      }, 0);
      avgResolutionHours = Number((totalResolutionMs / (completedWithDates.length * 3600 * 1000)).toFixed(1));
    }

    // Technician availability count
    const availableTechs = allTechnicians.filter(t => t.availabilityStatus === 'available').length;

    // Total Maintenance Expenses
    const totalExpenses = allRequests.reduce((acc, r) => acc + (r.costTracking?.totalCost || 0), 0);

    // Priority Distribution Chart
    const priorityCounts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    allRequests.forEach(r => {
      if (priorityCounts[r.priority] !== undefined) {
        priorityCounts[r.priority]++;
      }
    });
    const priorityChartData = Object.entries(priorityCounts).map(([name, value]) => ({ name, value }));

    // Category-wise Breakdown Chart
    const categoryCounts = {};
    allRequests.forEach(r => {
      const cat = r.category || 'Other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
    const categoryChartData = Object.entries(categoryCounts).map(([category, count]) => ({ category, count }));

    // Monthly Request Trends (Last 6 Months or Seed Data range)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyAgg = {};
    allRequests.forEach(r => {
      const d = new Date(r.createdAt);
      const key = `${monthNames[d.getMonth()]}`;
      if (!monthlyAgg[key]) monthlyAgg[key] = { month: key, submitted: 0, completed: 0 };
      monthlyAgg[key].submitted++;
      if (r.status === 'Completed') monthlyAgg[key].completed++;
    });
    const monthlyTrends = Object.values(monthlyAgg);

    // Technician Performance Comparison Chart
    const technicianPerformance = allTechnicians.map(t => ({
      name: t.name.split(' ')[0], // First name for neat chart label
      fullName: t.name,
      completed: t.completedTasksCount || 0,
      active: t.currentWorkload || 0,
      rating: t.rating || 5.0,
      avgHours: t.avgResolutionHours || 3.5
    }));

    // Recent Requests (last 8)
    const recentRequests = allRequests.slice(0, 8);

    res.json({
      success: true,
      metrics: {
        totalRequests,
        criticalRequests,
        pendingRequests,
        inProgressRequests,
        completedRequests,
        overdueRequests,
        avgResolutionHours,
        technicianAvailability: `${availableTechs} / ${allTechnicians.length} Available`,
        totalExpenses
      },
      charts: {
        priorityChartData,
        categoryChartData,
        monthlyTrends,
        technicianPerformance
      },
      recentRequests,
      upcomingSchedules
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to aggregate dashboard analytics', error: err.message });
  }
};

exports.exportExcel = async (req, res) => {
  try {
    const requests = await MaintenanceRequest.find({})
      .populate('assignedTechnicianId', 'name')
      .sort({ createdAt: -1 });

    const totalExpenses = requests.reduce((acc, r) => acc + (r.costTracking?.totalCost || 0), 0);
    const criticalRequests = requests.filter(r => r.priority === 'Critical').length;
    const completedRequests = requests.filter(r => r.status === 'Completed').length;
    const inProgressRequests = requests.filter(r => r.status === 'In Progress').length;
    const pendingRequests = requests.filter(r => ['Submitted', 'Approved'].includes(r.status)).length;
    const overdueRequests = requests.filter(r => evaluateDelayRisk(r).delayRisk).length;

    const buffer = await generateExcelReport(requests, {
      totalRequests: requests.length,
      criticalRequests,
      pendingRequests,
      inProgressRequests,
      completedRequests,
      overdueRequests,
      avgResolutionHours: '3.6',
      totalExpenses
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=MaintAI_Report_${Date.now()}.xlsx`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to export Excel report', error: err.message });
  }
};

exports.exportPDF = async (req, res) => {
  try {
    const requests = await MaintenanceRequest.find({})
      .populate('assignedTechnicianId', 'name')
      .sort({ createdAt: -1 });

    const totalExpenses = requests.reduce((acc, r) => acc + (r.costTracking?.totalCost || 0), 0);
    const criticalRequests = requests.filter(r => r.priority === 'Critical').length;
    const completedRequests = requests.filter(r => r.status === 'Completed').length;
    const inProgressRequests = requests.filter(r => r.status === 'In Progress').length;
    const pendingRequests = requests.filter(r => ['Submitted', 'Approved'].includes(r.status)).length;
    const overdueRequests = requests.filter(r => evaluateDelayRisk(r).delayRisk).length;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=MaintAI_Report_${Date.now()}.pdf`);

    generatePDFReport(requests, {
      totalRequests: requests.length,
      criticalRequests,
      pendingRequests,
      inProgressRequests,
      completedRequests,
      overdueRequests,
      avgResolutionHours: '3.6',
      totalExpenses
    }, res);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to export PDF report', error: err.message });
  }
};
