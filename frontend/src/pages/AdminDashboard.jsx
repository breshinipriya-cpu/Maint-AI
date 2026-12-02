import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Users, 
  DollarSign, 
  FileText, 
  Calendar as CalendarIcon, 
  ArrowUpRight,
  ShieldAlert,
  Flame,
  Wrench,
  Download
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  AreaChart, 
  Area, 
  Legend 
} from 'recharts';
import { apiClient } from '../api/client';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import SLACountdown from '../components/SLACountdown';

const PRIORITY_COLORS = {
  Critical: '#E11D48',
  High: '#F59E0B',
  Medium: '#3B82F6',
  Low: '#94A3B8'
};

export default function AdminDashboard({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/analytics/metrics');
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Failed to load admin metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const blob = await apiClient.request('/analytics/export-excel', { responseType: 'blob' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `MaintAI_Executive_Report_${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export Excel report: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500">Aggregating MaintAI Enterprise Telemetry...</p>
        </div>
      </div>
    );
  }

  const { metrics = {}, charts = {}, recentRequests = [], upcomingSchedules = [] } = data || {};

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-mono text-[11px] font-bold border border-blue-400/30">
              EXECUTIVE COMMAND CENTER
            </span>
            <span className="text-xs text-slate-400">• Real-Time Telemetry</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Facilities & Maintenance Overview</h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Intelligent prioritization engine, predictive delay risk detection, and automated technician workload dispatch.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('/submit-request')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5"
          >
            + New Maintenance Request
          </button>
          <button
            onClick={handleExportExcel}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            {exporting ? 'Generating...' : 'Export Excel'}
          </button>
        </div>
      </div>

      {/* KPI Cards Row (8 stats) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Total Requests */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Requests</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{metrics.totalRequests || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Logged in system</p>
        </div>

        {/* Critical Requests */}
        <div className="bg-rose-50/70 p-4 rounded-xl border border-rose-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-rose-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Critical Priority</span>
            <Flame className="w-4 h-4 text-rose-600 animate-pulse" />
          </div>
          <div className="text-2xl font-extrabold text-rose-950 flex items-center gap-2">
            {metrics.criticalRequests || 0}
            {metrics.criticalRequests > 0 && (
              <span className="text-[10px] bg-rose-600 text-white font-bold px-2 py-0.5 rounded-full">Urgent</span>
            )}
          </div>
          <p className="text-[11px] text-rose-700 mt-1 font-medium">Immediate response SLA</p>
        </div>

        {/* Pending Approval / Assignment */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Action</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{metrics.pendingRequests || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Submitted / awaiting triage</p>
        </div>

        {/* In Progress */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">In Progress</span>
            <Wrench className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{metrics.inProgressRequests || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Actively being serviced</p>
        </div>

        {/* Completed */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{metrics.completedRequests || 0}</div>
          <p className="text-[11px] text-emerald-600 mt-1 font-medium">Verified & resolved</p>
        </div>

        {/* Overdue / Delay Risk */}
        <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-amber-800 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Overdue / SLA Risk</span>
            <AlertCircle className="w-4 h-4 text-amber-600 animate-bounce" />
          </div>
          <div className="text-2xl font-extrabold text-amber-950">{metrics.overdueRequests || 0}</div>
          <p className="text-[11px] text-amber-700 mt-1 font-medium">Predictive bottleneck alerts</p>
        </div>

        {/* Avg Resolution Time */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Avg Resolution</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{metrics.avgResolutionHours} hrs</div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Across all categories</p>
        </div>

        {/* Technician Availability */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Tech Bandwidth</span>
            <Users className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">{metrics.technicianAvailability}</div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">Available for dispatch</p>
        </div>

      </div>

      {/* Row 2: Charts (Priority Donut & Monthly Trends) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Priority Distribution (4 Cols) */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-sm text-slate-900">Priority Distribution</h3>
              <span className="text-xs text-slate-400">Smart Engine</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">Classified via 5-factor severity & safety algorithm</p>
          </div>

          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.priorityChartData || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {(charts.priorityChartData || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name] || '#94A3B8'} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} requests`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center pointer-events-none">
              <span className="text-xl font-extrabold text-slate-800">{metrics.totalRequests}</span>
              <p className="text-[10px] text-slate-400 font-medium">Tickets</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-slate-100 text-xs">
            {(charts.priorityChartData || []).map(p => (
              <div key={p.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PRIORITY_COLORS[p.name] }} />
                <span className="text-slate-600 font-medium">{p.name}:</span>
                <span className="font-bold text-slate-900 ml-auto">{p.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Request Trends (8 Cols) */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Monthly Request & Resolution Throughput</h3>
              <p className="text-xs text-slate-500 mt-0.5">Submitted volume vs successfully completed work orders</p>
            </div>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
              Operations Cadence
            </span>
          </div>

          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyTrends || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSub" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Area type="monotone" dataKey="submitted" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorSub)" name="Requests Logged" />
                <Area type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorComp)" name="Resolved & Closed" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Row 3: Technician Performance & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Technician Performance (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Technician Capacity & Completed Tasks</h3>
              <p className="text-xs text-slate-500">Active assigned load vs lifetime completed orders</p>
            </div>
            <button 
              onClick={() => onNavigate('/technicians')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              Roster View <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.technicianPerformance || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="active" fill="#3B82F6" name="Active Assigned" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="#10B981" name="Completed Tasks" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Category-Wise Distribution</h3>
              <p className="text-xs text-slate-500">Incident breakdown across facilities infrastructure</p>
            </div>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.categoryChartData || []} layout="vertical" margin={{ top: 10, right: 20, left: 30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" stroke="#94A3B8" fontSize={10} />
                <YAxis type="category" dataKey="category" stroke="#64748B" fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" fill="#1E293B" radius={[0, 4, 4, 0]} name="Tickets" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Row 4: Recent Requests Table & Upcoming Schedules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recent Requests Table (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Recent Maintenance Requests</h3>
              <p className="text-xs text-slate-500">Live operational dispatch queue with SLA monitoring</p>
            </div>
            <button
              onClick={() => onNavigate('/requests')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              View All ({metrics.totalRequests}) <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3">Ticket #</th>
                  <th className="px-4 py-3">Title & Location</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Technician</th>
                  <th className="px-4 py-3">SLA Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {recentRequests.map(r => (
                  <tr 
                    key={r._id} 
                    onClick={() => onNavigate(`/requests/${r._id}`)}
                    className="hover:bg-blue-50/40 cursor-pointer transition"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                      {r.ticketNumber}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="font-bold text-slate-900 truncate">{r.title}</div>
                      <div className="text-[11px] text-slate-400 truncate">{r.building} • {r.location}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <PriorityBadge priority={r.priority} score={r.priorityScore} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-800">
                      {r.assignedTechnicianId?.name || <span className="text-slate-400 italic">Unassigned</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <SLACountdown 
                        deadline={r.scheduling?.slaDeadline} 
                        createdAt={r.createdAt}
                        isCompleted={r.status === 'Completed'}
                        compact={true}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Scheduled Maintenance (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-900">Upcoming Schedule</h3>
              </div>
              <button
                onClick={() => onNavigate('/calendar')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                Calendar View
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">Confirmed maintenance windows and dispatches</p>

            <div className="space-y-3">
              {upcomingSchedules.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No upcoming maintenance scheduled.</p>
              ) : (
                upcomingSchedules.map(s => (
                  <div key={s._id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                      <span className="truncate">{s.title}</span>
                      <span className="text-[10px] text-blue-600 font-mono font-bold bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 shrink-0">
                        {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span>Tech: {s.technicianId?.name || 'Assigned Tech'}</span>
                      <span>{new Date(s.startTime).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Emergency conflict detection</span>
            <span className="text-emerald-600 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
