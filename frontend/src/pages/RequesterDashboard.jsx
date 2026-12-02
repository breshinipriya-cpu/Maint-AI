import React, { useState, useEffect } from 'react';
import { 
  FilePlus2, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Star, 
  Wrench, 
  ChevronRight, 
  MapPin,
  Calendar,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import SLACountdown from '../components/SLACountdown';

export default function RequesterDashboard({ onNavigate }) {
  const { user } = useAuth();
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackModal, setFeedbackModal] = useState(null); // request
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const fetchMyRequests = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/requests?myRequests=true');
      if (res.success) {
        setMyRequests(res.requests || []);
      }
    } catch (err) {
      console.error('Failed to load my requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendFeedback = async () => {
    if (!feedbackModal) return;
    try {
      setSubmittingFeedback(true);
      await apiClient.post(`/requests/${feedbackModal._id}/feedback`, {
        rating,
        comment
      });
      setFeedbackModal(null);
      setComment('');
      fetchMyRequests();
    } catch (err) {
      alert('Failed to submit feedback: ' + err.message);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const activeRequests = myRequests.filter(r => r.status !== 'Completed' && r.status !== 'Rejected');
  const pastRequests = myRequests.filter(r => r.status === 'Completed' || r.status === 'Rejected');

  // Status progress helper
  const getStatusStep = (status) => {
    switch (status) {
      case 'Submitted': return 1;
      case 'Approved': return 2;
      case 'Assigned': return 3;
      case 'In Progress': return 4;
      case 'Completed': return 5;
      default: return 1;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome & Submit Hero Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-blue-700/50">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-blue-100 text-[11px] font-bold">
              REQUESTER WORKSPACE
            </span>
            <span className="text-xs text-blue-200">• {user?.department || 'Operations'}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome, {user?.name}</h1>
          <p className="text-xs text-blue-100 mt-1 max-w-lg leading-relaxed">
            Report maintenance issues, track live status milestones, communicate with assigned technicians, and rate completed resolutions.
          </p>
        </div>

        <button
          onClick={() => onNavigate('/submit-request')}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-white text-blue-900 hover:bg-blue-50 font-extrabold text-sm rounded-xl shadow-lg shadow-black/10 transition transform hover:-translate-y-0.5 shrink-0"
        >
          <FilePlus2 className="w-4 h-4 text-blue-700" />
          Submit Maintenance Request
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase mb-1">Total Submitted</div>
          <div className="text-2xl font-extrabold text-slate-900">{myRequests.length}</div>
          <p className="text-[11px] text-slate-400">Lifetime requests</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase mb-1">Active / In Flight</div>
          <div className="text-2xl font-extrabold text-blue-600">{activeRequests.length}</div>
          <p className="text-[11px] text-slate-400">Being processed</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase mb-1">Resolved & Closed</div>
          <div className="text-2xl font-extrabold text-emerald-600">{pastRequests.length}</div>
          <p className="text-[11px] text-slate-400">Successfully fixed</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase mb-1">SLA Guarantee</div>
          <div className="text-2xl font-extrabold text-slate-900">100%</div>
          <p className="text-[11px] text-slate-400">Tracked with countdown</p>
        </div>
      </div>

      {/* Active Requests with Timeline Progress */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900">Active Maintenance Requests</h3>
          <span className="text-xs text-slate-500">{activeRequests.length} in progress</span>
        </div>

        {activeRequests.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h4 className="font-bold text-sm text-slate-800">All caught up!</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You have no active maintenance tickets. If anything is broken or requires servicing, click below.
            </p>
            <button
              onClick={() => onNavigate('/submit-request')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition"
            >
              Report a Problem
            </button>
          </div>
        ) : (
          activeRequests.map(req => {
            const step = getStatusStep(req.status);
            return (
              <div 
                key={req._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-4"
              >
                
                {/* Header info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-blue-600 text-sm">{req.ticketNumber}</span>
                    <PriorityBadge priority={req.priority} score={req.priorityScore} />
                    <StatusBadge status={req.status} />
                  </div>

                  <SLACountdown 
                    deadline={req.scheduling?.slaDeadline} 
                    createdAt={req.createdAt}
                    compact={true}
                  />
                </div>

                {/* Title & Description */}
                <div>
                  <h4 
                    onClick={() => onNavigate(`/requests/${req._id}`)}
                    className="font-bold text-base text-slate-900 hover:text-blue-600 cursor-pointer transition"
                  >
                    {req.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{req.description}</p>
                </div>

                {/* Visual Lifecycle Progress Bar */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2 font-medium">
                    <span className={step >= 1 ? 'font-bold text-blue-600' : ''}>1. Submitted</span>
                    <span className={step >= 2 ? 'font-bold text-blue-600' : ''}>2. Approved</span>
                    <span className={step >= 3 ? 'font-bold text-blue-600' : ''}>3. Assigned</span>
                    <span className={step >= 4 ? 'font-bold text-blue-600' : ''}>4. In Progress</span>
                    <span className={step >= 5 ? 'font-bold text-emerald-600' : ''}>5. Completed</span>
                  </div>
                  
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                    <div 
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full transition-all duration-500" 
                      style={{ width: `${(step / 5) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Details Footer */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-4 text-slate-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {req.building} • {req.location}
                    </span>
                    {req.assignedTechnicianId && (
                      <span className="flex items-center gap-1 text-slate-800 font-semibold">
                        <Wrench className="w-3.5 h-3.5 text-blue-600" />
                        Technician: {req.assignedTechnicianId.name} ({req.assignedTechnicianId.rating}★)
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => onNavigate(`/requests/${req._id}`)}
                    className="flex items-center gap-1 font-bold text-blue-600 hover:text-blue-800 transition"
                  >
                    View Ticket Timeline <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Past Maintenance History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-bold text-base text-slate-900">Previous Maintenance History</h3>
          <p className="text-xs text-slate-500">Archive of your previously resolved requests</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Ticket #</th>
                <th className="px-4 py-3">Issue Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Resolved Date</th>
                <th className="px-4 py-3">Your Feedback</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {pastRequests.map(r => (
                <tr key={r._id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                    {r.ticketNumber}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900 max-w-xs truncate">
                    {r.title}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{r.category}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                    {r.resolution?.completionTime ? new Date(r.resolution.completionTime).toLocaleDateString() : 'Resolved'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {r.feedback?.rating ? (
                      <span className="flex items-center gap-1 font-bold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {r.feedback.rating}/5
                      </span>
                    ) : (
                      <button
                        onClick={() => setFeedbackModal(r)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 underline flex items-center gap-1"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        Rate Service
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => onNavigate(`/requests/${r._id}`)}
                      className="px-2.5 py-1 text-slate-600 hover:text-blue-600 font-semibold"
                    >
                      Details →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feedback Modal */}
      {feedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900 mb-1">
              Rate Maintenance Service
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Ticket {feedbackModal.ticketNumber}: {feedbackModal.title}
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Overall Satisfaction</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 transition transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-600 ml-2">{rating} of 5 Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Feedback Comments</label>
                <textarea
                  rows="3"
                  placeholder="How was the technician's timeliness, communication, and repair quality?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setFeedbackModal(null)}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSendFeedback}
                disabled={submittingFeedback}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm"
              >
                {submittingFeedback ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
