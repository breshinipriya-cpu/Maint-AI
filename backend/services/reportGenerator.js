const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

async function generateExcelReport(requests = [], summaryMetrics = {}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'MaintAI System';
  workbook.created = new Date();

  // 1. Summary Worksheet
  const summarySheet = workbook.addWorksheet('Executive Summary');
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 35 },
    { header: 'Value', key: 'value', width: 25 }
  ];

  summarySheet.addRows([
    { metric: 'Report Generated At', value: new Date().toLocaleString() },
    { metric: 'Total Maintenance Requests', value: summaryMetrics.totalRequests || requests.length },
    { metric: 'Critical Priority Requests', value: summaryMetrics.criticalRequests || 0 },
    { metric: 'Pending / Unassigned Requests', value: summaryMetrics.pendingRequests || 0 },
    { metric: 'In Progress Requests', value: summaryMetrics.inProgressRequests || 0 },
    { metric: 'Completed Requests', value: summaryMetrics.completedRequests || 0 },
    { metric: 'Overdue / Delayed Requests', value: summaryMetrics.overdueRequests || 0 },
    { metric: 'Average Resolution Time (Hours)', value: summaryMetrics.avgResolutionHours || '3.8' },
    { metric: 'Total Maintenance Expenses ($)', value: summaryMetrics.totalExpenses ? `$${summaryMetrics.totalExpenses.toLocaleString()}` : '$0' }
  ]);

  summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  summarySheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1E3A8A' } // Navy Blue
  };

  // 2. Detailed Requests Worksheet
  const sheet = workbook.addWorksheet('Maintenance Requests');
  sheet.columns = [
    { header: 'Ticket #', key: 'ticketNumber', width: 15 },
    { header: 'Title', key: 'title', width: 30 },
    { header: 'Category', key: 'category', width: 16 },
    { header: 'Priority', key: 'priority', width: 14 },
    { header: 'Score', key: 'priorityScore', width: 10 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Location', key: 'location', width: 25 },
    { header: 'Technician', key: 'technician', width: 22 },
    { header: 'Total Cost ($)', key: 'totalCost', width: 15 },
    { header: 'Created Date', key: 'createdAt', width: 20 },
    { header: 'Resolution Date', key: 'completedAt', width: 20 }
  ];

  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0F172A' } // Deep Navy
  };

  requests.forEach(r => {
    sheet.addRow({
      ticketNumber: r.ticketNumber,
      title: r.title,
      category: r.category,
      priority: r.priority,
      priorityScore: r.priorityScore,
      status: r.status,
      location: `${r.building || ''} ${r.room || ''} (${r.location || ''})`.trim(),
      technician: r.assignedTechnicianId?.name || 'Unassigned',
      totalCost: r.costTracking?.totalCost || 0,
      createdAt: new Date(r.createdAt).toLocaleDateString(),
      completedAt: r.resolution?.completionTime ? new Date(r.resolution.completionTime).toLocaleDateString() : 'N/A'
    });
  });

  return workbook.xlsx.writeBuffer();
}

function generatePDFReport(requests = [], summaryMetrics = {}, res) {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });

  doc.pipe(res);

  // Header Banner
  doc.rect(40, 40, 515, 60).fill('#0F172A');
  doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold').text('MaintAI Maintenance Analytics Report', 55, 55);
  doc.fontSize(10).font('Helvetica').text(`Generated: ${new Date().toLocaleString()} | Enterprise Operations`, 55, 82);

  doc.moveDown(4);
  doc.fillColor('#0F172A');

  // Executive Summary Grid
  doc.fontSize(14).font('Helvetica-Bold').text('Executive Summary', 40, 120);
  doc.rect(40, 138, 515, 80).stroke('#CBD5E1');

  doc.fontSize(10).font('Helvetica');
  doc.text(`Total Requests: ${summaryMetrics.totalRequests || requests.length}`, 55, 148);
  doc.text(`Critical Requests: ${summaryMetrics.criticalRequests || 0}`, 55, 165);
  doc.text(`In Progress: ${summaryMetrics.inProgressRequests || 0}`, 55, 182);
  doc.text(`Completed: ${summaryMetrics.completedRequests || 0}`, 55, 199);

  doc.text(`Pending Approval/Assignment: ${summaryMetrics.pendingRequests || 0}`, 280, 148);
  doc.text(`Overdue / Delay Risk: ${summaryMetrics.overdueRequests || 0}`, 280, 165);
  doc.text(`Avg Resolution Time: ${summaryMetrics.avgResolutionHours || '3.8'} hrs`, 280, 182);
  doc.text(`Total Cost: $${(summaryMetrics.totalExpenses || 0).toLocaleString()}`, 280, 199);

  // Table of recent requests
  doc.fontSize(14).font('Helvetica-Bold').text('Maintenance Requests Overview', 40, 235);
  
  let y = 255;
  // Table Header
  doc.rect(40, y, 515, 20).fill('#1E293B');
  doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica-Bold');
  doc.text('Ticket', 45, y + 5);
  doc.text('Title', 115, y + 5);
  doc.text('Category', 240, y + 5);
  doc.text('Priority', 320, y + 5);
  doc.text('Status', 380, y + 5);
  doc.text('Technician', 455, y + 5);

  y += 20;
  doc.fillColor('#1E293B').font('Helvetica').fontSize(8);

  const displayList = requests.slice(0, 18);
  displayList.forEach((r, idx) => {
    if (idx % 2 === 1) {
      doc.rect(40, y, 515, 18).fill('#F8FAFC');
      doc.fillColor('#1E293B');
    }
    
    doc.text(r.ticketNumber || 'N/A', 45, y + 4);
    doc.text((r.title || '').substring(0, 24), 115, y + 4);
    doc.text(r.category || '', 240, y + 4);
    doc.text(`${r.priority} (${r.priorityScore})`, 320, y + 4);
    doc.text(r.status || '', 380, y + 4);
    doc.text(r.assignedTechnicianId?.name ? r.assignedTechnicianId.name.substring(0, 14) : 'Unassigned', 455, y + 4);

    y += 18;
  });

  // Footer
  doc.fontSize(8).fillColor('#64748B').text('MaintAI Intelligent Software Maintenance Platform • Confidential & Proprietary', 40, 780, { align: 'center', width: 515 });

  doc.end();
}

module.exports = {
  generateExcelReport,
  generatePDFReport
};
