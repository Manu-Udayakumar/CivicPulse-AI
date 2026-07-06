import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, ShieldAlert, CheckCircle2, Waves, Eye, Thermometer, Layers, Search, RefreshCw, Radio, Compass, AlertCircle, Sparkles } from 'lucide-react';
import { Complaint, ComplaintSeverity, ComplaintStatus, HotspotPrediction } from '../types';
import { CITY_CENTER } from '../data/mockData';

interface MapDashboardProps {
  complaints: Complaint[];
  predictions: HotspotPrediction[];
  onSelectComplaint?: (complaint: Complaint) => void;
  selectedComplaintId?: string | null;
}

export default function MapDashboard({
  complaints,
  predictions,
  onSelectComplaint,
  selectedComplaintId,
}: MapDashboardProps) {
  const [mapMode, setMapMode] = useState<'standard' | 'satellite' | 'twin'>('standard');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showPredictions, setShowPredictions] = useState(false);
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredNode, setHoveredNode] = useState<any>(null);

  // Filter complaints
  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.category.toLowerCase().includes(searchQuery.toLowerCase());
    if (selectedZone === 'All') return matchesSearch;
    // Map coords to zones
    if (selectedZone === 'Zone Alpha') return c.latitude > CITY_CENTER.lat && matchesSearch;
    if (selectedZone === 'Zone Beta') return c.latitude <= CITY_CENTER.lat && matchesSearch;
    return matchesSearch;
  });

  // Calculate coordinates mapping for interactive container
  // lat center: 12.9716, lng center: 77.5946
  // We offset them to map nicely onto a 100% responsive SVG viewport (e.g., width 800, height 500)
  const mapCoords = (lat: number, lng: number) => {
    const dLat = lat - CITY_CENTER.lat;
    const dLng = lng - CITY_CENTER.lng;
    
    // Grid scaling factors
    const x = 50 + dLng * 12000;
    const y = 50 - dLat * 12000;
    return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
  };

  const getSeverityColor = (sev: ComplaintSeverity, status: ComplaintStatus) => {
    if (status === ComplaintStatus.RESOLVED) return '#10B981'; // Green
    if (sev === ComplaintSeverity.CRITICAL) return '#EF4444'; // Red
    if (sev === ComplaintSeverity.HIGH) return '#F97316'; // Orange
    if (sev === ComplaintSeverity.MEDIUM) return '#FBBF24'; // Yellow
    return '#3B82F6'; // Blue
  };

  return (
    <div className="relative w-full h-full min-h-[500px] flex flex-col md:flex-row gap-5 rounded-3xl overflow-hidden text-slate-800" id="map-sys-dashboard">
      {/* Sidebar Controls */}
      <div className="w-full md:w-80 shrink-0 flex flex-col gap-4 p-5 bg-white border-none clay-card rounded-3xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-base tracking-tight flex items-center gap-2 text-slate-800">
            <Compass className="w-5 h-5 text-blue-500 animate-spin" style={{ animationDuration: '6s' }} />
            Civic Twin Engine
          </h3>
          <span className="text-[10px] font-mono uppercase bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full border border-blue-100 flex items-center gap-1 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
            Live Sync
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search geo-coordinates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-slate-300 transition-all"
          />
        </div>

        {/* Map Layers */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Rendering Mode</label>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/50 rounded-xl">
            <button
              onClick={() => setMapMode('standard')}
              className={`py-1.5 px-2 text-[11px] rounded-lg transition-all font-bold ${mapMode === 'standard' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Standard
            </button>
            <button
              onClick={() => setMapMode('satellite')}
              className={`py-1.5 px-2 text-[11px] rounded-lg transition-all font-bold ${mapMode === 'satellite' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Satellite
            </button>
            <button
              onClick={() => setMapMode('twin')}
              className={`py-1.5 px-2 text-[11px] rounded-lg transition-all font-bold flex items-center justify-center gap-1 ${mapMode === 'twin' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <Sparkles className="w-3 h-3 text-blue-500 animate-pulse" /> Twin
            </button>
          </div>
        </div>

        {/* Filters & Toggles */}
        <div className="space-y-3">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Analytical Overlays</label>
          
          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-100/50 transition">
            <div className="flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-amber-500" />
              <div className="text-xs">
                <span className="block font-bold text-slate-700">Issue Heatmap</span>
                <span className="text-[10px] text-slate-400 font-bold">Visualize cluster densities</span>
              </div>
            </div>
            <button
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${showHeatmap ? 'bg-emerald-500' : 'bg-slate-200'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${showHeatmap ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-100/50 transition">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-blue-500 animate-pulse" />
              <div className="text-xs">
                <span className="block font-bold text-slate-700">AI Predictive Hotspots</span>
                <span className="text-[10px] text-slate-400 font-bold">Deep learning forecasts</span>
              </div>
            </div>
            <button
              onClick={() => setShowPredictions(!showPredictions)}
              className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${showPredictions ? 'bg-emerald-500' : 'bg-slate-200'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${showPredictions ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {/* Zones */}
        <div className="space-y-2 mt-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Municipal Sectors</label>
          <div className="space-y-1">
            {['All', 'Zone Alpha', 'Zone Beta'].map((zone) => (
              <button
                key={zone}
                onClick={() => setSelectedZone(zone)}
                className={`w-full text-left py-2 px-3 rounded-xl text-xs flex items-center justify-between border transition-all font-semibold ${selectedZone === zone ? 'bg-blue-50 text-blue-600 border-blue-150' : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100/50'}`}
              >
                <span>{zone}</span>
                <span className="text-[10px] bg-slate-100 border border-slate-200 px-1.5 py-0.2 rounded font-mono font-bold text-slate-500">
                  {zone === 'All' ? complaints.length : zone === 'Zone Alpha' ? complaints.filter(c => c.latitude > CITY_CENTER.lat).length : complaints.filter(c => c.latitude <= CITY_CENTER.lat).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Mini Legend */}
        <div className="mt-auto p-3 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] space-y-2 font-medium">
          <div className="font-mono text-slate-400 uppercase tracking-wider font-bold">Severity Legend</div>
          <div className="grid grid-cols-2 gap-2 text-slate-600">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" /> Critical</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> High</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> Medium</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Resolved</span>
          </div>
        </div>
      </div>

      {/* Main Map Visualizer */}
      <div className={`relative flex-1 rounded-3xl overflow-hidden flex flex-col justify-between p-5 min-h-[450px] transition-all duration-300 border ${mapMode === 'satellite' ? 'bg-neutral-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200/50 text-slate-800'}`}>
        {/* Map Canvas Backings */}
        <div className={`absolute inset-0 transition-all duration-700 ${mapMode === 'satellite' ? 'brightness-50 opacity-90' : 'opacity-100'}`}>
          {/* Decorative Grid Network to look like a friendly smart twin */}
          <div className={`absolute inset-0 bg-grid-pattern ${mapMode === 'satellite' ? 'opacity-40' : 'opacity-[0.12]'}`} />

          {/* Satellite Map simulation backdrop */}
          {mapMode === 'satellite' && (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05)_0%,transparent_70%)] bg-cover" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1600')" }}>
              <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
            </div>
          )}

          {/* Digital Twin cybernetic vectors */}
          {mapMode === 'twin' && (
            <svg className="absolute inset-0 w-full h-full text-blue-500/10" xmlns="http://www.w3.org/2000/svg">
              {/* Network connection nodes */}
              <circle cx="20%" cy="30%" r="20" stroke="rgba(59,130,246,0.15)" strokeWidth="1" strokeDasharray="4" fill="none" />
              <circle cx="70%" cy="65%" r="35" stroke="rgba(14,165,233,0.15)" strokeWidth="1" strokeDasharray="4" fill="none animate-pulse" />
              <line x1="20%" y1="30%" x2="50%" y2="50%" stroke="rgba(59,130,246,0.1)" strokeWidth="1.5" />
              <line x1="50%" y1="50%" x2="70%" y2="65%" stroke="rgba(14,165,233,0.1)" strokeWidth="1.5" />
              <line x1="10%" y1="80%" x2="50%" y2="50%" stroke="rgba(59,130,246,0.08)" strokeWidth="1.5" />
              {/* Power flows */}
              <path d="M 0 250 Q 400 100 800 250" fill="none" stroke="rgba(14,165,233,0.06)" strokeWidth="4" />
              <path d="M 0 350 Q 300 450 800 150" fill="none" stroke="rgba(59,130,246,0.06)" strokeWidth="4" />
            </svg>
          )}

          {/* General Roads Mock Overlays */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Horizontal transit arterial */}
            <line x1="0" y1="50" x2="100" y2="50" stroke={mapMode === 'satellite' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.04)'} strokeWidth="2" />
            <line x1="0" y1="50" x2="100" y2="50" stroke={mapMode === 'twin' ? 'rgba(59,130,246,0.15)' : mapMode === 'satellite' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'} strokeWidth="1" strokeDasharray="2" />
            
            {/* Vertical arterial */}
            <line x1="50" y1="0" x2="50" y2="100" stroke={mapMode === 'satellite' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.04)'} strokeWidth="2" />
            <line x1="50" y1="0" x2="50" y2="100" stroke={mapMode === 'twin' ? 'rgba(14,165,233,0.15)' : mapMode === 'satellite' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'} strokeWidth="1" strokeDasharray="2" />

            {/* Sub-streets */}
            <line x1="10" y1="0" x2="90" y2="100" stroke={mapMode === 'satellite' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)'} strokeWidth="1" />
            <line x1="90" y1="0" x2="10" y2="100" stroke={mapMode === 'satellite' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)'} strokeWidth="1" />
            
            {/* Sector Division Line */}
            <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(129,140,248,0.15)" strokeWidth="0.5" strokeDasharray="5" />
          </svg>

          {/* Heatmap Layer */}
          <AnimatePresence>
            {showHeatmap && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.65 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none overflow-hidden"
              >
                {/* Custom-blended glowing overlapping radial orbs at high-density spots */}
                {filteredComplaints.map((c) => {
                  const { x, y } = mapCoords(c.latitude, c.longitude);
                  const isSevere = c.severity === ComplaintSeverity.CRITICAL || c.severity === ComplaintSeverity.HIGH;
                  if (c.status === ComplaintStatus.RESOLVED) return null;
                  return (
                    <div
                      key={`heat-${c.id}`}
                      className="absolute rounded-full -translate-x-1/2 -translate-y-1/2"
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        width: isSevere ? '160px' : '90px',
                        height: isSevere ? '160px' : '90px',
                        background: isSevere
                          ? 'radial-gradient(circle, rgba(239,68,68,0.25) 0%, rgba(239,68,68,0) 70%)'
                          : 'radial-gradient(circle, rgba(245,158,11,0.18) 0%, rgba(245,158,11,0) 70%)',
                      }}
                    />
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Top Header Indicators */}
        <div className="z-10 flex items-center justify-between w-full pointer-events-none">
          <div className={`px-3 py-1.5 rounded-xl text-[11px] font-mono flex items-center gap-2 pointer-events-auto transition ${mapMode === 'satellite' ? 'bg-black/60 border border-white/10 text-white' : 'bg-white border border-slate-200/60 text-slate-700 shadow-sm'}`}>
            <Compass className="w-3.5 h-3.5 text-blue-500" />
            <span>Center Node: 12.9716° N, 77.5946° E</span>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <div className={`px-3 py-1.5 rounded-xl text-[11px] font-mono flex items-center gap-2 transition ${mapMode === 'satellite' ? 'bg-black/60 border border-white/10 text-white' : 'bg-white border border-slate-200/60 text-slate-700 shadow-sm'}`}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Sensus Smart Grid Active</span>
            </div>
          </div>
        </div>

        {/* Interactive Overlay Nodes / Map Pins */}
        <div className="absolute inset-0 z-10">
          {/* Complaints Pins */}
          {filteredComplaints.map((c) => {
            const { x, y } = mapCoords(c.latitude, c.longitude);
            const isSelected = selectedComplaintId === c.id;
            const pinColor = getSeverityColor(c.severity, c.status);
            
            return (
              <motion.div
                key={c.id}
                className="absolute"
                style={{ left: `${x}%`, top: `${y}%` }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.2, zIndex: 40 }}
                onClick={() => onSelectComplaint?.(c)}
              >
                {/* Ripple glow animation for high/critical active issues */}
                {(c.severity === ComplaintSeverity.CRITICAL || c.severity === ComplaintSeverity.HIGH) && c.status !== ComplaintStatus.RESOLVED && (
                  <div
                    className="absolute -inset-3 rounded-full animate-ping opacity-25"
                    style={{ backgroundColor: pinColor, animationDuration: '2s' }}
                  />
                )}

                <button
                  className={`
                    w-6 h-6 rounded-full -translate-x-1/2 -translate-y-1/2 flex items-center justify-center shadow-lg cursor-pointer border transition-all duration-300
                    ${isSelected ? 'scale-125 ring-2 ring-white border-white' : 'border-white/20'}
                  `}
                  style={{ backgroundColor: pinColor }}
                  title={c.title}
                  onMouseEnter={() => setHoveredNode({ ...c, type: 'complaint' })}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {c.status === ComplaintStatus.RESOLVED ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-white" />
                  )}
                </button>
              </motion.div>
            );
          })}

          {/* AI Hotspots Predictions Layer */}
          {showPredictions && predictions.map((pred) => {
            const { x, y } = mapCoords(pred.coordinates.lat, pred.coordinates.lng);
            return (
              <motion.div
                key={pred.id}
                className="absolute"
                style={{ left: `${x}%`, top: `${y}%` }}
                initial={{ scale: 0, rotate: 45 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.15, zIndex: 30 }}
              >
                <div className="absolute -inset-4 rounded-full bg-blue-500/15 animate-pulse" />
                <button
                  className="w-7 h-7 bg-white border-2 border-blue-400 rounded-lg -translate-x-1/2 -translate-y-1/2 flex items-center justify-center text-blue-500 cursor-pointer shadow-md hover:scale-110 transition"
                  onMouseEnter={() => setHoveredNode({ ...pred, type: 'prediction' })}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  <Radio className="w-4 h-4 text-blue-500 animate-pulse" />
                </button>
              </motion.div>
            );
          })}

          {/* Tooltip Popup on Hover */}
          <AnimatePresence>
            {hoveredNode && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute z-50 bg-white border border-slate-200 p-4 rounded-2xl shadow-xl w-60 text-xs pointer-events-none text-slate-700"
                style={{
                  left: `${mapCoords(hoveredNode.latitude || hoveredNode.coordinates?.lat, hoveredNode.longitude || hoveredNode.coordinates?.lng).x}%`,
                  top: `${mapCoords(hoveredNode.latitude || hoveredNode.coordinates?.lat, hoveredNode.longitude || hoveredNode.coordinates?.lng).y - 8}%`,
                  transform: 'translateX(-50%) translateY(-100%)',
                }}
              >
                {hoveredNode.type === 'complaint' ? (
                  <div className="space-y-2 text-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded font-bold">
                        {hoveredNode.category}
                      </span>
                      <span className={`font-mono text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${hoveredNode.status === ComplaintStatus.RESOLVED ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                        {hoveredNode.status}
                      </span>
                    </div>
                    <div className="font-bold text-slate-800 tracking-tight text-xs">{hoveredNode.title}</div>
                    <div className="text-slate-600 line-clamp-2 font-medium">{hoveredNode.description}</div>
                    <div className="text-[10px] text-slate-450 flex items-center justify-between border-t border-slate-100 pt-1.5 font-bold font-mono">
                      <span>Affected: {hoveredNode.citizensAffected} citizens</span>
                      <span className="text-amber-600">Score: {hoveredNode.priorityScore}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5 text-slate-700">
                    <div className="flex items-center justify-between text-blue-600 font-mono text-[9px] uppercase font-bold">
                      <span>AI RISK PREDICTION</span>
                      <span>Conf: {hoveredNode.confidence}%</span>
                    </div>
                    <div className="font-bold text-slate-800">{hoveredNode.riskType}</div>
                    <div className="text-slate-600 font-medium">Area: {hoveredNode.area}</div>
                    <div className="text-[10px] bg-blue-50 text-blue-700 p-1.5 rounded border border-blue-100 mt-1 font-medium leading-normal">
                      {hoveredNode.resourceSuggestion}
                    </div>
                    <div className="text-[9px] text-slate-450 font-mono font-bold">Timeframe: {hoveredNode.predictedTimeframe}</div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Status bar / map overlays footer */}
        <div className={`z-10 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 w-full text-xs transition ${mapMode === 'satellite' ? 'bg-black/60 border border-white/10 text-white' : 'bg-white border border-slate-200/60 text-slate-700 shadow-sm'}`}>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className={mapMode === 'satellite' ? 'text-white/50' : 'text-slate-400 font-bold'}>Total Active:</span>
              <span className={`font-bold font-mono ${mapMode === 'satellite' ? 'text-white' : 'text-slate-800'}`}>{complaints.filter(c => c.status !== ComplaintStatus.RESOLVED).length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={mapMode === 'satellite' ? 'text-white/50' : 'text-slate-400 font-bold'}>Resolved:</span>
              <span className="font-bold font-mono text-emerald-600">{complaints.filter(c => c.status === ComplaintStatus.RESOLVED).length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={mapMode === 'satellite' ? 'text-white/50' : 'text-slate-400 font-bold'}>Upvotes Cast:</span>
              <span className="font-bold font-mono text-blue-600">{complaints.reduce((acc, curr) => acc + curr.upvotes, 0)}</span>
            </div>
          </div>

          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase ${mapMode === 'satellite' ? 'text-white/40' : 'text-slate-400 font-bold'}`}>
            <span>Grid Status</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block mx-1" />
            <span className="text-emerald-500">Optimal</span>
          </div>
        </div>
      </div>
    </div>
  );
}
