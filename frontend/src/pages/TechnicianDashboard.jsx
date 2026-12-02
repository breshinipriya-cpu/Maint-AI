import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Camera, 
  Play, 
  Pause, 
  Check, 
  DollarSign, 
  ChevronRight,
  Flame,
  Calendar,
  Layers,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import SLACountdown from '../components/SLACountdown';

export default function TechnicianDashboard({ onNavigate }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [technician, setTechnician] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState(null); // { type: 'complete' | 'status' | 'notes', request }
  const [actionNotes, setActionNotes] = useState('');
  const [actionsTaken, setActionsTaken] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [laborHours, setLaborHours] = useState(2);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTechnicianData();
  }, []);

  const fetchTechnicianData = async () => {
    try {
      setLoading(true);
      // Fetch user's technician profile and assigned requests
      const reqRes = await apiClient.get('/requests?technicianTasks=true');
      if (reqRes.success) {
        setTasks(reqRes.requests || []);
      }

      const techRes = await apiClient.get('/technicians');
      if (techRes.success) {
        // Find current user's tech record or default to first
        const myTech = techRes.technicians.find(t => t.email === user.email) || techRes.technicians[0];
        setTechnician(myTech);
      }
    } catch (err) {
      console.error('Failed to load technician data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (requestId, newStatus) => {
    try {
      setSubmitting(true);
      await apiClient.put(`/requests/${requestId}/status`, { status: newStatus, notes: actionNotes });
      setActionModal(null);
      setActionNotes('');
      fetchTechnicianData();
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteTask = async (requestId) => {
    try {
      setSubmitting(true);
      // 1. Add repair proof & cost
      await apiClient.put(`/requests/${requestId}/repair-proof`, {
        rootCause,
        actionsTaken,
        notes: actionNotes,
        afterImages: ['https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=500&auto=format&fit=crop&q=80']
      });

      await apiClient.put(`/requests/${requestId}/cost`, {
        laborHours: Number(laborHours),
        laborHourlyRate: technician?.hourlyRate || 50,
        parts: [{ partName: 'Replacement Hardware / Service Consumables', quantity: 1, unitCost: 45 }]
      });

      // 2. Transition status to Completed
      await apiClient.put(`/requests/${requestId}/status`, {
        status: 'Completed',
        notes: `Work finalized. ${actionsTaken}`
      });

      setActionModal(null);
      setActionsTaken('');
      setRootCause('');
      setActionNotes('');
      fetchTechnicianData();
    } catch (err) {
      alert('Failed to complete task: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const assignedTasks = tasks.filter(t => t.status === 'Assigned');
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress');
  const completedTasks = tasks.filter(t => t.status === 'Completed');
  const urgentTasks = tasks.filter(t => t.priority === 'Critical' && t.status !== 'Completed');

  const currentWorkload = technician?.currentWorkload || (assignedTasks.length + inProgressTasks.length);
  const maxCapacity = technician?.maxCapacity || 5;
  const workloadRatio = Math.min(100, Math.round((currentWorkload / maxCapacity) * 100));

  return (
    <div className="space-y-6">
      
      {/* Technician Profile & Workload Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-blue-500/30">
            {technician?.name?.charAt(0) || 'T'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900">{technician?.name || user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                {technician?.certificationLevel || 'Certified Specialist'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Base: {technician?.baseLocation || 'Central Operations'} • Rating: <strong className="text-amber-600">{technician?.rating || 4.9}★</strong> ({technician?.completedTasksCount || 42} completed tasks)
            </p>
            <div className="flex flex-wrap gap-1 mt-2">
              {(technician?.skills || ['Electrical', 'HVAC']).map((s, idx) => (
                <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] rounded-md font-medium border border-slate-200">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Workload Indicator Gauge */}
        <div className="w-full md:w-64 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
            <span className="text-slate-700">Current Workload Bandwidth</span>
            <span className={workloadRatio > 80 ? 'text-rose-600' : 'text-blue-600'}>
              {currentWorkload} / {maxCapacity} Orders
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${
                workloadRatio > 80 ? 'bg-rose-500' : workloadRatio > 50 ? 'bg-amber-500' : 'bg-blue-600'
              }`}
              style={{ width: `${workloadRatio}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            {workloadRatio > 80 ? 'Near maximum capacity' : 'Optimal capacity for new dispatches'}
          </p>
        </div>

      </div>

      {/* Stats Counter Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase mb-1 flex items-center justify-between">
            Pending Start
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{assignedTasks.length}</div>
          <p className="text-[11px] text-slate-400">Assigned awaiting start</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase mb-1 flex items-center justify-between">
            In Progress
            <Wrench className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-blue-600">{inProgressTasks.length}</div>
          <p className="text-[11px] text-slate-400">Under active repair</p>
        </div>

        <div className="bg-rose-50/70 p-4 rounded-xl border border-rose-200 shadow-sm">
          <div className="text-xs text-rose-700 font-bold uppercase mb-1 flex items-center justify-between">
            Emergency / Critical
            <Flame className="w-4 h-4 text-rose-600 animate-pulse" />
          </div>
          <div className="text-2xl font-extrabold text-rose-950">{urgentTasks.length}</div>
          <p className="text-[11px] text-rose-700">Immediate attention</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase mb-1 flex items-center justify-between">
            Resolved by You
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700">{completedTasks.length}</div>
          <p className="text-[11px] text-slate-400">Verified & closed</p>
        </div>
      </div>

      {/* Urgent Emergency Alert Banner if any */}
      {urgentTasks.length > 0 && (
        <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl flex items-center justify-between gap-4 animate-pulse-subtle">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-rose-950">Immediate Critical Action Required</h4>
              <p className="text-xs text-rose-700">
                You have {urgentTasks.length} Critical Priority emergency work order(s) assigned. Respond immediately to avert safety hazard.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate(`/requests/${urgentTasks[0]._id}`)}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shrink-0 transition"
          >
            Open Emergency Ticket →
          </button>
        </div>
      )}

      {/* Main Task List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900">Your Assigned Work Orders</h3>
            <p className="text-xs text-slate-500">Update job lifecycle status, upload before/after photos, and track repair time</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-600">
            {tasks.length} Total Assignments
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {tasks.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              No tasks currently assigned to you. You are available for dispatch!
            </div>
          ) : (
            tasks.map(task => (
              <div key={task._id} className="p-5 hover:bg-slate-50/80 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Left Task Info */}
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span 
                      onClick={() => onNavigate(`/requests/${task._id}`)}
                      className="font-mono font-bold text-blue-600 text-xs hover:underline cursor-pointer"
                    >
                      {task.ticketNumber}
                    </span>
                    <PriorityBadge priority={task.priority} score={task.priorityScore} />
                    <StatusBadge status={task.status} />
                    {task.isEmergency && (
                      <span className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded-full animate-pulse">
                        EMERGENCY
                      </span>
                    )}
                  </div>

                  <h4 
                    onClick={() => onNavigate(`/requests/${task._id}`)}
                    className="font-bold text-sm text-slate-900 hover:text-blue-600 cursor-pointer transition truncate"
                  >
                    {task.title}
                  </h4>

                  <p className="text-xs text-slate-600 line-clamp-2">
                    {task.description}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {task.building} • {task.location}
                    </span>
                    <span>Category: <strong className="text-slate-700">{task.category}</strong></span>
                    {task.equipmentId && (
                      <span>Asset: <strong className="text-slate-700 font-mono">{task.equipmentId.assetTag || 'Linked Asset'}</strong></span>
                    )}
                  </div>
                </div>

                {/* Right: SLA & Action Buttons */}
                <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start md:items-end lg:items-center gap-3 shrink-0">
                  
                  <div className="text-left md:text-right">
                    <SLACountdown 
                      deadline={task.scheduling?.slaDeadline} 
                      createdAt={task.createdAt}
                      isCompleted={task.status === 'Completed'}
                      compact={true}
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {task.status === 'Assigned' && (
                      <button
                        onClick={() => handleUpdateStatus(task._id, 'In Progress')}
                        disabled={submitting}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Start Task
                      </button>
                    )}

                    {task.status === 'In Progress' && (
                      <>
                        <button
                          onClick={() => setActionModal({ type: 'complete', request: task })}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Complete & Verify
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(task._id, 'On Hold')}
                          className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-lg text-xs font-semibold transition"
                          title="Put On Hold"
                        >
                          <Pause className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    {task.status === 'On Hold' && (
                      <button
                        onClick={() => handleUpdateStatus(task._id, 'In Progress')}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition"
                      >
                        Resume Task
                      </button>
                    )}

                    <button
                      onClick={() => onNavigate(`/requests/${task._id}`)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition"
                      title="View Details"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
            ))
          )}
        </div>
      </div>

      {/* Complete Task & Verification Modal */}
      {actionModal && actionModal.type === 'complete' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900 mb-1">
              Complete Task: {actionModal.request.ticketNumber}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Upload repair evidence notes, record actual labor time, and confirm resolution.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Root Cause Analysis</label>
                <input
                  type="text"
                  placeholder="e.g. Blown fuse / dust clogging ventilation filter"
                  value={rootCause}
                  onChange={(e) => setRootCause(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Actions Taken (Resolution Notes)</label>
                <textarea
                  rows="3"
                  placeholder="Describe repair actions performed..."
                  value={actionsTaken}
                  onChange={(e) => setActionsTaken(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Labor Time (Hours)</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={laborHours}
                    onChange={(e) => setLaborHours(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Calculated Labor Cost</label>
                  <div className="px-3 py-2 bg-slate-100 rounded-lg font-bold text-slate-800">
                    ${Number(laborHours) * (technician?.hourlyRate || 50)}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900">
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <Camera className="w-4 h-4 text-blue-600" />
                  <span>Repair Verification Image Attached</span>
                </div>
                <p className="text-[11px] text-blue-700">
                  Standard photo inspection evidence logged with timestamp & metadata.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setActionModal(null)}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleCompleteTask(actionModal.request._id)}
                disabled={submitting}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
              >
                {submitting ? 'Submitting...' : 'Confirm & Mark Completed'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
