import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ShieldAlert, CheckCircle2, Award, Calendar, RefreshCw, Send, Plus, Trash2, Zap, CloudLightning, TreeDeciduous, CarFront, LayoutDashboard, Brain, Building2, Leaf } from 'lucide-react';
import { Complaint, ComplaintCategory, ComplaintStatus, Department, HotspotPrediction, User, UserRole } from '../types';

interface AdminDashboardProps {
  currentUser: User;
  departments: Department[];
  predictions: HotspotPrediction[];
  complaints: Complaint[];
  officers: any[];
  onAddOfficer: (name: string, department: string, zone: string) => void;
}

export default function AdminDashboard({
  currentUser,
  departments,
  predictions,
  complaints,
  officers,
  onAddOfficer,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'departments' | 'predictions' | 'digital-twin'>('analytics');
  
  // Officer form states
  const [officerName, setOfficerName] = useState('');
  const [officerDept, setOfficerDept] = useState('Roads & Infrastructure');
  const [officerZone, setOfficerZone] = useState('Zone Alpha');

  // Chart 1 Data: Complaint Trends (Last 6 Months)
  const trendData = [
    { name: 'Jan', Filed: 120, Resolved: 98 },
    { name: 'Feb', Filed: 180, Resolved: 145 },
    { name: 'Mar', Filed: 210, Resolved: 189 },
    { name: 'Apr', Filed: 290, Resolved: 220 },
    { name: 'May', Filed: 350, Resolved: 310 },
    { name: 'Jun', Filed: complaints.length + 420, Resolved: complaints.filter(c => c.status === ComplaintStatus.RESOLVED).length + 380 }
  ];

  // Chart 2 Data: Complaints by Category
  const categories = Object.values(ComplaintCategory);
  const categoryChartData = categories.map((cat) => {
    const count = complaints.filter(c => c.category === cat).length;
    return { name: cat, value: count || 1 }; // default 1 for elegant chart rendering in prototype
  });

  const COLORS = ['#6366F1', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#14B8A6', '#F97316', '#3B82F6'];

  // Carbon Impact calculations
  const totalCarbonSaved = complaints
    .filter(c => c.status === ComplaintStatus.RESOLVED)
    .reduce((acc, curr) => acc + (curr.carbonSavedKg || 10), 0) + 1284; // historical base + active

  const treeEquivalence = Math.round(totalCarbonSaved / 22); // 1 mature tree absorbs ~22kg CO2 yearly
  const carEquivalence = Math.round(totalCarbonSaved / 4.6); // typical car emits ~4.6kg CO2 per 10 miles

  const handleCreateOfficer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerName.trim()) return;
    onAddOfficer(officerName, officerDept, officerZone);
    setOfficerName('');
    alert(`Municipality Officer "${officerName}" created and assigned to ${officerDept}!`);
  };

  return (
    <div className="space-y-6" id="admin-dashboard-container">
      {/* Tab Selectors */}
      <div className="flex overflow-x-auto gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/50">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-xs rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer ${activeTab === 'analytics' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-550 hover:text-slate-800 hover:bg-slate-50/50'}`}
        >
          <LayoutDashboard className="w-4 h-4" /> Global Analytics
        </button>
        <button
          onClick={() => setActiveTab('departments')}
          className={`px-4 py-2 text-xs rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer ${activeTab === 'departments' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-550 hover:text-slate-800 hover:bg-slate-50/50'}`}
        >
          <Building2 className="w-4 h-4" /> Department Controls
        </button>
        <button
          onClick={() => setActiveTab('predictions')}
          className={`px-4 py-2 text-xs rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer ${activeTab === 'predictions' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-550 hover:text-slate-800 hover:bg-slate-50/50'}`}
        >
          <Brain className="w-4 h-4" /> AI Predictions Dashboard
        </button>
        <button
          onClick={() => setActiveTab('digital-twin')}
          className={`px-4 py-2 text-xs rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer ${activeTab === 'digital-twin' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-550 hover:text-slate-800 hover:bg-slate-50/50'}`}
        >
          <Zap className="w-4 h-4" /> Smart Digital Twin View
        </button>
      </div>

      {/*tab 1: global analytics */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Carbon Impact ESG Panel */}
          <div className="p-6 bg-gradient-to-tr from-emerald-50/60 via-slate-50 to-indigo-50/60 border border-slate-200/80 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase tracking-widest flex items-center gap-1.5">
                <Leaf className="w-3.5 h-3.5" /> ESG Carbon Offset Dashboard
              </span>
              <h2 className="text-xl font-display font-bold text-slate-800">Carbon Savings Index</h2>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Repairs optimize vehicle drag metrics, prevent sanitation emissions, and stop fresh water pumping overhead.
              </p>
            </div>

            <div className="flex items-center gap-4 bg-white/80 p-4 rounded-2xl border border-slate-100 shadow-sm">
              <div className="p-3 bg-emerald-100/60 rounded-xl text-emerald-600">
                <TreeDeciduous className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-bold">Equiv. Mature Trees Planted</span>
                <span className="text-2xl font-bold font-mono text-emerald-600">{treeEquivalence}</span>
                <span className="text-[10px] text-slate-400 block font-medium">Absorbing CO₂ yearly</span>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/80 p-4 rounded-2xl border border-slate-100 shadow-sm">
              <div className="p-3 bg-indigo-100/60 rounded-xl text-indigo-600">
                <CarFront className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-bold">Road Vehicle Miles Curtailed</span>
                <span className="text-2xl font-bold font-mono text-indigo-600">-{carEquivalence * 10}</span>
                <span className="text-[10px] text-slate-400 block font-medium">Passenger car fuel savings</span>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Trend Chart */}
            <div className="p-6 clay-card bg-white border-none space-y-4">
              <span className="text-xs font-bold text-slate-400 uppercase block tracking-wider">Complaint Trends (Last 6 Months)</span>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorFiled" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#F1F5F9', borderRadius: '16px', color: '#1E293B', fontSize: '12px', fontWeight: 'bold', boxShadow: '0 4px 12px -2px rgba(0,0,0,0.05)' }} />
                    <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="Filed" stroke="#6366F1" strokeWidth={2} fillOpacity={1} fill="url(#colorFiled)" />
                    <Area type="monotone" dataKey="Resolved" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorResolved)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Chart */}
            <div className="p-6 clay-card bg-white border-none space-y-4">
              <span className="text-xs font-bold text-slate-400 uppercase block tracking-wider">Lodge Distribution by Category</span>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#F1F5F9', borderRadius: '16px', color: '#1E293B', fontSize: '12px', fontWeight: 'bold', boxShadow: '0 4px 12px -2px rgba(0,0,0,0.05)' }} />
                    <Legend wrapperStyle={{ fontSize: 10, fontWeight: 'bold' }} layout="vertical" align="right" verticalAlign="middle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/*tab 2: departments controls */}
      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Officer Form */}
          <div className="clay-card bg-white border-none p-6 space-y-4 lg:col-span-1 h-fit">
            <h3 className="font-display font-bold text-sm text-slate-800">Commission New Officer</h3>
            <p className="text-xs text-slate-500 font-medium">Register a new first-responder officer and assign their municipal zone coordinates.</p>

            <form onSubmit={handleCreateOfficer} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Officer Name</label>
                <input
                  type="text"
                  placeholder="Officer name (e.g. Kiran Sen)"
                  value={officerName}
                  onChange={(e) => setOfficerName(e.target.value)}
                  className="w-full clay-input py-2 px-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Department</label>
                <select
                  value={officerDept}
                  onChange={(e) => setOfficerDept(e.target.value)}
                  className="w-full clay-input py-2 px-3 text-xs bg-slate-50"
                >
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name} className="bg-white text-slate-800">{dept.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Territory Zone</label>
                <select
                  value={officerZone}
                  onChange={(e) => setOfficerZone(e.target.value)}
                  className="w-full clay-input py-2 px-3 text-xs bg-slate-50"
                >
                  <option value="Zone Alpha" className="bg-white text-slate-800">Zone Alpha (North Grid)</option>
                  <option value="Zone Beta" className="bg-white text-slate-800">Zone Beta (South Grid)</option>
                  <option value="Zone Gamma" className="bg-white text-slate-800">Zone Gamma (East Grid)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full clay-button py-2.5 text-xs font-bold"
              >
                Add Officer Node
              </button>
            </form>
          </div>

          {/* Department List overview */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display font-bold text-sm text-slate-800">Department Audits & Budgets</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {departments.map((dept) => {
                const percentBudget = Math.round((dept.budgetSpent / dept.budgetAllocated) * 100);
                const efficiency = Math.round((dept.resolvedCount / Math.max(1, dept.totalCount)) * 100);
                
                return (
                  <div key={dept.id} className="p-5 clay-card bg-white border-none space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-display font-bold text-sm text-slate-800 truncate">{dept.name}</h4>
                        <span className="text-[10px] text-blue-600 font-mono font-bold">Head: {dept.head}</span>
                      </div>
                      <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-mono font-bold">
                        {dept.zone}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      {/* Budget bar */}
                      <div className="flex justify-between text-[10px] text-slate-400 font-bold font-mono">
                        <span>Budget Spent: ${dept.budgetSpent.toLocaleString()}</span>
                        <span>{percentBudget}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${percentBudget}%` }} />
                      </div>

                      {/* Efficiency Bar */}
                      <div className="flex justify-between text-[10px] text-slate-400 font-bold font-mono mt-3">
                        <span>Resolution Efficiency:</span>
                        <span className="text-emerald-600 font-extrabold">{efficiency}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${efficiency}%` }} />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center border-t border-slate-100 pt-3 mt-1">
                      <div>
                        <span className="text-[9px] text-slate-400 block font-bold">Total</span>
                        <span className="font-mono font-bold text-slate-700 text-xs">{dept.totalCount}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-bold">Resolved</span>
                        <span className="font-mono font-bold text-emerald-600 text-xs">{dept.resolvedCount}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-bold">Officers</span>
                        <span className="font-mono font-bold text-blue-600 text-xs">{dept.activeOfficersCount}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/*tab 3: AI predictions */}
      {activeTab === 'predictions' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-display font-bold text-slate-800 flex items-center gap-1.5">
              <Brain className="w-5 h-5 text-indigo-500" />
              AI Hotspot Predictive Modelling
            </h2>
            <p className="text-xs text-slate-500 font-medium">Machine learning forecasting models processing historic report frequency, climate indicators, and sector density to predict localized failure zones.</p>
          </div>

          <div className="clay-card bg-white border-none overflow-hidden">
            <table className="w-full text-xs text-left text-slate-700">
              <thead className="bg-slate-50 text-[10px] uppercase font-mono tracking-wider text-slate-400 border-b border-slate-100 font-bold">
                <tr>
                  <th className="py-3 px-4">Risk Type</th>
                  <th className="py-3 px-4">Predicted Area</th>
                  <th className="py-3 px-4">Probability Score</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Pre-emptive Mitigation Strategy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {predictions.map((pred) => (
                  <tr key={pred.id} className="hover:bg-slate-50/50 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-800 flex items-center gap-2">
                      <ShieldAlert className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                      {pred.riskType}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-600">{pred.area}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ width: `${pred.riskScore}%` }} />
                        </div>
                        <span className="font-mono text-red-500 font-bold">{pred.riskScore}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-600">{pred.confidence}%</td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium italic">{pred.resourceSuggestion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/*tab 4: smart digital twin view */}
      {activeTab === 'digital-twin' && (
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-display font-bold text-slate-800">Smart City Digital Twin View</h2>
            <p className="text-xs text-slate-500 font-medium">Isometric sector monitoring representing direct IoT nodes, sewer levels, power grids, and streetlight illumination integrity.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Cybernet visualizer */}
            <div className="lg:col-span-3 clay-card bg-white border-none p-6 h-96 relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 bg-grid-pattern opacity-5" />
              
              {/* Central glowing orb */}
              <div className="absolute rounded-full w-48 h-48 bg-blue-50 border border-blue-100 animate-ping" style={{ animationDuration: '4s' }} />
              <div className="absolute rounded-full w-32 h-32 bg-teal-50 border border-teal-100 animate-ping" style={{ animationDuration: '6s' }} />

              <div className="z-10 text-center space-y-4">
                <CloudLightning className="w-12 h-12 text-blue-500 mx-auto animate-bounce" />
                <div className="space-y-1">
                  <span className="font-display font-bold text-slate-800 block">SENSUS DIGITAL CORE ACTIVE</span>
                  <span className="text-[10px] text-slate-400 font-bold font-mono">14,842 IoT Nodes reporting telemetric integrity</span>
                </div>
                <div className="grid grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl max-w-lg mx-auto">
                  <div className="text-center">
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Drainage Flows</span>
                    <span className="text-xs font-bold font-mono text-emerald-600">Normal (42%)</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Waste Bins</span>
                    <span className="text-xs font-bold font-mono text-amber-500">Moderate (68%)</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Grid Loads</span>
                    <span className="text-xs font-bold font-mono text-emerald-600">Stable (98.2%)</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Water PSI</span>
                    <span className="text-xs font-bold font-mono text-red-500">High (104 PSI)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Twin telemetry details */}
            <div className="lg:col-span-1 clay-card bg-white border-none p-5 space-y-4 text-xs">
              <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-wider block">Diagnostics Feed</span>

              {[
                { title: "Sewer Node #W4-34", detail: "PSI standard. Flowrate 12.5L/s.", ok: true },
                { title: "Illuminator #A21", detail: "High lux value. Output 42W.", ok: true },
                { title: "Waste Sensor #S-9", detail: "Level threshold 88%. Alert flag dispatched.", ok: false },
                { title: "Relay Transformer #E2", detail: "Internal Temp 42C. Optimal load.", ok: true }
              ].map((iot, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 truncate">{iot.title}</span>
                    <span className={`w-2 h-2 rounded-full ${iot.ok ? 'bg-emerald-400' : 'bg-amber-400 animate-ping'}`} />
                  </div>
                  <p className="text-slate-500 font-medium text-[10px]">{iot.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
