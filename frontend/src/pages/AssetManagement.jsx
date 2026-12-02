import React, { useState, useEffect } from 'react';
import { 
  Box, 
  QrCode, 
  Plus, 
  Search, 
  AlertTriangle, 
  Activity, 
  CheckCircle2, 
  TrendingDown, 
  Calendar,
  Layers,
  MapPin,
  FileText
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import QRCodeModal from '../components/QRCodeModal';

export default function AssetManagement({ onNavigate }) {
  const { role } = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [predictiveHealth, setPredictiveHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // Selected for QR modal
  const [selectedAssetForQR, setSelectedAssetForQR] = useState(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  // Add Asset modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [assetTag, setAssetTag] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('HVAC');
  const [location, setLocation] = useState('Building A, 2nd Floor');
  const [building, setBuilding] = useState('Building A');
  const [floor, setFloor] = useState('2nd Floor');
  const [room, setRoom] = useState('Room 204');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [categoryFilter, role]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const url = categoryFilter !== 'all' ? `/equipment?category=${encodeURIComponent(categoryFilter)}` : '/equipment';
      const requests = [apiClient.get(url)];
      if (role === 'admin') {
        requests.push(apiClient.get('/equipment/predictive-health').catch(() => null));
      }

      const [eqRes, healthRes] = await Promise.all(requests);

      if (eqRes?.success) setEquipment(eqRes.equipment || []);
      if (healthRes?.success) setPredictiveHealth(healthRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterAsset = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await apiClient.post('/equipment', {
        assetTag,
        name,
        category,
        location,
        building,
        floor,
        room
      });
      setAddModalOpen(false);
      setAssetTag('');
      setName('');
      fetchData();
    } catch (err) {
      alert('Failed to register asset: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAssets = equipment.filter(e => {
    if (!search) return true;
    const q = search.toLowerCase();
    return e.assetTag.toLowerCase().includes(q) || e.name.toLowerCase().includes(q) || e.location.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
              INNOVATIVE FEATURE: ASSET LIFECYCLE
            </span>
            <span className="text-xs text-slate-400">• QR Code Identification & Predictive Analytics</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Equipment & Asset Passport</h1>
          <p className="text-xs text-slate-500">
            Generate QR barcodes, track health scores, inspect recurring failure patterns, and run predictive maintenance.
          </p>
        </div>

        {role === 'admin' && (
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setAddModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              Register Asset
            </button>
          </div>
        )}
      </div>

      {/* Predictive Maintenance Analytics Highlight Banner */}
      {predictiveHealth?.equipmentAtRisk && predictiveHealth.equipmentAtRisk.length > 0 && (
        <div className="p-5 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 animate-bounce" />
            <h3 className="font-extrabold text-sm text-amber-950">
              Predictive Maintenance Alert: {predictiveHealth.equipmentAtRisk.length} Asset(s) at Degradation Risk
            </h3>
          </div>
          <p className="text-xs text-amber-900 mb-3 leading-relaxed">
            MaintAI algorithmic analysis identified frequent recurring incidents on these critical assets. Proactive overhaul recommended before catastrophic failure:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {predictiveHealth.equipmentAtRisk.map(asset => (
              <div key={asset._id} className="p-3 bg-white rounded-xl border border-amber-200 text-xs space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="font-mono text-amber-800">{asset.assetTag}</span>
                  <span className="text-rose-600 font-extrabold">{asset.calculatedHealthScore}% Health</span>
                </div>
                <h5 className="font-bold text-slate-900 truncate">{asset.name}</h5>
                <p className="text-[11px] text-slate-500">{asset.failureCount} recorded failure incidents</p>
                <div className="text-[10px] text-blue-600 font-semibold pt-1">
                  Next Inspection: {new Date(asset.nextRecommendedMaintenance).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by asset tag (e.g. EQ-SRV-303) or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['all', 'HVAC', 'Electrical', 'Hardware', 'Plumbing', 'Safety & Security'].map(c => (
            <button
              key={c}
              onClick={() => setCategoryFilter(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                categoryFilter === c
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Equipment Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3.5">Asset Tag</th>
                <th className="px-4 py-3.5">Equipment Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Operational Status</th>
                <th className="px-4 py-3.5">Health Score</th>
                <th className="px-4 py-3.5">Incidents</th>
                <th className="px-4 py-3.5 text-right">QR Identification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-4 py-10 text-center text-slate-400 font-medium">
                    Loading equipment records...
                  </td>
                </tr>
              ) : filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-4 py-10 text-center text-slate-400 font-medium">
                    No equipment assets found for the selected filter.
                  </td>
                </tr>
              ) : filteredAssets.map(eq => (
                <tr key={eq._id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                    {eq.assetTag}
                  </td>

                  <td className="px-4 py-3 font-bold text-slate-900 max-w-xs truncate">
                    {eq.name}
                  </td>

                  <td className="px-4 py-3 text-slate-600 font-medium">
                    {eq.category}
                  </td>

                  <td className="px-4 py-3 text-slate-500">
                    {eq.location}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                      eq.status === 'operational'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : eq.status === 'degraded'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        eq.status === 'operational' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`} />
                      {eq.status?.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`font-mono font-bold ${
                        eq.healthScore < 60 ? 'text-rose-600' : eq.healthScore < 80 ? 'text-amber-600' : 'text-emerald-600'
                      }`}>
                        {eq.healthScore}%
                      </span>
                      <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full ${
                            eq.healthScore < 60 ? 'bg-rose-500' : eq.healthScore < 80 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${eq.healthScore}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 font-mono font-bold text-slate-800">
                    {eq.failureCount || 0}
                  </td>

                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => {
                        setSelectedAssetForQR(eq);
                        setQrModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs shadow-sm transition"
                    >
                      <QrCode className="w-3.5 h-3.5 text-blue-400" />
                      View QR Passport
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Asset Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900 mb-1">Register Equipment Asset</h3>
            <p className="text-xs text-slate-500 mb-4">Add physical asset to the system for QR tagging & health tracking.</p>

            <form onSubmit={handleRegisterAsset} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Asset Tag</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. EQ-HVAC-109"
                    value={assetTag}
                    onChange={(e) => setAssetTag(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="HVAC">HVAC</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Software">Software</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Safety & Security">Safety & Security</option>
                    <option value="Facilities">Facilities</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Equipment Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rooftop Condenser Unit 03"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Building</label>
                  <input
                    type="text"
                    value={building}
                    onChange={(e) => setBuilding(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Floor</label>
                  <input
                    type="text"
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Room</label>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Location Details</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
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
                  {submitting ? 'Registering...' : 'Register Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      <QRCodeModal
        equipment={selectedAssetForQR}
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />

    </div>
  );
}
