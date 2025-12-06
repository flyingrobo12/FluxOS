'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { submitUserMessage } from '@/app/actions/flux';
import SQLExecutor from '@/components/flux/sql-executor';

// EXPANDED SUGGESTIONS LIST
const SUGGESTIONS = [
  { label: "🏀 Live Sports Odds", prompt: "Show me live sports scores with win probabilities and betting odds." },
  { label: "🚀 Architect App", prompt: "Build a SpaceX launch control dashboard. Table: 'rockets' (name, fuel, status). Insert 4 rockets." },
  { label: "💹 Crypto Market", prompt: "Check the live crypto market prices and trends." },
  { label: "🗞️ Tech News", prompt: "Fetch the top trending stories from Hacker News." },
  { label: "🌦️ Global Weather", prompt: "Check real-time weather conditions for major global cities." },
];

export default function Home() {
  const [input, setInput] = useState('');
  const [conversation, setConversation] = useState<React.ReactNode[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    setShowSuggestions(false);
    setInput('');
    setIsLoading(true);

    const userBubble = (
      <div key={`user-${Date.now()}`} className="flex justify-end mb-6">
        <div className="bg-white border border-gray-100 text-gray-800 px-6 py-4 rounded-2xl rounded-tr-sm shadow-sm max-w-[80%] text-sm font-medium">
          {text}
        </div>
      </div>
    );
    setConversation(prev => [...prev, userBubble]);

    try {
      const response = await submitUserMessage(text);
      setConversation(prev => [...prev, response]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen relative overflow-hidden flex flex-col">
      <div className="hidden"><SQLExecutor sql="ANCHOR" /></div>

      <div className="flex-1 w-full max-w-4xl mx-auto p-4 pb-40 overflow-y-auto">
        {conversation.length === 0 && (
          <div className="mt-20 flex flex-col items-center text-center space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="w-20 h-20 bg-gradient-to-tr from-blue-500 to-cyan-400 rounded-3xl shadow-2xl shadow-blue-500/30 rotate-3" />
            <h1 className="text-5xl font-extrabold tracking-tight text-gray-900">FluxOS</h1>
            <p className="text-gray-500 text-lg max-w-md">Live Data • Generative UI • Agentic SQL</p>
          </div>
        )}

        <div className="mt-10 space-y-8">
          {conversation.map((node, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {node}
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-gray-400 text-xs font-mono ml-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
              PROCESSING DATA STREAM...
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#f2f2f7] via-[#f2f2f7]/90 to-transparent z-50">
        <div className="max-w-3xl mx-auto space-y-4">
          <AnimatePresence>
            {showSuggestions && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                className="flex gap-2 justify-center flex-wrap"
              >
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => handleSend(s.prompt)}
                    className="bg-white/80 backdrop-blur-md border border-gray-200/50 hover:bg-white hover:scale-105 transition-all px-4 py-2 rounded-full text-xs font-semibold text-gray-600 shadow-sm"
                  >
                    {s.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="flux-input-container relative flex items-center p-2"
          >
            <input
              className="w-full bg-transparent outline-none px-6 py-4 text-gray-800 placeholder:text-gray-400 font-medium"
              placeholder="Ask for Sports, Crypto, News, or Build an App..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="bg-black text-white rounded-full w-12 h-12 flex items-center justify-center hover:bg-gray-800 transition-colors disabled:opacity-50 shadow-lg"
            >
              →
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}