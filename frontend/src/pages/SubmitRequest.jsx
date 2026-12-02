import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  AlertTriangle, 
  Upload, 
  QrCode, 
  Info, 
  CheckCircle, 
  ShieldAlert, 
  MapPin, 
  Box, 
  X,
  Send,
  Zap,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiClient } from '../api/client';
import QRCodeModal from '../components/QRCodeModal';
import PriorityBadge from '../components/PriorityBadge';

export default function SubmitRequest({ onNavigate }) {
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electrical');
  const [building, setBuilding] = useState('Building A');
  const [floor, setFloor] = useState('1st Floor');
  const [room, setRoom] = useState('Room 101');
  const [location, setLocation] = useState('East Wing Facility Corridor');
  const [equipmentList, setEquipmentList] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [images, setImages] = useState([]);

  // Priority factors
  const [problemSeverity, setProblemSeverity] = useState('medium');
  const [safetyImpact, setSafetyImpact] = useState('none');
  const [affectedUsers, setAffectedUsers] = useState('single');
  const [operationalImpact, setOperationalImpact] = useState('minor');
  const [urgency, setUrgency] = useState('moderate');

  // AI Assistant & Duplication states
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  // Load equipment
  useEffect(() => {
    async function loadEquipment() {
      try {
        const res = await apiClient.get('/equipment');
        if (res.success) setEquipmentList(res.equipment || []);
      } catch (err) {
        console.error(err);
      }
    }
    loadEquipment();
  }, []);

  // Debounced AI Triage analysis
  useEffect(() => {
    if (description.length < 8 && title.length < 5) {
      setAiSuggestions(null);
      setDuplicateWarning(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        // AI triage
        const res = await apiClient.post('/requests/ai-triage', { title, description });
        if (res.success && res.analysis) {
          setAiSuggestions(res.analysis);
        }

        // Duplicate check
        const dupRes = await apiClient.post('/requests/check-duplicate', {
          title,
          description,
          category,
          building,
          floor,
          room,
          location,
          equipmentId: selectedEquipment?._id
        });
        if (dupRes.success && dupRes.isSuspectedDuplicate) {
          setDuplicateWarning(dupRes);
        } else {
          setDuplicateWarning(null);
        }
      } catch (err) {
        console.warn('AI analysis debounce error:', err);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [title, description, category, selectedEquipment, building, room]);

  const handleApplyAiCategory = () => {
    if (aiSuggestions?.recommendedCategory) {
      setCategory(aiSuggestions.recommendedCategory);
    }
    if (aiSuggestions?.predictedFactors) {
      const p = aiSuggestions.predictedFactors;
      if (p.problemSeverity) setProblemSeverity(p.problemSeverity);
      if (p.safetyImpact) setSafetyImpact(p.safetyImpact);
      if (p.urgency) setUrgency(p.urgency);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !location) {
      alert('Please fill out all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await apiClient.post('/requests', {
        title,
        description,
        category,
        location,
        building,
        floor,
        room,
        equipmentId: selectedEquipment?._id || null,
        initialImages: images,
        problemSeverity,
        safetyImpact,
        affectedUsers,
        operationalImpact,
        urgency,
        autoAssign: true
      });

      if (res.success && res.request) {
        setSubmittedTicket(res.request);
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      alert('Failed to submit request: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedTicket) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle className="w-10 h-10" />
        </div>

        <div>
          <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full font-mono font-bold text-xs border border-blue-200">
            {submittedTicket.ticketNumber}
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-2">Request Successfully Submitted</h2>
          <p className="text-xs text-slate-500 mt-1">
            Classified via Smart Priority Engine and entered into the dispatch queue.
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Assigned Priority:</span>
            <PriorityBadge priority={submittedTicket.priority} score={submittedTicket.priorityScore} />
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Standard Resolution SLA:</span>
            <span className="font-bold text-slate-800">{submittedTicket.scheduling?.slaHours || 24} Hours</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Dispatch Status:</span>
            <span className="font-bold text-blue-600">{submittedTicket.status}</span>
          </div>
          {submittedTicket.assignedTechnicianId && (
            <div className="flex justify-between">
              <span className="text-slate-500">Assigned Technician:</span>
              <span className="font-bold text-slate-800">Assigned via MCDA Matching</span>
            </div>
          )}
          <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600 italic">
            "{submittedTicket.priorityBreakdown?.explanation}"
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => onNavigate(`/requests/${submittedTicket._id}`)}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Track Request Timeline →
          </button>
          <button
            onClick={() => {
              setSubmittedTicket(null);
              setTitle('');
              setDescription('');
              setImages([]);
            }}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[11px]">
            MODULE 1: REQUEST INTAKE
          </span>
          <span className="text-xs text-slate-400">• Smart AI Prioritization</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Submit Maintenance Request</h1>
        <p className="text-xs text-slate-500">
          Our Smart Priority Engine calculates urgency, impact, and safety risks in real time.
        </p>
      </div>

      {/* Duplicate Warning Alert if detected */}
      {duplicateWarning && (
        <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl flex items-start gap-3 animate-fade-in text-xs text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-bold text-sm text-amber-950">
              Potential Duplicate Request Detected ({duplicateWarning.similarityScore}% Match)
            </h4>
            <p className="mt-0.5 text-amber-800">
              {duplicateWarning.matchDetails}. Ticket <strong className="font-mono">{duplicateWarning.duplicateOfTicketNumber}</strong> is already open for this asset/location.
            </p>
          </div>
          {duplicateWarning.duplicateTicketId && (
            <button
              onClick={() => onNavigate(`/requests/${duplicateWarning.duplicateTicketId}`)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shrink-0 transition"
            >
              View Existing
            </button>
          )}
        </div>
      )}

      {/* 2-Column Form Layout: Left Form (7 cols), Right AI Assistant & Priority preview (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Form Inputs (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Issue Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Server Room 102 Air Conditioning Thermostat Failure"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                Detailed Description <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">AI monitors text for safety keywords</span>
            </div>
            <textarea
              rows="4"
              required
              placeholder="Provide symptoms, noises, physical damage, error codes, and operational consequences..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition leading-relaxed"
            />
          </div>

          {/* Category & Equipment Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="HVAC">HVAC (Heating & Cooling)</option>
                <option value="Electrical">Electrical & Power</option>
                <option value="Hardware">IT Hardware & Datacenter</option>
                <option value="Software">Software & Network</option>
                <option value="Plumbing">Plumbing & Water</option>
                <option value="Safety & Security">Safety & Security</option>
                <option value="Facilities">Structural / Facilities</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">Link Equipment</label>
                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  className="text-[11px] text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"
                >
                  <QrCode className="w-3 h-3" />
                  Scan QR
                </button>
              </div>
              <select
                value={selectedEquipment?._id || ''}
                onChange={(e) => {
                  const eq = equipmentList.find(item => item._id === e.target.value);
                  setSelectedEquipment(eq || null);
                  if (eq) {
                    setBuilding(eq.building || building);
                    setFloor(eq.floor || floor);
                    setRoom(eq.room || room);
                    setLocation(eq.location || location);
                    if (eq.category) setCategory(eq.category);
                  }
                }}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">No specific asset (General location)</option>
                {equipmentList.map(eq => (
                  <option key={eq._id} value={eq._id}>
                    {eq.assetTag} - {eq.name} ({eq.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location Hierarchy */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Building</label>
              <input
                type="text"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Floor</label>
              <input
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Room / Zone</label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Location Details</label>
            <input
              type="text"
              required
              placeholder="e.g. East Wing Datacenter Server Bay 4"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Multi-Factor Priority Inputs */}
          <div className="pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
              Smart Engine Evaluation Factors:
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Problem Severity</label>
                <select
                  value={problemSeverity}
                  onChange={(e) => setProblemSeverity(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="critical">Critical (Catastrophic failure)</option>
                  <option value="high">High (Major impairment)</option>
                  <option value="medium">Medium (Moderate defect)</option>
                  <option value="low">Low (Minor cosmetic issue)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Safety Impact</label>
                <select
                  value={safetyImpact}
                  onChange={(e) => setSafetyImpact(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="hazard">Hazardous (Shock, Fire, Spill)</option>
                  <option value="high">High (Injury risk present)</option>
                  <option value="moderate">Moderate (Ergonomic / minor trip)</option>
                  <option value="none">None (Zero physical risk)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Affected Users Blast Radius</label>
                <select
                  value={affectedUsers}
                  onChange={(e) => setAffectedUsers(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="organization">Entire Organization (Campus-wide)</option>
                  <option value="department">Entire Department / Wing</option>
                  <option value="multiple">Multiple Team Members</option>
                  <option value="single">Single Individual</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Operational Disruption</label>
                <select
                  value={operationalImpact}
                  onChange={(e) => setOperationalImpact(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="shutdown">Total Production Shutdown</option>
                  <option value="severely_degraded">Severely Degraded Workflow</option>
                  <option value="minor">Minor Inconvenience</option>
                  <option value="none">No Operational Interruption</option>
                </select>
              </div>
            </div>
          </div>

          {/* Photo Upload Section */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Defect Photographs & Evidence
            </label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition border border-dashed border-slate-300">
                <Upload className="w-4 h-4 text-slate-500" />
                Upload Images
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-slate-400">PNG, JPG up to 10MB each</span>
            </div>

            {images.length > 0 && (
              <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-300 shrink-0">
                    <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-0.5 right-0.5 p-0.5 bg-rose-600 text-white rounded-full"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Running Priority Engine & Dispatching...' : 'Submit Maintenance Request'}
          </button>

        </div>

        {/* Right Side: AI Assistant & Real-time Priority Preview (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* AI Maintenance Assistant Card */}
          <div className="bg-gradient-to-b from-blue-900 to-slate-900 text-white p-5 rounded-2xl shadow-xl border border-blue-800/40 relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center border border-blue-400/30">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm">AI Maintenance Assistant</h3>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-400/20 text-blue-200">
                Rule-Based NLP
              </span>
            </div>

            {aiSuggestions ? (
              <div className="space-y-3 text-xs animate-fade-in">
                <div className="p-3 bg-white/10 rounded-xl border border-white/10">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-300">Suggested Category:</span>
                    <span className="font-bold text-blue-200">{aiSuggestions.recommendedCategory}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>NLP Confidence:</span>
                    <span className="font-mono text-emerald-300">{aiSuggestions.confidence}% match</span>
                  </div>
                  {aiSuggestions.recommendedCategory !== category && (
                    <button
                      type="button"
                      onClick={handleApplyAiCategory}
                      className="mt-2 w-full py-1.5 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-lg text-xs transition"
                    >
                      Apply AI Recommendation
                    </button>
                  )}
                </div>

                <div>
                  <h5 className="font-bold text-blue-200 mb-1.5 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    Immediate Troubleshooting / Safety Steps:
                  </h5>
                  <ul className="space-y-1 text-slate-300 text-[11px] pl-1">
                    {(aiSuggestions.troubleshootingSteps || []).map((step, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                        <span className="text-blue-400 font-bold">•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-slate-400 text-xs">
                <HelpCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p>Type your title and description on the left.</p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  The local NLP model will automatically classify category, recommend priority, and provide safety triage steps.
                </p>
              </div>
            )}
          </div>

          {/* Real-time Priority Preview Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-slate-900">Live Priority Preview</h4>
              <span className="text-[11px] text-slate-400 font-mono">5-Factor Algorithm</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Calculated Priority:</span>
                <PriorityBadge 
                  priority={problemSeverity === 'critical' || safetyImpact === 'hazard' ? 'Critical' : 'Medium'} 
                  score={problemSeverity === 'critical' ? 92 : 55} 
                />
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200 text-[11px]">
                <div className="flex justify-between text-slate-500">
                  <span>Problem Severity (25%):</span>
                  <span className="font-semibold capitalize text-slate-800">{problemSeverity}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Safety Impact (25%):</span>
                  <span className="font-semibold capitalize text-slate-800">{safetyImpact}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Affected Users (20%):</span>
                  <span className="font-semibold capitalize text-slate-800">{affectedUsers}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Operational Impact (15%):</span>
                  <span className="font-semibold capitalize text-slate-800">{operationalImpact}</span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed italic">
              Administrators have audit-logged authority to override priority scores in the request detail view.
            </p>
          </div>

        </div>

      </div>

      {/* QR Code Scanner / Picker Modal */}
      <QRCodeModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        onSelectEquipment={(eq) => {
          setSelectedEquipment(eq);
          setBuilding(eq.building || building);
          setFloor(eq.floor || floor);
          setRoom(eq.room || room);
          setLocation(eq.location || location);
          if (eq.category) setCategory(eq.category);
        }}
      />

    </div>
  );
}
