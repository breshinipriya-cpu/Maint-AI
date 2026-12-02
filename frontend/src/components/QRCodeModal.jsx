import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Printer, QrCode, Search, CheckCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import { apiClient } from '../api/client';

export default function QRCodeModal({ equipment, isOpen, onClose, onSelectEquipment }) {
  const [activeTab, setActiveTab] = useState('view'); // 'view' or 'scan'
  const [scanInput, setScanInput] = useState('');
  const [scannedAsset, setScannedAsset] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleSimulateScan = async (e) => {
    e?.preventDefault();
    if (!scanInput.trim()) return;
    setScanning(true);
    setScanError('');
    setScannedAsset(null);

    try {
      const data = await apiClient.get(`/equipment/scan/${scanInput.trim()}`);
      if (data.success && data.equipment) {
        setScannedAsset(data.equipment);
      } else {
        setScanError(`Asset tag "${scanInput}" not found in database.`);
      }
    } catch (err) {
      setScanError(err.message || 'Scan lookup failed');
    } finally {
      setScanning(false);
    }
  };

  const currentPayload = equipment ? (
    equipment.qrCodeData || JSON.stringify({
      assetTag: equipment.assetTag,
      name: equipment.name,
      category: equipment.category,
      location: equipment.location
    })
  ) : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-lg">Equipment QR Code & Asset Passport</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6">
          <button
            onClick={() => setActiveTab('view')}
            className={`py-3 px-4 font-medium text-sm border-b-2 transition ${
              activeTab === 'view'
                ? 'border-blue-600 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            View / Print QR Code
          </button>
          <button
            onClick={() => setActiveTab('scan')}
            className={`py-3 px-4 font-medium text-sm border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'scan'
                ? 'border-blue-600 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Search className="w-4 h-4" />
            Simulate QR Scanner
          </button>
        </div>

        {/* Tab 1: View QR Code */}
        {activeTab === 'view' && (
          <div className="p-6 text-center">
            {equipment ? (
              <>
                <div className="inline-block p-4 bg-white border-2 border-dashed border-slate-300 rounded-xl shadow-inner mb-4">
                  <QRCodeSVG
                    value={currentPayload}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>

                <div className="text-center mb-6">
                  <span className="inline-block px-3 py-1 bg-blue-50 text-blue-800 font-mono font-bold text-sm rounded-md border border-blue-200 mb-1">
                    {equipment.assetTag}
                  </span>
                  <h4 className="text-base font-bold text-slate-900">{equipment.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{equipment.category} • {equipment.location}</p>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left text-xs text-slate-600 space-y-1 mb-6">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Health Index:</span>
                    <span className="font-semibold text-emerald-600">{equipment.healthScore || 95}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className="font-semibold capitalize text-slate-800">{equipment.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Past Failures:</span>
                    <span className="font-semibold text-slate-800">{equipment.failureCount || 0} incidents</span>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition"
                  >
                    <Printer className="w-4 h-4" />
                    Print Asset Tag
                  </button>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500 py-8">Select an equipment item to generate its QR code.</p>
            )}
          </div>
        )}

        {/* Tab 2: Simulate Scanner */}
        {activeTab === 'scan' && (
          <div className="p-6">
            <p className="text-sm text-slate-600 mb-4">
              Simulate scanning a physical QR code asset tag. Enter or select an asset tag to inspect its live equipment passport:
            </p>

            <form onSubmit={handleSimulateScan} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="e.g. EQ-SRV-303, EQ-ELEC-202"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value.toUpperCase())}
                className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={scanning}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50"
              >
                {scanning ? 'Scanning...' : 'Scan Tag'}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5 mb-4">
              <span className="text-xs text-slate-400 self-center">Quick tags:</span>
              {['EQ-SRV-303', 'EQ-ELEC-202', 'EQ-HVAC-106', 'EQ-PLMB-404', 'EQ-SEC-505'].map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => { setScanInput(tag); }}
                  className="px-2 py-0.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded text-xs font-mono border border-slate-200 transition"
                >
                  {tag}
                </button>
              ))}
            </div>

            {scanError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg mb-4">
                {scanError}
              </div>
            )}

            {scannedAsset && (
              <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-xl animate-fade-in text-sm">
                <div className="flex items-start gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      {scannedAsset.assetTag}
                    </span>
                    <h5 className="font-bold text-slate-900 mt-1">{scannedAsset.name}</h5>
                    <p className="text-xs text-slate-500">{scannedAsset.category} • {scannedAsset.location}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3 text-xs bg-white p-2.5 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-400">Health Index:</span>
                    <p className="font-bold text-slate-800">{scannedAsset.healthScore}%</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Operational Status:</span>
                    <p className="font-bold capitalize text-slate-800">{scannedAsset.status}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Total Incident Count:</span>
                    <p className="font-bold text-slate-800">{scannedAsset.failureCount || 0}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Building / Room:</span>
                    <p className="font-bold text-slate-800">{scannedAsset.building} {scannedAsset.room}</p>
                  </div>
                </div>

                {onSelectEquipment && (
                  <button
                    onClick={() => {
                      onSelectEquipment(scannedAsset);
                      onClose();
                    }}
                    className="w-full mt-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium text-xs transition"
                  >
                    Select this Asset for Maintenance Request
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
