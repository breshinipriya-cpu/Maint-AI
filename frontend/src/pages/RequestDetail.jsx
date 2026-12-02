import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Clock, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  DollarSign, 
  Star, 
  Camera, 
  Edit3, 
  UserCheck, 
  Layers, 
  Calendar, 
  History, 
  FileText,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import SLACountdown from '../components/SLACountdown';

export default function RequestDetail({ requestId, onNavigate }) {
  const { user, role } = useAuth();
  const [request, setRequest] = useState(null);
  const [recommendedTechs, setRecommendedTechs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [newPriority, setNewPriority] = useState('High');
  const [overrideReason, setOverrideReason] = useState('');
  
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedTechId, setSelectedTechId] = useState('');
  const [scheduledStartTime, setScheduledStartTime] = useState(new Date().toISOString().slice(0, 16));
  const [estimatedHours, setEstimatedHours] = useState(2);
  const [conflictWarning, setConflictWarning] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [requestId]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(`/requests/${requestId}`);
      if (res.success && res.request) {
        setRequest(res.request);
        setRecommendedTechs(res.recommendedTechnicians || []);
        if (res.recommendedTechnicians && res.recommendedTechnicians.length > 0) {
          setSelectedTechId(res.recommendedTechnicians[0].technicianId);
        }
      }
    } catch (err) {
      console.error('Failed to load request detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOverridePriority = async () => {
    if (!overrideReason.trim()) {
      alert('Please provide an official audit reason for overriding priority.');
      return;
    }
    try {
      setSubmitting(true);
      await apiClient.put(`/requests/${requestId}/override-priority`, {
        newPriority,
        reason: overrideReason
      });
      setOverrideModalOpen(false);
      setOverrideReason('');
      fetchDetail();
    } catch (err) {
      alert('Failed to override priority: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignTechnician = async () => {
    try {
      setSubmitting(true);
      const res = await apiClient.put(`/requests/${requestId}/assign`, {
        technicianId: selectedTechId,
        scheduledStartTime,
        estimatedHours: Number(estimatedHours)
      });
      if (res.hasConflict) {
        setConflictWarning(res.conflictMessage);
      } else {
        setAssignModalOpen(false);
        setConflictWarning(null);
        fetchDetail();
      }
    } catch (err) {
      alert('Failed to assign technician: ' + err.message);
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

  if (!request) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <h3 className="font-bold text-slate-800">Request Not Found</h3>
        <button onClick={() => onNavigate('/requests')} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold">
          Back to List
        </button>
      </div>
    );
  }

  const breakdown = request.priorityBreakdown || {};

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Back button & Ticket Header Banner */}
      <div>
        <button
          onClick={() => onNavigate('/requests')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 mb-3 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Requests
        </button>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="font-mono font-extrabold text-blue-600 text-sm px-2.5 py-0.5 bg-blue-50 rounded-lg border border-blue-200">
                {request.ticketNumber}
              </span>
              <PriorityBadge priority={request.priority} score={request.priorityScore} size="lg" />
              <StatusBadge status={request.status} size="lg" />
              {request.isEmergency && (
                <span className="px-2.5 py-1 bg-rose-600 text-white text-xs font-bold rounded-full animate-pulse flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> CRITICAL EMERGENCY
                </span>
              )}
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">{request.title}</h1>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {request.building} • {request.floor} • {request.location}
              </span>
              <span>• Requester: <strong className="text-slate-800">{request.requesterId?.name || 'User'}</strong> ({request.requesterId?.department || 'Operations'})</span>
              <span>• Logged: {new Date(request.createdAt).toLocaleString()}</span>
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {role === 'admin' && (
              <>
                <button
                  onClick={() => setOverrideModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                  Override Priority
                </button>
                <button
                  onClick={() => setAssignModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  <UserCheck className="w-4 h-4" />
                  {request.assignedTechnicianId ? 'Reassign Tech' : 'Assign Technician'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (8 cols): Description, Smart Priority Breakdown, Repair Evidence */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Issue Description */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Problem Description</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {request.description}
            </p>

            {/* Linked Equipment Info */}
            {request.equipmentId && (
              <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Linked Physical Asset</div>
                  <h4 className="font-bold text-slate-900 text-sm">{request.equipmentId.name}</h4>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{request.equipmentId.assetTag} • Health: {request.equipmentId.healthScore}%</p>
                </div>
                <button
                  onClick={() => onNavigate('/assets')}
                  className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg"
                >
                  Asset Passport →
                </button>
              </div>
            )}
          </div>

          {/* Smart Priority Engine Deep Dive Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Smart Priority Engine Telemetry</h3>
                <p className="text-xs text-slate-500">Transparent algorithmic calculation based on 5 weighted factors</p>
              </div>
              <span className="font-mono text-sm font-extrabold px-3 py-1 bg-blue-50 text-blue-700 rounded-lg border border-blue-200">
                Score: {request.priorityScore}/100
              </span>
            </div>

            {/* 5 Factor Breakdown Progress Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              
              <div className="space-y-1">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Problem Severity (25% Weight)</span>
                  <span className="font-mono">{breakdown.severityScore || 50}/100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-rose-500 h-2 rounded-full" style={{ width: `${breakdown.severityScore || 50}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Safety Impact (25% Weight)</span>
                  <span className="font-mono">{breakdown.safetyImpactScore || 10}/100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${breakdown.safetyImpactScore || 10}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Affected Users Scope (20% Weight)</span>
                  <span className="font-mono">{breakdown.affectedUsersScore || 25}/100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${breakdown.affectedUsersScore || 25}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Operational Impact (15% Weight)</span>
                  <span className="font-mono">{breakdown.operationalImpactScore || 30}/100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${breakdown.operationalImpactScore || 30}%` }} />
                </div>
              </div>

            </div>

            {/* AI Explanation Callout */}
            <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200 text-xs text-blue-950 space-y-1">
              <span className="font-bold text-blue-800 uppercase text-[10px] tracking-wider block">Algorithmic Justification:</span>
              <p className="leading-relaxed">
                {breakdown.explanation || `Assessed as ${request.priority} priority with a ${request.scheduling?.slaHours || 24}-hour resolution target.`}
              </p>
            </div>

            {/* Priority Override Audit notice if overridden */}
            {request.priorityOverride?.isOverridden && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900">
                <span className="font-bold block mb-0.5">Admin Priority Override Notice:</span>
                Original priority was <strong className="font-mono">{request.priorityOverride.originalPriority}</strong> ({request.priorityOverride.originalScore}).
                Overridden reason: "{request.priorityOverride.reason}".
              </div>
            )}
          </div>

          {/* Before & After Repair Evidence Gallery */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Before & After Repair Verification</h3>
                <p className="text-xs text-slate-500">Quality verification photographic evidence uploaded by technician</p>
              </div>
              <Camera className="w-4 h-4 text-slate-400" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Before */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-600 block">Initial Reported Condition:</span>
                {request.resolution?.beforeImages && request.resolution.beforeImages.length > 0 ? (
                  <img 
                    src={request.resolution.beforeImages[0]} 
                    alt="Before Repair" 
                    className="w-full h-44 object-cover rounded-xl border border-slate-200 shadow-inner"
                  />
                ) : (
                  <div className="w-full h-44 bg-slate-100 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                    No initial photograph attached
                  </div>
                )}
              </div>

              {/* After */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-emerald-700 block">Verified Completed Repair:</span>
                {request.resolution?.afterImages && request.resolution.afterImages.length > 0 ? (
                  <img 
                    src={request.resolution.afterImages[0]} 
                    alt="After Repair" 
                    className="w-full h-44 object-cover rounded-xl border border-emerald-300 shadow-inner"
                  />
                ) : (
                  <div className="w-full h-44 bg-slate-100 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                    Awaiting technician resolution verification
                  </div>
                )}
              </div>
            </div>

            {request.resolution?.actionsTaken && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <span className="font-bold text-slate-700">Root Cause:</span> <span className="text-slate-600">{request.resolution.rootCause || 'N/A'}</span>
                <div>
                  <span className="font-bold text-slate-700">Actions Taken:</span> <span className="text-slate-600">{request.resolution.actionsTaken}</span>
                </div>
              </div>
            )}
          </div>

          {/* Maintenance Cost Tracking */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Maintenance Expense & Cost Tracking</h3>
                <p className="text-xs text-slate-500">Itemized labor hours and replacement spare parts</p>
              </div>
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Labor Cost</span>
                <div className="text-lg font-extrabold text-slate-800 mt-1">
                  ${request.costTracking?.laborCost || 0}
                </div>
                <span className="text-[10px] text-slate-500">
                  {request.costTracking?.laborHours || 0} hrs @ ${request.costTracking?.laborHourlyRate || 50}/hr
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Spare Parts</span>
                <div className="text-lg font-extrabold text-slate-800 mt-1">
                  ${request.costTracking?.totalPartsCost || 0}
                </div>
                <span className="text-[10px] text-slate-500">
                  {request.costTracking?.parts?.length || 0} item(s) logged
                </span>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950">
                <span className="text-[10px] text-emerald-700 uppercase font-bold">Total Expense</span>
                <div className="text-lg font-extrabold text-emerald-800 mt-1">
                  ${request.costTracking?.totalCost || 0}
                </div>
                <span className="text-[10px] text-emerald-600 font-semibold">Accounted</span>
              </div>
            </div>
          </div>

          {/* Chronological Audit Trail */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-sm text-slate-900">Chronological Audit Trail</h3>
            </div>

            <div className="relative border-l-2 border-slate-200 ml-3 pl-4 space-y-4 text-xs">
              {(request.auditTrail || []).map((audit, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span>{audit.action}</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      {new Date(audit.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">{audit.details}</p>
                  <span className="text-[10px] text-slate-400 font-medium">By {audit.performedBy} ({audit.role})</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (4 cols): SLA Countdown, Assigned Tech, Recommended Techs, Feedback */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* SLA Countdown Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <SLACountdown 
              deadline={request.scheduling?.slaDeadline} 
              createdAt={request.createdAt}
              isCompleted={request.status === 'Completed'}
            />
          </div>

          {/* Assigned Technician Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-slate-900">Assigned Technician</h4>
              <Wrench className="w-4 h-4 text-blue-600" />
            </div>

            {request.assignedTechnicianId ? (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center shrink-0">
                    {request.assignedTechnicianId.name?.charAt(0) || 'T'}
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900">{request.assignedTechnicianId.name}</h5>
                    <p className="text-[11px] text-slate-500 font-medium">{request.assignedTechnicianId.email}</p>
                  </div>
                </div>

                <div className="flex justify-between pt-2 border-t border-slate-200 text-slate-600">
                  <span>Rating: <strong className="text-amber-600">{request.assignedTechnicianId.rating}★</strong></span>
                  <span>Active Load: <strong>{request.assignedTechnicianId.currentWorkload} orders</strong></span>
                </div>

                {request.technicianMatchDetails?.reason && (
                  <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200 italic">
                    "{request.technicianMatchDetails.reason}"
                  </p>
                )}
              </div>
            ) : (
              <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-400">
                No technician assigned yet.
                {role === 'admin' && (
                  <button
                    onClick={() => setAssignModalOpen(true)}
                    className="mt-2 block w-full py-1.5 bg-blue-600 text-white font-bold rounded-lg text-xs"
                  >
                    Assign Now
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Intelligent Technician Matching Recommendations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900">AI Match Recommendations</h4>
                <p className="text-[11px] text-slate-500">MCDA algorithmic suitability ranking</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              {recommendedTechs.slice(0, 3).map((match, i) => (
                <div key={i} className="p-3 bg-slate-50 hover:bg-blue-50/50 rounded-xl border border-slate-200 transition space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{match.name}</span>
                    <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {match.matchScore}% Match
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">{match.reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback & Satisfaction Card */}
          {request.feedback && (
            <div className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-950">Requester Satisfaction</span>
                <span className="flex items-center gap-1 font-bold text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {request.feedback.rating}/5
                </span>
              </div>
              <p className="text-slate-700 italic">"{request.feedback.comment}"</p>
              <span className="text-[10px] text-slate-400 block">Submitted {new Date(request.feedback.submittedAt).toLocaleDateString()}</span>
            </div>
          )}

        </div>

      </div>

      {/* Admin Priority Override Modal */}
      {overrideModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900 mb-1">
              Admin Priority Override: {request.ticketNumber}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Override the Smart Priority Engine's calculated score with mandatory audit logging.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">New Priority Classification</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold"
                >
                  <option value="Critical">Critical (SLA: 4 hrs, Score: 95)</option>
                  <option value="High">High (SLA: 12 hrs, Score: 75)</option>
                  <option value="Medium">Medium (SLA: 36 hrs, Score: 50)</option>
                  <option value="Low">Low (SLA: 72 hrs, Score: 25)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Override Reason (Audit Requirement) <span className="text-rose-500">*</span></label>
                <textarea
                  rows="3"
                  required
                  placeholder="e.g. VIP executive visit scheduled; customer contractual SLA penalty..."
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setOverrideModalOpen(false)}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleOverridePriority}
                disabled={submitting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
              >
                {submitting ? 'Applying...' : 'Confirm Audit Override'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Technician Modal */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900 mb-1">
              Dispatch Technician: {request.ticketNumber}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Select technician and schedule maintenance window.
            </p>

            {conflictWarning && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{conflictWarning}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Recommended Technicians</label>
                <select
                  value={selectedTechId}
                  onChange={(e) => setSelectedTechId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
                >
                  {recommendedTechs.map(t => (
                    <option key={t.technicianId} value={t.technicianId}>
                      {t.name} ({t.matchScore}% Match) • Workload: {t.breakdown?.workloadScore}%
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Scheduled Start Time</label>
                  <input
                    type="datetime-local"
                    value={scheduledStartTime}
                    onChange={(e) => setScheduledStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Estimated Duration (Hours)</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => { setAssignModalOpen(false); setConflictWarning(null); }}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignTechnician}
                disabled={submitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
              >
                {submitting ? 'Confirming...' : 'Confirm Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
