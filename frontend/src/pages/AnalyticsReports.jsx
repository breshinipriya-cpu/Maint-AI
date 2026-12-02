import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  TrendingUp, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  Legend 
} from 'recharts';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { apiClient } from '../api/client';

export default function AnalyticsReports({ onNavigate }) {
  const [metricsData, setMetricsData] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exportingType, setExportingType] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [metricsRes, reqRes] = await Promise.all([
        apiClient.get('/analytics/metrics'),
        apiClient.get('/requests')
      ]);

      if (metricsRes.success) setMetricsData(metricsRes);
      if (reqRes.success) setRequests(reqRes.requests || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Client-side instant Excel Export using SheetJS
  const handleExportExcel = () => {
    try {
      setExportingType('excel');
      const rows = requests.map(r => ({
        'Ticket #': r.ticketNumber,
        'Title': r.title,
        'Category': r.category,
        'Priority': r.priority,
        'Priority Score': r.priorityScore,
        'Status': r.status,
        'Location': `${r.building} - ${r.location}`,
        'Technician': r.assignedTechnicianId?.name || 'Unassigned',
        'Total Cost ($)': r.costTracking?.totalCost || 0,
        'Created At': new Date(r.createdAt).toLocaleString(),
        'Completed At': r.resolution?.completionTime ? new Date(r.resolution.completionTime).toLocaleString() : 'N/A'
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Maintenance Log');
      XLSX.writeFile(workbook, `MaintAI_Maintenance_Report_${Date.now()}.xlsx`);
    } catch (err) {
      alert('Export failed: ' + err.message);
    } finally {
      setExportingType(null);
    }
  };

  // Client-side instant PDF Export using jsPDF + AutoTable
  const handleExportPDF = () => {
    try {
      setExportingType('pdf');
      const doc = new jsPDF('p', 'pt', 'a4');

      // Title & Branding
      doc.setFillColor(15, 23, 42); // Navy
      doc.rect(40, 40, 515, 60, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('MaintAI – Maintenance & Scheduling Executive Report', 55, 70);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated: ${new Date().toLocaleString()} | Enterprise Operations`, 55, 88);

      // Executive Metrics Summary
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Operational Summary Metrics', 40, 130);

      doc.autoTable({
        startY: 140,
        margin: { left: 40, right: 40 },
        head: [['Metric', 'Value', 'Metric', 'Value']],
        body: [
          ['Total Requests', String(metricsData?.metrics?.totalRequests || requests.length), 'Critical Requests', String(metricsData?.metrics?.criticalRequests || 0)],
          ['In Progress', String(metricsData?.metrics?.inProgressRequests || 0), 'Completed', String(metricsData?.metrics?.completedRequests || 0)],
          ['Avg Resolution Time', `${metricsData?.metrics?.avgResolutionHours || '3.6'} hrs`, 'Total Cost Tracked', `$${(metricsData?.metrics?.totalExpenses || 0).toLocaleString()}`],
          ['Overdue / SLA Risk', String(metricsData?.metrics?.overdueRequests || 0), 'Tech Availability', String(metricsData?.metrics?.technicianAvailability || 'N/A')]
        ],
        theme: 'striped',
        headStyles: { fillColor: [30, 41, 59] },
        styles: { fontSize: 9 }
      });

      // Requests Table
      const finalY = doc.lastAutoTable.finalY || 240;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Detailed Maintenance Work Orders', 40, finalY + 25);

      const tableRows = requests.map(r => [
        r.ticketNumber,
        r.title.substring(0, 26),
        r.category,
        `${r.priority} (${r.priorityScore})`,
        r.status,
        r.assignedTechnicianId?.name ? r.assignedTechnicianId.name.substring(0, 15) : 'Unassigned',
        `$${r.costTracking?.totalCost || 0}`
      ]);

      doc.autoTable({
        startY: finalY + 35,
        margin: { left: 40, right: 40 },
        head: [['Ticket #', 'Title', 'Category', 'Priority', 'Status', 'Technician', 'Cost']],
        body: tableRows,
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42] },
        styles: { fontSize: 8 }
      });

      doc.save(`MaintAI_Executive_Report_${Date.now()}.pdf`);
    } catch (err) {
      alert('PDF generation failed: ' + err.message);
    } finally {
      setExportingType(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { metrics = {}, charts = {} } = metricsData || {};

  return (
    <div className="space-y-6">
      
      {/* Header with Export Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
              MODULE 3 & 7: ANALYTICAL INTELLIGENCE
            </span>
            <span className="text-xs text-slate-400">• PDF & Excel Exports</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Analytics & Report Center</h1>
          <p className="text-xs text-slate-500">
            Export comprehensive maintenance logs, analyze cost drivers, and evaluate SLA compliance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportPDF}
            disabled={exportingType === 'pdf'}
            className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
          >
            <FileText className="w-4 h-4" />
            {exportingType === 'pdf' ? 'Generating PDF...' : 'Download PDF Report'}
          </button>

          <button
            onClick={handleExportExcel}
            disabled={exportingType === 'excel'}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {exportingType === 'excel' ? 'Exporting...' : 'Export Excel Data'}
          </button>
        </div>
      </div>

      {/* Financial & Efficiency Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Total Maintenance Spend</span>
          <div className="text-2xl font-extrabold text-slate-900">
            ${(metrics.totalExpenses || 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Labor + replacement parts</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Average Turnaround</span>
          <div className="text-2xl font-extrabold text-blue-600">
            {metrics.avgResolutionHours} Hours
          </div>
          <p className="text-[11px] text-slate-400 mt-1">From intake to verified fix</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Resolution Rate</span>
          <div className="text-2xl font-extrabold text-emerald-600">
            {metrics.totalRequests > 0 ? Math.round(((metrics.completedRequests || 0) / metrics.totalRequests) * 100) : 0}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Successfully fulfilled</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-400 font-bold uppercase block mb-1">SLA Health Score</span>
          <div className="text-2xl font-extrabold text-indigo-600">
            {metrics.totalRequests > 0 ? Math.max(0, 100 - Math.round(((metrics.overdueRequests || 0) / metrics.totalRequests) * 100)) : 100}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">On-time SLA compliance</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Category Breakdown (6 Cols) */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-1">Category Maintenance Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Request counts partitioned by operational trade</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.categoryChartData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} name="Tickets Logged" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Technician Completed Tasks (6 Cols) */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-1">Technician Output & Lifetime Resolution</h3>
          <p className="text-xs text-slate-500 mb-4">Performance ranking of verified resolved jobs</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.technicianPerformance || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="completed" fill="#10B981" radius={[4, 4, 0, 0]} name="Completed Work Orders" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Comprehensive Report Preview Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Maintenance Financial & Activity Audit Log</h3>
            <p className="text-xs text-slate-500">Live dataset included in exported reports</p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
            {requests.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Ticket</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Labor Cost</th>
                <th className="px-4 py-3">Parts Cost</th>
                <th className="px-4 py-3">Total Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {requests.map(r => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-bold text-blue-600">{r.ticketNumber}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900 max-w-xs truncate">{r.title}</td>
                  <td className="px-4 py-3 text-slate-600">{r.category}</td>
                  <td className="px-4 py-3">{r.priority}</td>
                  <td className="px-4 py-3">{r.status}</td>
                  <td className="px-4 py-3 font-mono">${r.costTracking?.laborCost || 0}</td>
                  <td className="px-4 py-3 font-mono">${r.costTracking?.totalPartsCost || 0}</td>
                  <td className="px-4 py-3 font-mono font-bold text-emerald-700">${r.costTracking?.totalCost || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
