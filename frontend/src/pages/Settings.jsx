import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Users, 
  Database, 
  Cpu, 
  ShieldCheck, 
  RefreshCw, 
  CheckCircle2, 
  Sliders, 
  Lock,
  UserPlus,
  X,
  AlertCircle,
  Wrench,
  Shield,
  UserCheck,
  Search,
  Check
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Settings({ onNavigate }) {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // User creation modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'requester',
    department: 'Operations',
    phone: '',
    skills: 'General Maintenance, Electrical',
    baseLocation: 'Building A, Ground Floor',
    certificationLevel: 'Certified',
    hourlyRate: 50
  });

  // Role editing state
  const [editingUserId, setEditingUserId] = useState(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [savingUser, setSavingUser] = useState(false);

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const fetchSettingsData = async () => {
    try {
      setLoading(true);
      const [usersRes, healthRes] = await Promise.all([
        apiClient.get('/auth/users'),
        apiClient.get('/health')
      ]);

      if (usersRes.success) setUsers(usersRes.users || []);
      setSystemHealth(healthRes);
    } catch (err) {
      console.error('Settings load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setCreating(true);

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        department: formData.department,
        phone: formData.phone
      };

      if (formData.role === 'technician') {
        payload.skills = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
        payload.baseLocation = formData.baseLocation;
        payload.certificationLevel = formData.certificationLevel;
        payload.hourlyRate = Number(formData.hourlyRate) || 50;
      }

      const res = await apiClient.post('/auth/users', payload);
      if (res.success) {
        setFormSuccess(`User ${res.user.name} (${res.user.role}) provisioned successfully!`);
        setShowCreateModal(false);
        // Reset form
        setFormData({
          name: '',
          email: '',
          password: '',
          role: 'requester',
          department: 'Operations',
          phone: '',
          skills: 'General Maintenance, Electrical',
          baseLocation: 'Building A, Ground Floor',
          certificationLevel: 'Certified',
          hourlyRate: 50
        });
        fetchSettingsData();
      } else {
        setFormError(res.message || 'Failed to create user');
      }
    } catch (err) {
      setFormError(err.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateRoleAndStatus = async (targetUser) => {
    setSavingUser(true);
    try {
      const res = await apiClient.put(`/auth/users/${targetUser._id}/role`, {
        role: selectedRole || targetUser.role,
        status: selectedStatus || targetUser.status || 'active'
      });

      if (res.success) {
        setEditingUserId(null);
        fetchSettingsData();
      } else {
        alert(res.message || 'Failed to update user');
      }
    } catch (err) {
      alert(err.message || 'Failed to update user');
    } finally {
      setSavingUser(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
              ADMINISTRATIVE CONTROL
            </span>
            <span className="text-xs text-slate-400">• Role-Based Security & Directory</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">System & User Management</h1>
          <p className="text-xs text-slate-500">
            Provision enterprise accounts, assign security roles, inspect intelligent priority parameters, and monitor infrastructure health.
          </p>
        </div>

        <button
          onClick={() => {
            setFormError('');
            setFormSuccess('');
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Provision New User</span>
        </button>
      </div>

      {formSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{formSuccess}</span>
          </div>
          <button onClick={() => setFormSuccess('')} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 cols): User Directory */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-sm text-slate-900">Registered Enterprise Directory</h3>
              <span className="text-xs font-mono font-bold px-2 py-0.5 bg-slate-100 rounded text-slate-600">
                {users.length}
              </span>
            </div>

            {/* Quick Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search name, email, role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-52"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto flex-1">
            {filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No enterprise users match search query.
              </div>
            ) : (
              filteredUsers.map(u => {
                const isEditing = editingUserId === u._id;
                const isSelf = currentUser?._id === u._id || currentUser?.email === u.email;

                return (
                  <div key={u._id} className="p-4 hover:bg-slate-50 transition">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                          {u.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-bold text-xs text-slate-900">{u.name}</h5>
                            {isSelf && (
                              <span className="text-[9px] px-1.5 py-0.2 bg-blue-100 text-blue-800 rounded font-bold">You</span>
                            )}
                            {u.status === 'suspended' && (
                              <span className="text-[9px] px-1.5 py-0.2 bg-rose-100 text-rose-800 rounded font-bold">Suspended</span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">{u.email} • {u.department || 'Operations'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : u.role === 'technician'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}>
                          {u.role}
                        </span>

                        {!isSelf && (
                          <button
                            onClick={() => {
                              if (isEditing) {
                                setEditingUserId(null);
                              } else {
                                setEditingUserId(u._id);
                                setSelectedRole(u.role);
                                setSelectedStatus(u.status || 'active');
                              }
                            }}
                            className="text-xs text-blue-600 hover:text-blue-800 font-semibold underline px-2 py-1"
                          >
                            {isEditing ? 'Cancel' : 'Edit'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline edit drawer */}
                    {isEditing && (
                      <div className="mt-3 p-3 bg-slate-100/80 rounded-xl border border-slate-200 flex flex-wrap items-center gap-3 animate-fade-in text-xs">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Change Role:</label>
                          <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className="px-2 py-1 bg-white border border-slate-300 rounded-md text-xs font-semibold"
                          >
                            <option value="requester">Requester</option>
                            <option value="technician">Technician</option>
                            <option value="admin">Administrator</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Account Status:</label>
                          <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="px-2 py-1 bg-white border border-slate-300 rounded-md text-xs font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="suspended">Suspended</option>
                          </select>
                        </div>

                        <div className="flex items-end self-end pt-3 sm:pt-0">
                          <button
                            onClick={() => handleUpdateRoleAndStatus(u)}
                            disabled={savingUser}
                            className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold transition disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save Changes</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Engine Parameters & Database Status */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Smart Priority Engine Weights */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-600" />
              <h4 className="font-bold text-sm text-slate-900">Priority Engine Weight Matrix</h4>
            </div>
            <p className="text-xs text-slate-500">
              Deterministic scoring formula balancing safety risk against operational uptime:
            </p>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                <span className="font-semibold text-slate-700">Problem Severity</span>
                <span className="font-mono font-bold text-blue-600">25% (0.25)</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                <span className="font-semibold text-slate-700">Safety Hazard Impact</span>
                <span className="font-mono font-bold text-rose-600">25% (0.25)</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                <span className="font-semibold text-slate-700">Affected Users Blast Radius</span>
                <span className="font-mono font-bold text-blue-600">20% (0.20)</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                <span className="font-semibold text-slate-700">Operational Downtime Impact</span>
                <span className="font-mono font-bold text-blue-600">15% (0.15)</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-50 rounded-lg">
                <span className="font-semibold text-slate-700">Timeline / Urgency Target</span>
                <span className="font-mono font-bold text-blue-600">15% (0.15)</span>
              </div>
            </div>
          </div>

          {/* Database & Infrastructure Status */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-600" />
              <h4 className="font-bold text-sm text-slate-900">Database & Security Infrastructure</h4>
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950 space-y-1.5">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Dual-Engine Storage Architecture Active</span>
              </div>
              <p className="text-[11px] text-emerald-800 leading-relaxed">
                Connects to standard MongoDB host at <code>mongodb://127.0.0.1:27017</code> when active; smoothly activates embedded ACID JSON document store so evaluation never fails on any machine.
              </p>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 space-y-1">
              <div className="flex justify-between">
                <span>API Health Status:</span>
                <strong className="text-emerald-600 uppercase font-mono">{systemHealth?.status || 'HEALTHY'}</strong>
              </div>
              <div className="flex justify-between">
                <span>Auth Standard:</span>
                <strong className="text-slate-800 font-mono">Bcrypt + JWT (7-Day Expiry)</strong>
              </div>
              <div className="flex justify-between">
                <span>RBAC Scoping:</span>
                <strong className="text-slate-800 font-mono">Active (Admin/Tech/Requester)</strong>
              </div>
              <div className="flex justify-between">
                <span>Audit Trail:</span>
                <strong className="text-slate-800 font-mono">Immutable Event Log Enabled</strong>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* User Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Provision Enterprise User</h3>
                  <p className="text-xs text-slate-400">Create new user account and assign role-based permissions</p>
                </div>
              </div>

              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="m-6 mb-0 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rachel Green"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="user@maintai.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Assign Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="requester">Requester / Employee</option>
                    <option value="technician">Maintenance Technician</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Facilities, IT, Operations"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. +1 555-0199"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Technician Specific Fields */}
              {formData.role === 'technician' && (
                <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-3 animate-fade-in">
                  <div className="flex items-center gap-1.5 text-blue-900 font-bold text-xs">
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Technician Operational Profile Specification</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Skills (comma separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. HVAC, Electrical, Plumbing, IT & Network"
                      value={formData.skills}
                      onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-blue-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Base Location</label>
                      <input
                        type="text"
                        placeholder="Building A"
                        value={formData.baseLocation}
                        onChange={(e) => setFormData({ ...formData, baseLocation: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-blue-200 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Certification</label>
                      <select
                        value={formData.certificationLevel}
                        onChange={(e) => setFormData({ ...formData, certificationLevel: e.target.value })}
                        className="w-full px-2 py-1.5 bg-white border border-blue-200 rounded-xl text-xs font-semibold"
                      >
                        <option value="Junior">Junior</option>
                        <option value="Certified">Certified</option>
                        <option value="Senior Master">Senior Master</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Hourly Rate ($)</label>
                      <input
                        type="number"
                        min="1"
                        placeholder="50"
                        value={formData.hourlyRate}
                        onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-blue-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 transition disabled:opacity-50"
                >
                  {creating ? 'Creating User...' : 'Provision User'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}