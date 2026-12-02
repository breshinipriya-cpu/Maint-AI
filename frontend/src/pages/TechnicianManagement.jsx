import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Wrench, 
  Star, 
  Clock, 
  CheckCircle2, 
  Plus, 
  Search, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck,
  Activity
} from 'lucide-react';
import { apiClient } from '../api/client';

export default function TechnicianManagement({ onNavigate }) {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  
  // Add modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skills, setSkills] = useState('Electrical, HVAC');
  const [baseLocation, setBaseLocation] = useState('Main Operations Hub');
  const [certificationLevel, setCertificationLevel] = useState('Senior');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTechnicians();
  }, [statusFilter]);

  const fetchTechnicians = async () => {
    try {
      setLoading(true);
      const url = statusFilter !== 'all' ? `/technicians?status=${statusFilter}` : '/technicians';
      const res = await apiClient.get(url);
      if (res.success) {
        setTechnicians(res.technicians || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async (tech, newStatus) => {
    try {
      await apiClient.put(`/technicians/${tech._id}`, { availabilityStatus: newStatus });
      fetchTechnicians();
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const handleAddTechnician = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const skillList = skills.split(',').map(s => s.trim()).filter(Boolean);
      await apiClient.post('/technicians', {
        name,
        email,
        phone,
        skills: skillList,
        baseLocation,
        certificationLevel
      });
      setAddModalOpen(false);
      setName('');
      setEmail('');
      fetchTechnicians();
    } catch (err) {
      alert('Failed to add technician: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTechs = technicians.filter(t => {
    if (!search) return true;
    const q = search.toLowerCase();
    return t.name.toLowerCase().includes(q) || (t.skills || []).some(s => s.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
              MODULE 2: WORKFORCE DISPATCH
            </span>
            <span className="text-xs text-slate-400">• Intelligent Skill Matching</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Technician Roster & Capacity</h1>
          <p className="text-xs text-slate-500">
            Manage field specialists, monitor active workload queues, and verify certification levels.
          </p>
        </div>

        <button
          onClick={() => setAddModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          Add Technician
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by name or skills (e.g. HVAC, Electrical)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-500">Status:</span>
          {['all', 'available', 'busy', 'on_leave'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Technician Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTechs.map(tech => {
          const load = tech.currentWorkload || 0;
          const max = tech.maxCapacity || 5;
          const ratio = Math.min(100, Math.round((load / max) * 100));

          return (
            <div 
              key={tech._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-blue-500/20">
                    {tech.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm leading-tight">{tech.name}</h3>
                    <p className="text-[11px] text-blue-600 font-semibold">{tech.certificationLevel}</p>
                    <div className="flex items-center gap-1 text-[11px] text-amber-600 font-bold mt-0.5">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{tech.rating?.toFixed(1) || '5.0'}</span>
                      <span className="text-slate-400 font-normal">({tech.completedTasksCount || 0} jobs)</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                    tech.availabilityStatus === 'available'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : tech.availabilityStatus === 'busy'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}>
                    {tech.availabilityStatus?.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Workload Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600">Workload Capacity</span>
                  <span className={ratio > 80 ? 'text-rose-600 font-mono font-bold' : 'text-slate-800 font-mono'}>
                    {load} / {max} orders
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      ratio > 80 ? 'bg-rose-500' : ratio > 50 ? 'bg-amber-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>

              {/* Skills Tags */}
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1.5">Specializations</span>
                <div className="flex flex-wrap gap-1">
                  {(tech.skills || []).map((sk, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] rounded font-medium border border-slate-200">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Contact & Location info */}
              <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{tech.baseLocation || 'Central Operations'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{tech.email}</span>
                </div>
              </div>

              {/* Status Switcher Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Quick Status:</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleToggleAvailability(tech, 'available')}
                    className={`px-2 py-1 rounded text-[11px] font-bold ${
                      tech.availabilityStatus === 'available'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    On-Duty
                  </button>
                  <button
                    onClick={() => handleToggleAvailability(tech, 'busy')}
                    className={`px-2 py-1 rounded text-[11px] font-bold ${
                      tech.availabilityStatus === 'busy'
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Busy
                  </button>
                  <button
                    onClick={() => handleToggleAvailability(tech, 'on_leave')}
                    className={`px-2 py-1 rounded text-[11px] font-bold ${
                      tech.availabilityStatus === 'on_leave'
                        ? 'bg-slate-700 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Leave
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Add Technician Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900 mb-1">Add New Technician</h3>
            <p className="text-xs text-slate-500 mb-4">Register a maintenance technician for automated dispatch.</p>

            <form onSubmit={handleAddTechnician} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Robert Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="robert@maintai.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Specializations (Comma separated)</label>
                <input
                  type="text"
                  placeholder="HVAC, Plumbing, Electrical"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Certification</label>
                  <select
                    value={certificationLevel}
                    onChange={(e) => setCertificationLevel(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="Master">Master</option>
                    <option value="Senior">Senior</option>
                    <option value="Certified Specialist">Specialist</option>
                    <option value="Apprentice">Apprentice</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Base Location</label>
                  <input
                    type="text"
                    value={baseLocation}
                    onChange={(e) => setBaseLocation(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm"
                >
                  {submitting ? 'Saving...' : 'Add Technician'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
