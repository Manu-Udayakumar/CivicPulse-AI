import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, MapPin, Brain, ShieldAlert, Award, ChevronRight, Zap, Globe, Leaf } from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
}

export default function LandingPage({ onEnterApp }: LandingPageProps) {
  return (
    <div className="relative min-h-screen bg-transparent text-slate-700 overflow-hidden flex flex-col justify-between" id="landing-hero-page">
      {/* Glow Orbs background */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-400/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-teal-400/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Top Navbar */}
      <header className="z-10 w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-blue-500 to-teal-400 text-white rounded-xl shadow-lg shadow-blue-500/20">
            <Globe className="w-5 h-5" />
          </div>
          <span className="font-display font-extrabold text-lg tracking-tight text-slate-850">
            CivicPulse AI
          </span>
        </div>

        <button
          onClick={onEnterApp}
          className="bg-slate-100 hover:bg-slate-200 border border-slate-200/50 text-slate-600 hover:text-slate-800 font-bold text-xs py-2.5 px-5 rounded-full cursor-pointer transition flex items-center gap-1 shadow-sm"
        >
          Launch Core Pilot <ChevronRight className="w-4 h-4" />
        </button>
      </header>

      {/* Hero Body */}
      <main className="z-10 w-full max-w-5xl mx-auto px-6 py-12 text-center space-y-8 flex flex-col justify-center items-center my-auto">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 border border-blue-200/50 px-4 py-1.5 rounded-full text-xs font-bold"
        >
          <Sparkles className="w-4 h-4 text-blue-500 animate-spin" style={{ animationDuration: '4s' }} />
          Smart City Infrastructure Standard v2.6
        </motion.div>

        {/* Display Header */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-display font-extrabold tracking-tight text-slate-900 leading-tight max-w-3xl"
        >
          Simple & Approachable Civic Resolutions
        </motion.h1>

        {/* Description text */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed font-sans font-medium"
        >
          Helping citizens connect with local departments and crews. Snap a picture of local issues, let our AI handle the routing, and track progress together as a community.
        </motion.p>

        {/* CTA triggers */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
        >
          <button
            onClick={onEnterApp}
            className="w-full sm:w-auto clay-button py-3.5 px-8 font-bold text-white shadow-lg cursor-pointer flex items-center justify-center gap-1"
          >
            Access Prototype Console <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Feature Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-12 text-left w-full"
        >
          {[
            {
              icon: <Brain className="w-5 h-5 text-blue-500" />,
              title: "Gemini Vision Scans",
              desc: "Upload photo evidence. Server-side Gemini vision models automatically generate descriptions, priority rankings, and route cases."
            },
            {
              icon: <ShieldAlert className="w-5 h-5 text-red-500" />,
              title: "Smart Priority Engine",
              desc: "Dynamic scheduling scoring that merges severity, upvotes, age, and local population density to optimize dispatcher resources."
            },
            {
              icon: <Leaf className="w-5 h-5 text-teal-500" />,
              title: "ESG & Carbon Tracking",
              desc: "Resolving water leakages, garbage dumps, or broken lighting calculates local carbon savings equivalent for gamified points."
            }
          ].map((feat, idx) => (
            <div
              key={idx}
              className="p-6 clay-card space-y-2.5 transition-all duration-300 hover:scale-[1.01] hover:shadow-md"
            >
              <div className="p-2 bg-slate-100 border border-slate-200/50 rounded-xl w-fit">
                {feat.icon}
              </div>
              <h3 className="font-display font-bold text-sm text-slate-800">{feat.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>

      {/* Footer credits */}
      <footer className="z-10 border-t border-slate-200/50 py-5 text-center text-[10px] text-slate-400 font-mono tracking-wider font-bold w-full uppercase">
        CIVICPULSE AI PLATFORM © 2026 • BUILT FOR SMART CITY INITIATIVES
      </footer>
    </div>
  );
}

interface ArrowRightProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

function ArrowRight({ className }: ArrowRightProps) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
  );
}
