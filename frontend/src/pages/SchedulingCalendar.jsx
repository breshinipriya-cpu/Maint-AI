import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  AlertTriangle, 
  CheckCircle2, 
  User, 
  Wrench,
  X
} from 'lucide-react';
import { apiClient } from '../api/client';

export default function SchedulingCalendar({ onNavigate }) {
  const [schedules, setSchedules] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTech, setSelectedTech] = useState('all');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Reschedule / Create modal
  const [modalOpen, setModalOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [techId, setTechId] = useState('');
  const [startTime, setStartTime] = useState(new Date().toISOString().slice(0, 16));
  const [endTime, setEndTime] = useState(new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 16));
  const [conflictWarning, setConflictWarning] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSchedules();
  }, [selectedTech]);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const url = selectedTech !== 'all' ? `/schedules?technicianId=${selectedTech}` : '/schedules';
      const [schedRes, techRes] = await Promise.all([
        apiClient.get(url),
        apiClient.get('/technicians')
      ]);

      if (schedRes.success) setSchedules(schedRes.schedules || []);
      if (techRes.success) {
        setTechnicians(techRes.technicians || []);
        if (techRes.technicians?.length > 0 && !techId) {
          setTechId(techRes.technicians[0]._id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await apiClient.post('/schedules', {
        title: eventTitle,
        technicianId: techId,
        startTime,
        endTime
      });

      if (res.hasConflict) {
        setConflictWarning(res.conflictMessage);
      } else {
        setModalOpen(false);
        setConflictWarning(null);
        setEventTitle('');
        fetchSchedules();
      }
    } catch (err) {
      alert('Failed to create schedule: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const numDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
              MODULE 2: MAINTENANCE CALENDAR
            </span>
            <span className="text-xs text-slate-400">• Conflict Detection Active</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Scheduling Calendar</h1>
          <p className="text-xs text-slate-500">
            Interactive schedule viewer, technician assignment slots, and automated overlap collision avoidance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            Add Maintenance Slot
          </button>
        </div>
      </div>

      {/* Calendar Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-base font-extrabold text-slate-900 w-44 text-center">
            {monthNames[month]} {year}
          </h2>
          <button
            onClick={nextMonth}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Filter by Technician */}
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-500">Filter Specialist:</span>
          <select
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-xl font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Technicians</option>
            {technicians.map(t => (
              <option key={t._id} value={t._id}>{t.name} ({t.availabilityStatus})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Day Headers */}
        <div className="grid grid-cols-7 bg-slate-900 text-white text-[11px] font-bold text-center py-2.5 uppercase tracking-wider">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Days cells */}
        <div className="grid grid-cols-7 border-t border-slate-200 divide-x divide-y divide-slate-100 min-h-[500px]">
          {/* Empty cells before startDay */}
          {Array.from({ length: startDay }).map((_, idx) => (
            <div key={`empty-${idx}`} className="bg-slate-50/50 p-2 min-h-[90px]" />
          ))}

          {/* Actual days */}
          {Array.from({ length: numDays }).map((_, idx) => {
            const dayNumber = idx + 1;
            const thisDayDate = new Date(year, month, dayNumber);
            const isToday = new Date().toDateString() === thisDayDate.toDateString();

            // Find events matching this day
            const dayEvents = schedules.filter(s => {
              const d = new Date(s.startTime);
              return d.getFullYear() === year && d.getMonth() === month && d.getDate() === dayNumber;
            });

            return (
              <div 
                key={`day-${dayNumber}`} 
                className={`p-2 min-h-[90px] flex flex-col justify-between transition ${
                  isToday ? 'bg-blue-50/40 ring-1 ring-inset ring-blue-500/30' : 'hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded-full ${
                    isToday ? 'bg-blue-600 text-white' : 'text-slate-700'
                  }`}>
                    {dayNumber}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] text-slate-400 font-semibold">
                      {dayEvents.length} slot(s)
                    </span>
                  )}
                </div>

                {/* Event Pills */}
                <div className="space-y-1 flex-1 overflow-y-auto max-h-24">
                  {dayEvents.map(ev => (
                    <div
                      key={ev._id}
                      onClick={() => {
                        if (ev.requestId?._id) onNavigate(`/requests/${ev.requestId._id}`);
                      }}
                      className={`p-1.5 rounded-lg text-[10px] font-semibold cursor-pointer border transition truncate ${
                        ev.conflictDetected
                          ? 'bg-rose-50 border-rose-300 text-rose-800'
                          : ev.status === 'in_progress'
                            ? 'bg-blue-50 border-blue-300 text-blue-800'
                            : 'bg-slate-100 border-slate-200 text-slate-800'
                      }`}
                      title={`${ev.title} (${ev.technicianId?.name})`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate">{ev.title}</span>
                        {ev.conflictDetected && (
                          <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                        )}
                      </div>
                      <div className="text-[9px] text-slate-500 font-mono">
                        {new Date(ev.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {ev.technicianId?.name?.split(' ')[0]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Schedule Slot Creation Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900 mb-1">Schedule Maintenance Activity</h3>
            <p className="text-xs text-slate-500 mb-4">
              Allocate a maintenance window with real-time overlap collision detection.
            </p>

            {conflictWarning && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 mb-3 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Collision Detected:</span>
                  {conflictWarning}
                </div>
              </div>
            )}

            <form onSubmit={handleCreateSchedule} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Activity Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cleanroom AHU Calibration"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Technician</label>
                <select
                  value={techId}
                  onChange={(e) => setTechId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {technicians.map(t => (
                    <option key={t._id} value={t._id}>{t.name} ({t.availabilityStatus})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">End Time</label>
                  <input
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => { setModalOpen(false); setConflictWarning(null); }}
                  className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm"
                >
                  {submitting ? 'Checking collisions...' : 'Confirm Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
