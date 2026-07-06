import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Mic, MicOff, RefreshCw, Volume2, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  isSimulated?: boolean;
}

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Welcome to CivicPulse AI! I'm your Smart City Coordinator. I can draft report details from photos, explain civic point rewards, estimate carbon savings, or assist in scheduling repairs. How can I help you shape our city today?",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordingTimer = useRef<NodeJS.Timeout | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Voice recording simulation
  const startRecording = () => {
    setIsRecording(true);
    setRecordingSeconds(0);
    recordingTimer.current = setInterval(() => {
      setRecordingSeconds(s => s + 1);
    }, 1000);
  };

  const stopRecordingAndTranscribe = async () => {
    if (recordingTimer.current) clearInterval(recordingTimer.current);
    setIsRecording(false);
    setIsLoading(true);

    // Simulate speech-to-text transcription delay
    setTimeout(() => {
      const simulatedTranscripts = [
        "There is massive solid waste piling up on Indiranagar road, please clean it up.",
        "How many civic reward points do I need to reach Top Volunteer rank?",
        "Are there any water leakages reported in Sector 12?",
        "What is our city's current carbon savings index?"
      ];
      const selected = simulatedTranscripts[Math.floor(Math.random() * simulatedTranscripts.length)];
      setInput(selected);
      setIsLoading(false);
    }, 1500);
  };

  const sendMessage = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    const userMsg: Message = {
      id: 'user-' + Date.now(),
      role: 'user',
      text: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      // Build simple chat history
      const history = messages.slice(-5).map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText, history })
      });

      const data = await res.json();
      
      setMessages(prev => [...prev, {
        id: 'bot-' + Date.now(),
        role: 'assistant',
        text: data.text || "I'm having trouble connecting right now, but our smart city nodes are fully active!",
        timestamp: new Date(),
        isSimulated: data.simulation
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: 'bot-' + Date.now(),
        role: 'assistant',
        text: "I was unable to reach our AI central server. Please verify your internet connection or check back later.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestionChips = [
    { label: "Report garbage heap", prompt: "I want to report an overflowing garbage heap near Sector 4." },
    { label: "How to earn Civic Points?", prompt: "Can you explain the gamification rewards, civic points, and leaderboard system?" },
    { label: "What is Carbon Savings?", prompt: "How does CivicPulse calculate carbon offset and ESG scores of resolving issues?" },
    { label: "Check disaster warnings", prompt: "Are there any active disaster emergency alerts or critical flood risk zones?" }
  ];

  return (
    <div className="flex flex-col h-[550px] clay-card overflow-hidden" id="chatbot-assistant-panel">
      {/* Assistant Header */}
      <div className="flex items-center justify-between p-4 bg-slate-50/80 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-2xl border border-blue-200/50 shadow-sm">
            <Bot className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-display font-bold flex items-center gap-1.5 text-slate-800">
              CivicPulse AI Smart Pilot
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            </div>
            <div className="text-[10px] text-slate-500 font-mono font-bold">Powered by Gemini 3.5 Flash</div>
          </div>
        </div>
        <div className="text-[10px] font-mono text-slate-500 font-bold flex items-center gap-1 bg-slate-100/80 px-2.5 py-1 rounded-full border border-slate-200/40 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
          Always Online
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={m.id}
              className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center border text-xs ${isUser ? 'bg-blue-600 border-blue-500 text-white shadow-sm font-bold' : 'bg-slate-100 border-slate-200 text-blue-600 shadow-sm'}`}>
                {isUser ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
              </div>
              <div className="space-y-1">
                <div className={`p-3 rounded-2xl text-xs leading-relaxed ${isUser ? 'bg-blue-600 text-white rounded-tr-none shadow-sm font-medium' : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-none shadow-sm font-medium'}`}>
                  {m.text}
                </div>
                {m.isSimulated && (
                  <div className="text-[9px] font-mono text-amber-600 flex items-center gap-1 font-bold">
                    <AlertCircle className="w-3 h-3" /> Note: operating in offline simulation mode.
                  </div>
                )}
                <span className={`text-[9px] text-slate-400 font-mono block ${isUser ? 'text-right' : 'text-left'}`}>
                  {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="w-8 h-8 rounded-full shrink-0 bg-slate-100 border border-slate-200 flex items-center justify-center text-blue-600 shadow-sm">
              <Bot className="w-4.5 h-4.5 animate-bounce" />
            </div>
            <div className="bg-white border border-slate-200/80 p-3 rounded-2xl rounded-tl-none text-xs text-slate-500 font-medium flex items-center gap-2 shadow-sm">
              <RefreshCw className="w-3.5 h-3.5 text-blue-500 animate-spin" />
              Pilot is drafting response...
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Chips */}
      {messages.length === 1 && (
        <div className="px-4 pb-3 shrink-0 bg-slate-50/30">
          <div className="flex flex-wrap gap-1.5">
            {suggestionChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(chip.prompt)}
                className="text-[10px] font-bold bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-800 py-1.5 px-3 rounded-full cursor-pointer transition shadow-sm"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input controls */}
      <div className="p-4 bg-slate-50/80 border-t border-slate-100 shrink-0 space-y-3">
        {isRecording && (
          <div className="bg-red-50 border border-red-100 p-2.5 rounded-2xl flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span className="text-xs font-mono font-bold text-red-600">Capturing vocal frequency... {recordingSeconds}s</span>
            </div>
            <button
              onClick={stopRecordingAndTranscribe}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition shadow-sm hover:shadow"
            >
              Done & Process
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Voice Mic Toggle */}
          {!isRecording ? (
            <button
              onClick={startRecording}
              className="p-2.5 bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-850 hover:bg-slate-200/60 rounded-xl cursor-pointer transition shrink-0 shadow-sm"
              title="Speak to Assistant"
            >
              <Mic className="w-4.5 h-4.5" />
            </button>
          ) : (
            <button
              onClick={() => {
                if (recordingTimer.current) clearInterval(recordingTimer.current);
                setIsRecording(false);
              }}
              className="p-2.5 bg-red-100 border border-red-200 text-red-600 rounded-xl cursor-pointer transition shrink-0 animate-pulse shadow-sm"
            >
              <MicOff className="w-4.5 h-4.5" />
            </button>
          )}

          <input
            type="text"
            placeholder="Ask AI Pilot..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') sendMessage();
            }}
            disabled={isLoading || isRecording}
            className="flex-1 clay-input py-2.5 px-3.5 text-xs text-slate-800 placeholder:text-slate-400 font-medium"
          />

          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            className="p-2.5 text-white rounded-xl cursor-pointer transition shrink-0 flex items-center justify-center bg-gradient-to-tr from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 shadow-md shadow-blue-500/10 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
