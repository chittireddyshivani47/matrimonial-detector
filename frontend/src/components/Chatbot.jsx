import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../context/AuthContext';

const BOT_RESPONSES = {
  greet: ["Hello! I'm MatriShield AI Assistant. How can I help you detect fake profiles today?", "Hi there! Ask me anything about fake profile detection or how MatriShield works."],
  fake_score: ["The fake score ranges from 0–100%. A score above 65% indicates high risk of a fake profile. 35–65% is medium risk, and below 35% is considered low risk."],
  how_it_works: ["MatriShield analyzes profiles using NLP — checking for suspicious keywords, unrealistic claims, contact patterns, financial red flags, and profile completeness to assign a fake probability score."],
  red_flags: ["Common red flags include: urgency in messages, requests for money transfers, oil rig/military occupation claims, refusal to video call, stock-like photos, and too-good-to-be-true income claims."],
  trust_score: ["The Trust Score is the inverse of the Fake Score, broken down into Identity, Financial, Communication, and Profile Quality dimensions to give you a holistic view."],
  report: ["You can report a suspicious profile using the '🚩 Report Profile' button on the analysis results page. Your report helps protect others."],
  safe: ["Even if a profile shows low risk, always: verify identity through video call, involve family members, meet in public places, and never send money to someone you haven't met in person."],
  image: ["For image analysis, upload the profile photo using the image upload option. We check file size, naming patterns, and metadata for stock photo indicators."],
  default: ["Great question! MatriShield helps detect fake matrimonial profiles using AI. Try analyzing a profile to see it in action!", "I'm here to help! You can use the Analyze Profile page to scan any matrimonial profile for authenticity."]
};

function getResponse(message) {
  const lower = message.toLowerCase();
  if (lower.match(/\b(hi|hello|hey|namaste|greet)\b/)) return BOT_RESPONSES.greet[Math.floor(Math.random() * 2)];
  if (lower.includes('score') || lower.includes('percentage') || lower.includes('%')) return BOT_RESPONSES.fake_score[0];
  if (lower.match(/\b(how|work|detect|analyze|analyse)\b/)) return BOT_RESPONSES.how_it_works[0];
  if (lower.match(/\b(red flag|suspicious|warning|sign)\b/)) return BOT_RESPONSES.red_flags[0];
  if (lower.includes('trust')) return BOT_RESPONSES.trust_score[0];
  if (lower.includes('report')) return BOT_RESPONSES.report[0];
  if (lower.match(/\b(safe|protect|precaution|careful)\b/)) return BOT_RESPONSES.safe[0];
  if (lower.includes('image') || lower.includes('photo') || lower.includes('picture')) return BOT_RESPONSES.image[0];
  return BOT_RESPONSES.default[Math.floor(Math.random() * 2)];
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "👋 Hi! I'm your MatriShield assistant. Ask me about fake profile detection!", ts: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', text: input.trim(), ts: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
    const response = getResponse(userMsg.text);
    setMessages(prev => [...prev, { role: 'bot', text: response, ts: new Date() }]);
    setTyping(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const quickQuestions = [
    "What is a fake score?",
    "Common red flags?",
    "How to stay safe?",
    "How does it work?"
  ];

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 
                   flex items-center justify-center shadow-xl shadow-amber-500/30 hover:scale-110 transition-transform duration-200"
        title="MatriShield Assistant"
      >
        {open ? (
          <svg width="22" height="22" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
            <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="22" height="22" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-slate-950 animate-pulse-slow" />
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 flex flex-col animate-slide-up">
          <div className="card border-amber-500/20 flex flex-col h-[480px] overflow-hidden p-0">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-b border-slate-700 px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-sm">🛡️</div>
              <div>
                <div className="text-sm font-semibold text-white">MatriShield AI</div>
                <div className="text-xs text-green-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" /> Online
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="chat-bubble-bot flex items-center gap-1">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick questions */}
            <div className="px-3 py-2 flex gap-1.5 flex-wrap border-t border-slate-700">
              {quickQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => { setInput(q); }}
                  className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded-full transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-slate-700 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask me anything..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="w-9 h-9 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 flex items-center justify-center transition-colors shrink-0"
              >
                <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
