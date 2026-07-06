import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, LogOut, MessageSquare, Compass, Bell, Shield, 
  Sparkles, RefreshCw, Layers, CheckCircle, Flame, AlertCircle 
} from 'lucide-react';

import { UserRole, User, Complaint, Department, HotspotPrediction, ComplaintStatus } from './types';
import { mockUsers, mockDepartments, mockPredictions, initialComplaints } from './data/mockData';
import LandingPage from './components/LandingPage';
import AuthPages from './components/AuthPages';
import CitizenPortal from './components/CitizenPortal';
import OfficerDashboard from './components/OfficerDashboard';
import AdminDashboard from './components/AdminDashboard';
import MapDashboard from './components/MapDashboard';
import AiAssistant from './components/AiAssistant';

export default function App() {
  const [currentFlow, setCurrentFlow] = useState<'landing' | 'auth' | 'app'>('landing');
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Core synchronized application state
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [departments, setDepartments] = useState<Department[]>(mockDepartments);
  const [predictions, setPredictions] = useState<HotspotPrediction[]>(mockPredictions);
  const [officersList, setOfficersList] = useState<any[]>([]);

  // Workspace sub-tabs (Maps vs Dashboard panels)
  const [activeWorkspace, setActiveWorkspace] = useState<'map' | 'console'>('console');
  
  // Interactive Map State linkage
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [showAiChatDrawer, setShowAiChatDrawer] = useState(false);
  const [disasterMode, setDisasterMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch initial complaints from Express Server on load
  useEffect(() => {
    const fetchServerData = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/complaints');
        if (res.ok) {
          const data = await res.json();
          setComplaints(data);
        } else {
          setComplaints(initialComplaints);
        }
      } catch (err) {
        console.warn("Backend API route unreachable, defaulting to simulation memory.", err);
        setComplaints(initialComplaints);
      } finally {
        setIsLoading(false);
      }
    };
    fetchServerData();
  }, []);

  const handleLoginSuccess = (role: UserRole, customData?: any) => {
    // Select correct mock user base
    const matchedUser = mockUsers.find(u => u.role === role) || {
      id: 'usr-' + Date.now(),
      name: customData?.name || "Active Citizen",
      email: customData?.email || "citizen@smartcity.gov",
      role: role,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
      civicPoints: 120,
      impactScore: 85,
      communityRank: 12,
      badges: ["Reporter"]
    };

    setCurrentUser(matchedUser);
    setCurrentRole(role);
    setCurrentFlow('app');
  };

  const handleLogout = () => {
    setCurrentFlow('landing');
    setCurrentRole(null);
    setCurrentUser(null);
    setShowAiChatDrawer(false);
  };

  // Submit Complaint Handler (posts to Express API)
  const handleSubmitComplaint = async (newComplaint: Complaint) => {
    // Optimistic update
    setComplaints(prev => [newComplaint, ...prev]);

    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComplaint)
      });
      if (!res.ok) {
        console.warn("Server failed to persist complaint, operating on local state.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Upvote Complaint Handler (updates local state & posts)
  const handleUpvoteComplaint = async (complaintId: string) => {
    if (!currentUser) return;
    
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const alreadyUpvoted = c.upvotedBy?.includes(currentUser.id);
        const newUpvotes = alreadyUpvoted ? c.upvotes - 1 : c.upvotes + 1;
        const newUpvotedBy = alreadyUpvoted 
          ? c.upvotedBy.filter(id => id !== currentUser.id)
          : [...(c.upvotedBy || []), currentUser.id];
        
        return {
          ...c,
          upvotes: newUpvotes,
          upvotedBy: newUpvotedBy,
          priorityScore: c.priorityScore + (alreadyUpvoted ? -2 : 2)
        };
      }
      return c;
    }));

    try {
      await fetch(`/api/complaints/${complaintId}/upvote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Add Comment Handler
  const handleAddComment = async (complaintId: string, text: string) => {
    if (!currentUser) return;

    const newComment = {
      id: 'comment-' + Date.now(),
      authorName: currentUser.name,
      text,
      createdAt: new Date().toISOString()
    };

    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          comments: [...c.comments, newComment]
        };
      }
      return c;
    }));

    try {
      await fetch(`/api/complaints/${complaintId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComment)
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Officer Update Status Handler (updates kanban lane)
  const handleUpdateStatus = async (complaintId: string, status: ComplaintStatus, assignedTo?: string, notes?: string) => {
    // Generate simulated 6-digit verification code if moving to verification
    const verificationCode = status === ComplaintStatus.VERIFICATION 
      ? Math.floor(100000 + Math.random() * 900000).toString()
      : undefined;

    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const timestamp = new Date().toISOString();
        const timelineItem = {
          status,
          title: `Case status set to ${status}`,
          description: notes || `State transitions updated.`,
          timestamp,
          updatedBy: assignedTo
        };

        return {
          ...c,
          status,
          assignedTo: assignedTo || c.assignedTo,
          verificationCode: verificationCode || c.verificationCode,
          timeline: [...c.timeline, timelineItem],
          updatedAt: timestamp
        };
      }
      return c;
    }));

    try {
      await fetch(`/api/complaints/${complaintId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, assignedTo, notes, verificationCode })
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Verify Resolution (closes the loop, awards points to reporter)
  const handleVerifyResolution = async (complaintId: string, code: string) => {
    const complaint = complaints.find(c => c.id === complaintId);
    if (!complaint) return;

    // Verify code sequence
    if (complaint.verificationCode && code !== complaint.verificationCode) {
      alert("Verification sequence mismatch! Check the PIN code shown in the details.");
      return;
    }

    // Move status to Resolved
    await handleUpdateStatus(complaintId, ComplaintStatus.RESOLVED, currentUser?.name, "Citizen verified repair site. ESG savings released and points dispatched!");

    // Award Points
    if (currentUser) {
      setCurrentUser(prev => prev ? {
        ...prev,
        civicPoints: prev.civicPoints + 20,
        impactScore: Math.min(100, prev.impactScore + 4)
      } : null);
      alert("Resolution Confirmed! 20 Civic Points awarded to your Smart Wallet.");
    }
  };

  // Add Officer Handler
  const handleAddOfficer = (name: string, departmentName: string, zone: string) => {
    const newOfficer = { id: 'off-' + Date.now(), name, department: departmentName, zone };
    setOfficersList(prev => [...prev, newOfficer]);
    
    // Increment active officer count in department state
    setDepartments(prev => prev.map(d => {
      if (d.name === departmentName) {
        return {
          ...d,
          activeOfficersCount: d.activeOfficersCount + 1
        };
      }
      return d;
    }));
  };

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-slate-800 font-sans overflow-x-hidden selection:bg-blue-500 selection:text-white" id="root-portal">
      {/* Mesh Background Layer */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-200/30 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] rounded-full bg-teal-200/20 blur-[100px]" />
      </div>

      <AnimatePresence mode="wait">
        
        {/* LANDING FLOW */}
        {currentFlow === 'landing' && (
          <motion.div key="landing-view" exit={{ opacity: 0 }} className="relative z-10">
            <LandingPage onEnterApp={() => setCurrentFlow('auth')} />
          </motion.div>
        )}

        {/* AUTH FLOW */}
        {currentFlow === 'auth' && (
          <motion.div key="auth-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-10">
            <AuthPages onLoginSuccess={handleLoginSuccess} />
          </motion.div>
        )}

        {/* MAIN APPLICATION CONSOLE */}
        {currentFlow === 'app' && currentUser && (
          <motion.div 
            key="app-view" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="relative z-10 flex flex-col min-h-screen bg-transparent bg-grid-pattern pb-12"
          >
            {/* Disaster Emergency Warning Banner */}
            <AnimatePresence>
              {disasterMode && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-red-500 border-b border-red-600 p-3.5 text-center flex items-center justify-center gap-2 z-50 overflow-hidden shadow-lg"
                >
                  <Flame className="w-5 h-5 text-white animate-pulse" />
                  <span className="text-xs font-mono font-bold tracking-wider uppercase text-white">
                    CRITICAL DISASTER EMERGENCY TRIGGER: Ward-4 flash flood warning active. Avoid low-lying transit nodes.
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Application Main Top Navigation Rail */}
            <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-slate-200/80 px-6 py-4 shadow-sm">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Branding */}
                <div className="flex items-center justify-between md:justify-start gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-gradient-to-tr from-blue-500 to-teal-400 text-white rounded-xl shadow-lg shadow-blue-500/20">
                      <Globe className="w-5 h-5 animate-spin" style={{ animationDuration: '12s' }} />
                    </div>
                    <div>
                      <h1 className="font-display font-extrabold text-base tracking-tight leading-none text-slate-800">
                        CivicPulse AI
                      </h1>
                      <span className="text-[10px] text-blue-600 font-mono tracking-widest block mt-0.5">
                        SMART CITY OS
                      </span>
                    </div>
                  </div>

                  {/* Active Role tag */}
                  <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl">
                    <Shield className="w-4 h-4 text-blue-500" />
                    <span className="text-[10px] font-mono font-bold uppercase text-blue-700">
                      {currentRole} Console
                    </span>
                  </div>
                </div>

                {/* Workspace mode selectors & general utilities */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl">
                    <button
                      onClick={() => setActiveWorkspace('console')}
                      className={`px-3 py-1.5 text-[11px] rounded-lg transition-all font-semibold cursor-pointer ${activeWorkspace === 'console' ? 'bg-gradient-to-tr from-blue-500 to-teal-400 text-white font-bold shadow-md shadow-blue-500/10' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Management Console
                    </button>
                    <button
                      onClick={() => setActiveWorkspace('map')}
                      className={`px-3 py-1.5 text-[11px] rounded-lg transition-all font-semibold flex items-center justify-center gap-1 cursor-pointer ${activeWorkspace === 'map' ? 'bg-gradient-to-tr from-blue-500 to-teal-400 text-white font-bold shadow-md shadow-blue-500/10' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Digital Map Twin
                    </button>
                  </div>

                  {/* Disaster Trigger toggle for SIH feature presentation */}
                  <button
                    onClick={() => setDisasterMode(!disasterMode)}
                    className={`p-2 rounded-xl border transition cursor-pointer ${disasterMode ? 'bg-red-600 border-red-500 text-white' : 'bg-slate-100 border-slate-200 text-slate-500 hover:text-red-500'}`}
                    title="Toggle Emergency Disaster Warning Overlay"
                  >
                    <Flame className="w-4 h-4" />
                  </button>

                  {/* Pilot AI Chat trigger */}
                  <button
                    onClick={() => setShowAiChatDrawer(!showAiChatDrawer)}
                    className="bg-white text-blue-600 border border-blue-200 font-semibold text-xs py-2 px-3.5 rounded-xl hover:bg-blue-50 transition flex items-center gap-1 cursor-pointer shadow-sm"
                  >
                    <MessageSquare className="w-4 h-4" /> Smart Pilot Chat
                  </button>

                  {/* Profile avatar logout */}
                  <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
                    <img src={currentUser.avatar} alt="User Avatar" className="w-8 h-8 rounded-full border border-slate-200 object-cover" />
                    <button
                      onClick={handleLogout}
                      className="p-2 bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-xl transition cursor-pointer"
                      title="Terminate Session"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            </header>

            {/* Application workspace grid */}
            <main className="flex-1 max-w-7xl mx-auto px-6 py-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Management Console OR Live Map based on select tab */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Loader */}
                {isLoading && (
                  <div className="flex justify-center items-center py-20 gap-2">
                    <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                    <span className="text-xs text-slate-500 font-sans font-medium">Connecting to your smart city system...</span>
                  </div>
                )}

                {!isLoading && (
                  <div className="transition-all duration-300">
                    
                    {/* Active Console Sub-View */}
                    {activeWorkspace === 'console' && (
                      <div className="space-y-6">
                        {currentRole === UserRole.CITIZEN && (
                          <CitizenPortal
                            currentUser={currentUser}
                            complaints={complaints}
                            onSubmitComplaint={handleSubmitComplaint}
                            onUpvoteComplaint={handleUpvoteComplaint}
                            onAddComment={handleAddComment}
                            onVerifyResolution={handleVerifyResolution}
                          />
                        )}

                        {currentRole === UserRole.OFFICER && (
                          <OfficerDashboard
                            currentUser={currentUser}
                            complaints={complaints}
                            onUpdateStatus={handleUpdateStatus}
                          />
                        )}

                        {(currentRole === UserRole.DEPT_ADMIN || currentRole === UserRole.SUPER_ADMIN) && (
                          <AdminDashboard
                            currentUser={currentUser}
                            departments={departments}
                            predictions={predictions}
                            complaints={complaints}
                            officers={officersList}
                            onAddOfficer={handleAddOfficer}
                          />
                        )}
                      </div>
                    )}

                    {/* Active Interactive map overlay twin */}
                    {activeWorkspace === 'map' && (
                      <MapDashboard
                        complaints={complaints}
                        predictions={predictions}
                        selectedComplaintId={selectedComplaintId}
                        onSelectComplaint={(c) => {
                          setSelectedComplaintId(c.id);
                          // Shift panel to console for immediate tracking action!
                          setActiveWorkspace('console');
                        }}
                      />
                    )}

                  </div>
                )}

              </div>

              {/* Right Column / Sidebar: AI smart assistant + active alerts index */}
              <div className="lg:col-span-4 space-y-6">
                {/* Smart Pilot Assistant Widget */}
                <AiAssistant />

                {/* Regional Alerts Monitor Feed */}
                <div className="p-5 clay-card border-none space-y-3.5 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-mono text-[10px] text-slate-500 uppercase tracking-widest font-bold">District Warnings Monitor</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>

                  <div className="space-y-2.5">
                    {disasterMode ? (
                      <div className="p-3 bg-red-50 border border-red-100 rounded-xl space-y-1">
                        <span className="font-bold text-red-600 flex items-center gap-1"><AlertCircle className="w-4 h-4" /> Flash Flood Alert (Severe)</span>
                        <p className="text-[10px] text-slate-600 font-medium">Automatic water level sensors triggered threshold alert in Ward-4. Emergency departments notified.</p>
                      </div>
                    ) : (
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100/50 rounded-xl space-y-1">
                        <span className="font-bold text-emerald-600 flex items-center gap-1"><CheckCircle className="w-4 h-4" /> All Sectors Operational</span>
                        <p className="text-[10px] text-slate-600 font-medium">Wastewater drainage, electrical distribution, solid waste grids, and transit networks operating within nominal guidelines.</p>
                      </div>
                    )}

                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                      <span className="font-bold text-slate-700">Community Board Sync</span>
                      <p className="text-[10px] text-slate-600 font-medium">Next ward council community assembly set for Friday, 16:00 IST. Open discussion on digital carbon indexes.</p>
                    </div>
                  </div>
                </div>
              </div>

            </main>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
