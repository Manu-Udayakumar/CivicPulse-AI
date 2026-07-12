import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, MapPin, ShieldAlert, CheckCircle2, Award, Clock, ArrowRight, Upload, ChevronRight, MessageSquare, ThumbsUp, Sparkles, Send, Volume2, Globe, AlertTriangle, RefreshCw } from 'lucide-react';
import { Complaint, ComplaintCategory, ComplaintSeverity, ComplaintStatus, User, UserRole } from '../types';
import { CITY_CENTER } from '../data/mockData';

interface CitizenPortalProps {
  currentUser: User;
  complaints: Complaint[];
  onSubmitComplaint: (complaint: Complaint) => void;
  onUpvoteComplaint: (complaintId: string) => void;
  onAddComment: (complaintId: string, text: string) => void;
  onVerifyResolution: (complaintId: string, code: string) => void;
}

export default function CitizenPortal({
  currentUser,
  complaints,
  onSubmitComplaint,
  onUpvoteComplaint,
  onAddComment,
  onVerifyResolution,
}: CitizenPortalProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'report' | 'my-reports' | 'leaderboard'>('dashboard');
  
  // Form States
  const [category, setCategory] = useState<ComplaintCategory>(ComplaintCategory.POTHOLE);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<ComplaintSeverity>(ComplaintSeverity.MEDIUM);
  const [anonymous, setAnonymous] = useState(false);
  const [location, setLocation] = useState({ lat: CITY_CENTER.lat, lng: CITY_CENTER.lng });
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiDraft, setAiDraft] = useState<any>(null);
  const [voiceFile, setVoiceFile] = useState<boolean>(false);
  const [tempCode, setTempCode] = useState('');
  
  // Comments input map
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Auto-fill form using preset civic photos (to trigger AI Vision easily)
  const imagePresets = [
    {
      name: "Road Pothole",
      url: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600",
      category: ComplaintCategory.POTHOLE
    },
    {
      name: "Overflowing Garbage",
      url: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600",
      category: ComplaintCategory.GARBAGE
    },
    {
      name: "Pipe Burst",
      url: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600",
      category: ComplaintCategory.WATER_LEAKAGE
    }
  ];

  // Auto detect location coordinates
  const triggerGpsDetect = () => {
    const randomLatOffset = (Math.random() - 0.5) * 0.01;
    const randomLngOffset = (Math.random() - 0.5) * 0.01;
    setLocation({
      lat: CITY_CENTER.lat + randomLatOffset,
      lng: CITY_CENTER.lng + randomLngOffset
    });
  };

  const handleImageSelect = async (presetUrl: string, catHint: string) => {
    setAttachedImage(presetUrl);
    setIsAiLoading(true);
    setAiDraft(null);

    try {
      // Trigger API Vision analysis
      const res = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: presetUrl, categoryHint: catHint })
      });
      const data = await res.json();
      
      setAiDraft(data);
      setDescription(data.description || '');
      setCategory(data.detectedCategory as ComplaintCategory || catHint);
      setSeverity(data.estimatedSeverity as ComplaintSeverity || ComplaintSeverity.MEDIUM);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attachedImage) {
      alert("Please capture or select an issue photo to activate AI audit!");
      return;
    }

    const title = aiDraft?.title || `Reported ${category} at Location`;
    
    const newComplaint: Complaint = {
      id: 'complaint-' + Date.now(),
      title,
      description: description || aiDraft?.description || 'No description supplied.',
      category,
      severity,
      priorityScore: aiDraft?.urgencyScore || 40,
      priority: (aiDraft?.estimatedSeverity === 'Critical' ? 'Critical' : aiDraft?.estimatedSeverity === 'High' ? 'High' : aiDraft?.estimatedSeverity === 'Medium' ? 'Medium' : 'Low') as any,
      status: ComplaintStatus.PENDING,
      anonymous,
      latitude: location.lat,
      longitude: location.lng,
      image: attachedImage,
      upvotes: 1,
      upvotedBy: [currentUser.id],
      citizensAffected: 15,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      authorId: anonymous ? 'anonymous' : currentUser.id,
      authorName: anonymous ? 'Anonymous Citizen' : currentUser.name,
      comments: [],
      timeline: [
        {
          status: ComplaintStatus.PENDING,
          title: "Report Lodge Successful",
          description: "Citizen reported via mobile interface. GPS locks established.",
          timestamp: new Date().toISOString()
        }
      ],
      aiAnalysis: aiDraft || {
        detectedCategory: category,
        estimatedSeverity: severity,
        urgencyScore: 50,
        title,
        description,
        responsibleDepartment: "Roads & Infrastructure",
        duplicateProbability: 0,
        isFakeProbability: 0,
        confidence: 80
      }
    };

    onSubmitComplaint(newComplaint);
    // Reset
    setCategory(ComplaintCategory.POTHOLE);
    setDescription('');
    setAttachedImage(null);
    setAiDraft(null);
    setVoiceFile(false);
    setActiveTab('my-reports');
  };

  return (
    <div className="space-y-6" id="citizen-portal-container">
      {/* Tab Navigation */}
      <div className="flex shrink-0 overflow-x-auto gap-2 p-1.5 bg-slate-100 rounded-2xl max-w-fit shadow-inner">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2.5 text-xs rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer ${activeTab === 'dashboard' ? 'bg-gradient-to-tr from-blue-500 to-teal-400 text-white shadow-md shadow-blue-500/15' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'}`}
        >
          <Award className="w-4 h-4" /> My Dashboard
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`px-4 py-2.5 text-xs rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer ${activeTab === 'report' ? 'bg-gradient-to-tr from-blue-500 to-teal-400 text-white shadow-md shadow-blue-500/15' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'}`}
        >
          <Camera className="w-4 h-4" /> File New Issue
        </button>
        <button
          onClick={() => setActiveTab('my-reports')}
          className={`px-4 py-2.5 text-xs rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer ${activeTab === 'my-reports' ? 'bg-gradient-to-tr from-blue-500 to-teal-400 text-white shadow-md shadow-blue-500/15' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'}`}
        >
          <Clock className="w-4 h-4" /> Track Progress
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-4 py-2.5 text-xs rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer ${activeTab === 'leaderboard' ? 'bg-gradient-to-tr from-blue-500 to-teal-400 text-white shadow-md shadow-blue-500/15' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'}`}
        >
          <Globe className="w-4 h-4" /> Leaderboard
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main profile card */}
          <div className="md:col-span-2 p-6 clay-card flex flex-col md:flex-row gap-6 items-center">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-20 h-20 rounded-full border-4 border-white shadow-md object-cover shrink-0"
            />
            <div className="space-y-1.5 text-center md:text-left">
              <div>
                <h2 className="text-xl font-display font-bold text-slate-800 leading-tight">{currentUser.name}</h2>
                <span className="text-[11px] text-slate-500 font-mono block mt-1 font-bold">Logon Name: {currentUser.email}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                {currentUser.badges.map((badge, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] font-mono font-bold bg-blue-100 text-blue-700 border border-blue-200/80 py-0.5 px-2 rounded-full"
                  >
                    ✦ {badge}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Thank you for contributing to your municipality! Your reports optimized Ward-4's repair routing by 14% last month.
              </p>
            </div>
          </div>

          {/* Points Metrics */}
          <div className="p-6 clay-card bg-gradient-to-br from-blue-50 to-indigo-50 border-none flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">CIVIC POINTS</span>
              <Award className="w-5 h-5 text-amber-500 animate-bounce" />
            </div>
            <div className="my-3">
              <span className="text-4xl font-display font-extrabold tracking-tight text-slate-800">
                {currentUser.civicPoints}
              </span>
              <span className="text-[10px] text-slate-500 block mt-1">Points Earned (Redeemable for local community perks)</span>
            </div>
            <div className="flex items-center justify-between text-xs border-t border-slate-200/60 pt-3 text-slate-600">
              <span>Rank: <span className="text-blue-600 font-extrabold">#{currentUser.communityRank}</span></span>
              <span>Impact Score: <span className="text-teal-600 font-extrabold">{currentUser.impactScore}%</span></span>
            </div>
          </div>

          {/* Quick Reports Counter Summary */}
          <div className="p-5 clay-card flex flex-col sm:flex-row items-start sm:items-center justify-between col-span-1 md:col-span-3 gap-4">
            <div className="flex flex-wrap items-center gap-8">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider">Total Reports</span>
                <span className="text-xl font-bold font-mono text-slate-800">
                  {complaints.filter(c => c.authorId === currentUser.id).length}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider">Resolved</span>
                <span className="text-xl font-bold font-mono text-teal-600">
                  {complaints.filter(c => c.authorId === currentUser.id && c.status === ComplaintStatus.RESOLVED).length}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider">Verifying</span>
                <span className="text-xl font-bold font-mono text-amber-500 animate-pulse">
                  {complaints.filter(c => c.authorId === currentUser.id && c.status === ComplaintStatus.VERIFICATION).length}
                </span>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('report')}
              className="clay-button py-2.5 px-5 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              Report New <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Personal Active complaints feed */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">My Active Cases</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {complaints.filter(c => c.authorId === currentUser.id).slice(0, 2).map((c) => (
                <div key={c.id} className="p-4 clay-card flex gap-4 items-start">
                  <img src={c.image} alt="Report preview" className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0 border border-slate-200" />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded uppercase">
                        {c.category}
                      </span>
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${c.status === ComplaintStatus.RESOLVED ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700 animate-pulse'}`}>
                        {c.status}
                      </span>
                    </div>
                    <div className="font-bold text-xs text-slate-800 truncate">{c.title}</div>
                    <p className="text-[11px] text-slate-600 line-clamp-1">{c.description}</p>
                    <button
                      onClick={() => setActiveTab('my-reports')}
                      className="text-[10px] text-blue-600 font-bold hover:underline flex items-center gap-0.5 pt-1 cursor-pointer"
                    >
                      Track entire timeline <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Report Tab */}
      {activeTab === 'report' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="md:col-span-3 clay-card p-6 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-display font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" />
                Intelligent Report Auditing
              </h2>
              <p className="text-xs text-slate-600">Provide a photo first. Our server-side Gemini 3.5-flash AI Vision scanner will automatically generate descriptions, priority scores, and assign departments.</p>
            </div>

            {/* Simulated camera attachment / drag-drop presets */}
            <div className="space-y-3">
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">1. Attach Image (Choose Preset below for AI Vision Test)</label>
              
              <div className="grid grid-cols-3 gap-3">
                {imagePresets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleImageSelect(preset.url, preset.category)}
                    className={`
                      relative rounded-xl overflow-hidden border p-1 text-left transition h-20 cursor-pointer
                      ${attachedImage === preset.url ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md' : 'border-slate-200 bg-slate-50 hover:border-slate-300'}
                    `}
                  >
                    <img src={preset.url} className="absolute inset-0 w-full h-full object-cover opacity-60" />
                    <span className="absolute bottom-1.5 left-2 right-2 text-[9px] font-mono font-bold bg-slate-800/90 px-1.5 py-0.5 rounded text-white truncate block">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom Image Simulator */}
              <div className="border border-dashed border-slate-200 bg-slate-50 rounded-2xl p-6 text-center text-xs text-slate-500 relative flex flex-col items-center justify-center gap-2">
                {attachedImage ? (
                  <div className="space-y-2">
                    <img src={attachedImage} alt="attached" className="max-h-32 rounded-lg border border-slate-200" />
                    <button
                      type="button"
                      onClick={() => setAttachedImage(null)}
                      className="text-[10px] bg-red-100 text-red-700 font-semibold py-1 px-2.5 rounded hover:bg-red-200 cursor-pointer"
                    >
                      Clear image
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-slate-400" />
                    <span className="font-medium">Upload custom image files...</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            if (ev.target?.result) {
                              handleImageSelect(ev.target.result as string, category);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* GPS coordinates & Map pinning */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">2. Geo-Location Locks</label>
                  <button
                    type="button"
                    onClick={triggerGpsDetect}
                    className="text-[10px] text-blue-600 hover:text-blue-700 font-bold font-mono flex items-center gap-1 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Auto-Detect Coordinates
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                    <span className="text-slate-500 text-[10px] block uppercase">LATITUDE</span>
                    <span className="text-slate-800 font-bold">{location.lat.toFixed(6)}</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                    <span className="text-slate-500 text-[10px] block uppercase">LONGITUDE</span>
                    <span className="text-slate-800 font-bold">{location.lng.toFixed(6)}</span>
                  </div>
                </div>
              </div>

              {/* Form Manual Overrides */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-blue-300 cursor-pointer"
                  >
                    {Object.values(ComplaintCategory).map((cat) => (
                      <option key={cat} value={cat} className="bg-white text-slate-800">{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Manual Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-blue-300 cursor-pointer"
                  >
                    {Object.values(ComplaintSeverity).map((sev) => (
                      <option key={sev} value={sev} className="bg-white text-slate-800">{sev}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Voice complaint attachment simulation */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Voice complaint submission</label>
                <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <button
                    type="button"
                    onClick={() => setVoiceFile(!voiceFile)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition ${voiceFile ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {voiceFile ? "Audio Recorded" : "Record Voice Detail"}
                  </button>
                  <span className="text-[10px] text-slate-500">
                    {voiceFile ? "Vocal details attached successfully." : "Simulate dictating issue details verbally."}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Report Details</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Additional details, nearby landmarks or specific context..."
                  className="w-full clay-input py-2.5 px-3.5 text-xs text-slate-800 h-20 placeholder:text-slate-400"
                />
              </div>

              {/* Anonymous check */}
              <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div>
                  <span className="text-xs font-semibold block text-slate-800">Anonymous Reporting</span>
                  <span className="text-[10px] text-slate-500 font-medium">Protect identity from public records</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAnonymous(!anonymous)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${anonymous ? 'bg-blue-600' : 'bg-slate-200'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${anonymous ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Submit Buttons */}
              <button
                type="submit"
                disabled={isAiLoading}
                className="w-full py-3 clay-button text-white font-bold rounded-xl cursor-pointer shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4.5 h-4.5" /> Emit Civic Report
              </button>
            </form>
          </div>

          {/* AI Auditor Feedback Sidebar */}
          <div className="md:col-span-2 space-y-4">
            <div className="p-6 clay-card bg-gradient-to-br from-indigo-50 to-blue-50 border-none relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 p-8 glow-orb-primary opacity-30 pointer-events-none" />
              
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-blue-500 animate-spin" style={{ animationDuration: '4s' }} />
                <h3 className="font-display font-bold text-sm tracking-tight text-slate-800">AI Vision Scanner</h3>
              </div>

              {isAiLoading && (
                <div className="space-y-4 py-8 text-center flex flex-col items-center justify-center">
                  <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                  <div className="space-y-1">
                    <span className="text-xs font-semibold block text-blue-600">Scanning Image Telemetry</span>
                    <span className="text-[10px] text-slate-500">Gemini model is extracting issue categories and severity levels...</span>
                  </div>
                </div>
              )}

              {!isAiLoading && !aiDraft && (
                <div className="text-center py-10 space-y-2">
                  <Camera className="w-10 h-10 text-slate-400 mx-auto" />
                  <span className="text-xs text-slate-600 font-bold block">No photo scanned yet.</span>
                  <p className="text-[10px] text-slate-500 px-4">
                    Choose one of the sample images under the **Attach Image** panel to see how Gemini automatically extracts metadata, flags duplicates, and routes issues!
                  </p>
                </div>
              )}

              {!isAiLoading && aiDraft && (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">AI AUDIT INSIGHTS</span>
                    <span className="text-teal-600 font-bold font-mono">Conf: {aiDraft.confidence}%</span>
                  </div>

                  <div className="space-y-2 text-slate-700">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase font-bold">Generated Title</span>
                      <span className="text-slate-800 font-bold">{aiDraft.title}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase font-mono font-bold">Suggested Department</span>
                      <span className="text-blue-600 font-bold">{aiDraft.responsibleDepartment}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-bold">Urgency Score</span>
                        <span className="text-amber-600 font-mono font-bold">{aiDraft.urgencyScore}/100</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-bold">Duplicates Detected</span>
                        <span className="text-slate-700 font-mono font-bold">{aiDraft.duplicateProbability}% prob</span>
                      </div>
                    </div>

                    <div className="p-3 bg-white border border-slate-100 rounded-xl space-y-1 shadow-sm">
                      <span className="text-[10px] text-slate-500 block uppercase font-mono font-bold">AI Verification Check</span>
                      <div className="flex items-center justify-between">
                        <span className="text-teal-600 font-bold font-medium">Authenticity Passed</span>
                        <span className="text-slate-400 text-[9px]">Fake score: {aiDraft.isFakeProbability}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Track Progress Tab */}
      {activeTab === 'my-reports' && (
        <div className="space-y-6">
          <h2 className="text-lg font-display font-bold text-slate-800">Track Case Progress</h2>
          <div className="space-y-4">
            {complaints.filter(c => c.authorId === currentUser.id || !c.anonymous).map((c) => {
              const isMine = c.authorId === currentUser.id;
              
              return (
                <div key={c.id} className="clay-card p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
                    <div className="flex gap-4 items-center">
                      <img src={c.image} className="w-16 h-16 rounded-xl object-cover shadow-sm border border-slate-200" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-bold">
                            {c.category}
                          </span>
                          <span className={`text-[9px] font-mono uppercase font-bold px-2 py-0.5 rounded ${c.severity === ComplaintSeverity.CRITICAL ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                            {c.severity} Severity
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-slate-800 mt-1">{c.title}</h3>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Lodge date: {new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-auto">
                      {isMine && (
                        <span className="text-[10px] bg-blue-100 border border-blue-200 text-blue-700 px-2 py-1 rounded-lg font-bold">
                          My Filed Case
                        </span>
                      )}
                      <span className={`text-xs font-mono px-3 py-1 rounded-full uppercase font-bold ${c.status === ComplaintStatus.RESOLVED ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                        {c.status}
                      </span>
                    </div>
                  </div>

                  {/* Progressive Timeline */}
                  <div className="py-2">
                    <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-4 font-bold">Case Lifecycle Timeline</h4>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
                      {/* Timeline line behind items */}
                      <div className="hidden md:block absolute top-4 left-4 right-4 h-0.5 bg-slate-200 z-0" />
                      
                      {c.timeline.map((evt, idx) => (
                        <div key={idx} className="relative z-10 space-y-1 bg-slate-50 md:bg-transparent p-3 md:p-0 rounded-xl border border-slate-200/50 md:border-transparent">
                          <div className="flex items-center gap-2 md:block">
                            <div className="w-8 h-8 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white shrink-0 mb-2 shadow-md">
                              {evt.status === ComplaintStatus.RESOLVED ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <Clock className="w-4 h-4" />
                              )}
                            </div>
                            <div>
                              <span className="text-[11px] font-bold text-slate-800 block">{evt.title}</span>
                              <span className="text-[9px] font-mono text-slate-500 block">
                                {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-600 leading-relaxed md:line-clamp-3">{evt.description}</p>
                          {evt.updatedBy && (
                            <span className="text-[9px] font-mono text-blue-600 font-semibold block">By: {evt.updatedBy}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Verification action for Citizen when status is verification */}
                  {c.status === ComplaintStatus.VERIFICATION && isMine && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 animate-pulse" />
                        <span className="text-xs font-bold text-amber-800">Citizen Verification Required</span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Officer has uploaded completion photo and requested resolution verification. Please input your unique verification code or tap approve to release community carbon metrics and earn <span className="text-amber-700 font-bold font-mono">20 Civic Points</span>!
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          placeholder="6-Digit Verification Code (Simulate: code in details)"
                          value={tempCode}
                          onChange={(e) => setTempCode(e.target.value)}
                          className="bg-white border border-slate-200 rounded-lg text-xs py-1.5 px-3 focus:outline-none focus:border-amber-500 text-slate-800 font-mono w-48 shadow-inner"
                        />
                        <button
                          onClick={() => {
                            onVerifyResolution(c.id, tempCode);
                            setTempCode('');
                          }}
                          className="bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer transition shadow-sm"
                        >
                          Verify Resolution
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Social validation block */}
                  <div className="flex items-center justify-between border-t border-slate-200/80 pt-4 text-xs">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => onUpvoteComplaint(c.id)}
                        className={`flex items-center gap-1.5 cursor-pointer py-1 px-3.5 rounded-full transition ${c.upvotedBy?.includes(currentUser.id) ? 'bg-blue-600 text-white font-bold' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Upvote ({c.upvotes})</span>
                      </button>
                      <span className="text-slate-500 font-mono text-[11px]">
                        {c.citizensAffected} citizens affected
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600">
                      <span>Carbon Saved equivalent:</span>
                      <span className="text-teal-600 font-bold">{c.carbonSavedKg || 10} kg CO2 eq</span>
                    </div>
                  </div>

                  {/* Comments thread */}
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500 uppercase font-bold">
                      <MessageSquare className="w-3.5 h-3.5" /> Comments ({c.comments.length})
                    </div>
                    {c.comments.length > 0 && (
                      <div className="space-y-2 max-h-36 overflow-y-auto">
                        {c.comments.map((comm) => (
                          <div key={comm.id} className="text-xs space-y-0.5 border-b border-slate-100 pb-2">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-blue-600">{comm.authorName}</span>
                              <span className="text-[9px] text-slate-400 font-mono">
                                {new Date(comm.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-slate-700">{comm.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Comment Form */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add community confirmation or updates..."
                        value={commentInputs[c.id] || ''}
                        onChange={(e) => setCommentInputs({ ...commentInputs, [c.id]: e.target.value })}
                        className="flex-1 bg-white border border-slate-200 rounded-lg text-xs py-1.5 px-3 focus:outline-none focus:border-blue-400 text-slate-800 placeholder:text-slate-400 shadow-inner"
                      />
                      <button
                        onClick={() => {
                          const text = commentInputs[c.id];
                          if (text?.trim()) {
                            onAddComment(c.id, text);
                            setCommentInputs({ ...commentInputs, [c.id]: '' });
                          }
                        }}
                        className="bg-slate-200 hover:bg-slate-300 px-4 rounded-lg text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Leaderboard Tab */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-display font-bold text-slate-800 flex items-center gap-1.5">
              <Award className="w-5 h-5 text-amber-500 animate-pulse" />
              Smart Citizen Leaderboard
            </h2>
            <p className="text-xs text-slate-600">Earn points by reporting legitimate issues, validating completions, and participating in smart city initiatives.</p>
          </div>

          <div className="clay-card overflow-hidden border-none">
            <table className="w-full text-xs text-left text-slate-600">
              <thead className="bg-slate-50 text-[10px] uppercase font-mono tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">Rank</th>
                  <th className="py-3.5 px-6">Citizen</th>
                  <th className="py-3.5 px-6">Badges</th>
                  <th className="py-3.5 px-6">Impact Score</th>
                  <th className="py-3.5 px-6 text-right">Civic Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { rank: 1, name: "Sneha Nair", points: 840, impact: 98, badges: ["Reporter", "Community Hero", "City Guardian"] },
                  { rank: 2, name: "Aarav Sharma", points: 450, impact: 88, badges: ["Reporter", "Community Hero", "Eco Guardian"] },
                  { rank: 3, name: "Priyal Das", points: 310, impact: 84, badges: ["First Responder", "Reporter"] },
                  { rank: 4, name: "Rohan Gupta", points: 280, impact: 79, badges: ["Reporter"] }
                ].map((user, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-6 font-mono font-bold text-blue-500">#{user.rank}</td>
                    <td className="py-4 px-6 font-bold text-slate-800">{user.name}</td>
                    <td className="py-4 px-6">
                      <div className="flex gap-1">
                        {user.badges.map((b, i) => (
                          <span key={i} className="text-[9px] bg-blue-50 border border-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold">
                            {b}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-teal-600">{user.impact}%</td>
                    <td className="py-4 px-6 font-mono text-right font-bold text-slate-800">{user.points} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
