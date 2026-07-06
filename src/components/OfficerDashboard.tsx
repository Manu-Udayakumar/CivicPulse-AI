import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Play, Check, Send, UserCheck, Calendar, EyeOff, RefreshCw, Layers } from 'lucide-react';
import { Complaint, ComplaintSeverity, ComplaintStatus, User } from '../types';

interface OfficerDashboardProps {
  currentUser: User;
  complaints: Complaint[];
  onUpdateStatus: (complaintId: string, status: ComplaintStatus, assignedTo?: string, notes?: string) => void;
}

export default function OfficerDashboard({
  currentUser,
  complaints,
  onUpdateStatus,
}: OfficerDashboardProps) {
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [progressNotes, setProgressNotes] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [isUploadingFixedPhoto, setIsUploadingFixedPhoto] = useState(false);
  const [fixedPhotoPreset, setFixedPhotoPreset] = useState<string | null>(null);

  // Filter complaints assigned to this officer or unassigned
  const activeComplaints = complaints; // Show all for full admin visibility in prototype

  // Stats calculators
  const stats = {
    total: activeComplaints.length,
    pending: activeComplaints.filter(c => c.status === ComplaintStatus.PENDING).length,
    working: activeComplaints.filter(c => c.status === ComplaintStatus.WORKING).length,
    verification: activeComplaints.filter(c => c.status === ComplaintStatus.VERIFICATION).length,
    resolved: activeComplaints.filter(c => c.status === ComplaintStatus.RESOLVED).length,
  };

  const getSeverityStyle = (sev: ComplaintSeverity) => {
    switch (sev) {
      case ComplaintSeverity.CRITICAL: return 'bg-red-50 text-red-600 border-red-100';
      case ComplaintSeverity.HIGH: return 'bg-orange-50 text-orange-600 border-orange-100';
      case ComplaintSeverity.MEDIUM: return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-blue-50 text-blue-600 border-blue-100';
    }
  };

  const handleKanbanMove = (c: Complaint, targetStatus: ComplaintStatus, notes?: string) => {
    onUpdateStatus(c.id, targetStatus, currentUser.name, notes || `Officer updated status to ${targetStatus}`);
    // Sync inspector if selected
    if (selectedComplaint?.id === c.id) {
      setSelectedComplaint({
        ...c,
        status: targetStatus,
        assignedTo: currentUser.name
      });
    }
  };

  const handleSimulateFixedPhoto = () => {
    setIsUploadingFixedPhoto(true);
    setTimeout(() => {
      // Simulate photo presets for completed works
      const completedPresets = [
        "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600&auto=compress&q=80", // fixed pothole
        "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600", // cleared sewage
        "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600" // cleared trash bin
      ];
      setFixedPhotoPreset(completedPresets[0]);
      setIsUploadingFixedPhoto(false);
    }, 1200);
  };

  // Kanban Columns Definition
  const columns: { title: string; status: ComplaintStatus; color: string; dot: string }[] = [
    { title: 'Pending Audit', status: ComplaintStatus.PENDING, color: 'text-red-600 bg-red-50/50 border-red-100', dot: 'bg-red-500' },
    { title: 'Assigned', status: ComplaintStatus.ASSIGNED, color: 'text-blue-600 bg-blue-50/30 border-blue-100', dot: 'bg-blue-500' },
    { title: 'Working', status: ComplaintStatus.WORKING, color: 'text-amber-600 bg-amber-50/30 border-amber-100', dot: 'bg-amber-500' },
    { title: 'Verifying', status: ComplaintStatus.VERIFICATION, color: 'text-cyan-600 bg-cyan-50/30 border-cyan-100', dot: 'bg-cyan-500' },
    { title: 'Resolved', status: ComplaintStatus.RESOLVED, color: 'text-emerald-600 bg-emerald-50/30 border-emerald-100', dot: 'bg-emerald-500' }
  ];

  return (
    <div className="space-y-6" id="officer-dashboard-panel">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Cases", val: stats.total, color: "text-slate-800" },
          { label: "Pending", val: stats.pending, color: "text-red-600" },
          { label: "Working", val: stats.working, color: "text-amber-600" },
          { label: "Verification", val: stats.verification, color: "text-cyan-600" },
          { label: "Resolved", val: stats.resolved, color: "text-emerald-600" }
        ].map((item, idx) => (
          <div key={idx} className="p-4 clay-card border-none bg-white">
            <span className="text-[10px] font-bold uppercase text-slate-500 block tracking-wider">{item.label}</span>
            <span className={`text-2xl font-display font-extrabold font-mono mt-1 block ${item.color}`}>{item.val}</span>
          </div>
        ))}
      </div>

      {/* Kanban Board Container */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-500" /> Dispatcher Kanban Board
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {columns.map((col) => (
            <div
              key={col.status}
              className={`rounded-2xl border p-4 flex flex-col min-h-[400px] gap-3 shrink-0 lg:w-auto w-72 ${col.color}`}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-display font-bold text-xs tracking-tight flex items-center gap-1.5 text-slate-700">
                  <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                  {col.title}
                </span>
                <span className="text-[10px] font-mono bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-slate-600 font-bold">
                  {activeComplaints.filter(c => c.status === col.status).length}
                </span>
              </div>

              {/* Kanban Cards */}
              <div className="space-y-3 overflow-y-auto flex-1">
                {activeComplaints.filter(c => c.status === col.status).map((c) => (
                  <motion.div
                    key={c.id}
                    layoutId={c.id}
                    onClick={() => setSelectedComplaint(c)}
                    className="p-3.5 bg-white border border-slate-100 rounded-xl hover:border-slate-300 hover:scale-[1.01] transition-all cursor-pointer space-y-2.5 text-xs shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-mono border px-1.5 py-0.5 rounded uppercase font-bold ${getSeverityStyle(c.severity)}`}>
                        {c.severity}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono font-bold">#{c.id.split('-')[1]?.slice(-4)}</span>
                    </div>

                    <div className="font-bold text-slate-800 tracking-tight">{c.title}</div>
                    <p className="text-[11px] text-slate-600 line-clamp-2 font-medium">{c.description}</p>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-500 font-mono font-bold">
                      <span>Affected: {c.citizensAffected}</span>
                      <span className="text-amber-600">Score: {c.priorityScore}</span>
                    </div>
                  </motion.div>
                ))}
                {activeComplaints.filter(c => c.status === col.status).length === 0 && (
                  <div className="text-center py-10 text-slate-400 text-[11px] font-mono">
                    Column is clear
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Complaint Inspector Modal / Slide-out */}
      <AnimatePresence>
        {selectedComplaint && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-100 p-6 rounded-3xl w-full max-w-2xl text-xs space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono bg-blue-50 text-blue-600 px-2 py-0.5 border border-blue-100 rounded uppercase font-bold">
                      {selectedComplaint.category}
                    </span>
                    <span className={`text-[10px] font-mono border px-2 py-0.5 rounded uppercase font-bold ${getSeverityStyle(selectedComplaint.severity)}`}>
                      {selectedComplaint.severity}
                    </span>
                  </div>
                  <h3 className="text-lg font-display font-bold text-slate-800 tracking-tight">{selectedComplaint.title}</h3>
                </div>
                <button
                  onClick={() => {
                    setSelectedComplaint(null);
                    setFixedPhotoPreset(null);
                    setProgressNotes('');
                  }}
                  className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 cursor-pointer transition font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Visuals */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono text-slate-450 uppercase block tracking-wider font-bold">Lodge Evidence Image</span>
                  <img src={selectedComplaint.image} className="w-full h-40 object-cover rounded-xl border border-slate-200" />

                  {fixedPhotoPreset && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-emerald-600 uppercase block tracking-wider font-bold">Proposed Fixed Photo</span>
                      <img src={fixedPhotoPreset} className="w-full h-32 object-cover rounded-xl border border-emerald-100 shadow-sm" />
                    </div>
                  )}
                </div>

                {/* Info Details */}
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-mono text-slate-450 uppercase block tracking-wider font-bold">Description</span>
                    <p className="text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 p-3 rounded-xl mt-1 font-medium">{selectedComplaint.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                      <span className="text-slate-500 text-[9px] block uppercase font-mono font-bold">Assigned Officer</span>
                      <span className="text-slate-800 font-bold font-mono">{selectedComplaint.assignedTo || "Unassigned"}</span>
                    </div>
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                      <span className="text-slate-500 text-[9px] block uppercase font-mono font-bold">Calculated Priority</span>
                      <span className="text-amber-600 font-bold font-mono text-xs">{selectedComplaint.priorityScore}/100 ({selectedComplaint.priority})</span>
                    </div>
                  </div>

                  {/* Verification code reference for testing */}
                  {selectedComplaint.verificationCode && (
                    <div className="p-2.5 bg-cyan-50 border border-cyan-100 rounded-xl">
                      <span className="text-cyan-700 font-mono font-bold block text-[10px]">Verification PIN</span>
                      <span className="text-cyan-900 font-mono font-extrabold text-sm tracking-widest">{selectedComplaint.verificationCode}</span>
                      <span className="text-[9px] text-cyan-600 block mt-0.5 font-medium">Use this PIN to verify resolution on Citizen tab.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Box */}
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <span className="text-[10px] font-mono text-slate-450 uppercase block tracking-wider font-bold">Lifecycle State Controls</span>

                <div className="flex flex-wrap gap-2">
                  {selectedComplaint.status === ComplaintStatus.PENDING && (
                    <button
                      onClick={() => handleKanbanMove(selectedComplaint, ComplaintStatus.ASSIGNED, `Officer ${currentUser.name} accepted and self-assigned.`)}
                      className="clay-button py-2.5 px-4 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" /> Self Assign Case
                    </button>
                  )}

                  {selectedComplaint.status === ComplaintStatus.ASSIGNED && (
                    <button
                      onClick={() => handleKanbanMove(selectedComplaint, ComplaintStatus.WORKING, `Field operation dispatched. Technicians on site.`)}
                      className="clay-button py-2.5 px-4 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4" /> Mobilize Work Crew
                    </button>
                  )}

                  {selectedComplaint.status === ComplaintStatus.WORKING && (
                    <div className="space-y-3 w-full">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleSimulateFixedPhoto}
                          disabled={isUploadingFixedPhoto}
                          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition"
                        >
                          <Check className="w-4 h-4" /> Upload Fixed Evidence Photo
                        </button>
                        {isUploadingFixedPhoto && <span className="text-slate-500 font-mono animate-pulse">Calibrating optics...</span>}
                      </div>

                      <button
                        onClick={() => handleKanbanMove(selectedComplaint, ComplaintStatus.VERIFICATION, `Repairs executed. Verification request dispatched with automatic code locks.`)}
                        disabled={!fixedPhotoPreset}
                        className="bg-gradient-to-tr from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 disabled:opacity-50 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 w-full cursor-pointer transition shadow-md"
                      >
                        Request Citizen Verification
                      </button>
                    </div>
                  )}

                  {/* Reject Fake complaint */}
                  {selectedComplaint.status !== ComplaintStatus.RESOLVED && (
                    <button
                      onClick={() => {
                        handleKanbanMove(selectedComplaint, ComplaintStatus.RESOLVED, "REJECTED CASE: Flagged as fake, duplicate, or administrative error after inspection.");
                        // Flag as fake
                        selectedComplaint.isFake = true;
                      }}
                      className="border border-red-200 hover:bg-red-50 text-red-600 font-bold py-2 px-4 rounded-xl flex items-center gap-1 cursor-pointer ml-auto text-xs transition"
                    >
                      <EyeOff className="w-4 h-4" /> Reject (Fake Report)
                    </button>
                  )}
                </div>

                {/* Progress Notes */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-slate-450 uppercase tracking-wider block font-bold">Log Site Update</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Insert crew logs or site reports..."
                      value={progressNotes}
                      onChange={(e) => setProgressNotes(e.target.value)}
                      className="flex-1 clay-input py-2 px-3 text-xs"
                    />
                    <button
                      onClick={() => {
                        if (progressNotes.trim()) {
                          handleKanbanMove(selectedComplaint, selectedComplaint.status, progressNotes);
                          setProgressNotes('');
                        }
                      }}
                      className="bg-slate-100 hover:bg-slate-200 px-4 rounded-xl text-slate-700 font-bold cursor-pointer border border-slate-200 transition text-xs"
                    >
                      Log Status
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
