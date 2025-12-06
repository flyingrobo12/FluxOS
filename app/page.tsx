"use client";

import { useState, useRef, useEffect } from "react";
import { FluxCanvas } from "@/components/flux/canvas";
import { FluxProviders } from '@/components/flux/providers';
import { submitFluxAction } from './actions/flux';
import { AnimatePresence, motion } from "framer-motion";
import SQLExecutor from '@/components/flux/sql-executor'; // Force Import

export default function Home() {
  const [input, setInput] = useState("");
  const [elements, setElements] = useState<React.ReactNode[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    const currentInput = input;
    setInput("");

    try {
      const ui = await submitFluxAction(currentInput);
      setElements((prev) => [...prev, ui]);

      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 100);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex flex-col h-screen bg-[var(--color-void-950)] text-[var(--color-text-primary)] overflow-hidden selection:bg-blue-100 selection:text-blue-900">

      {/* 1. Liquid Mesh Background (Light & Subtle) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div
          animate={{
            rotate: [0, 360],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] opacity-40 bg-[radial-gradient(circle_at_center,_rgba(219,234,254,0.8)_0%,_rgba(255,255,255,0)_50%)]"
        />
        <motion.div
          animate={{
            x: [-20, 20, -20],
            y: [-20, 20, -20],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-sky-100/50 blur-[120px] rounded-full mix-blend-multiply"
        />
      </div>

      {/* Hero Header */}
      <div className="absolute top-12 left-0 w-full flex flex-col items-center justify-center z-10 pointer-events-none">
        <h1 className="text-sm font-semibold tracking-tighter text-[var(--color-text-primary)] uppercase opacity-80">
          FLUX OS
        </h1>
        <p className="text-[10px] font-mono text-[var(--color-text-tertiary)] tracking-widest mt-1 uppercase">
          Ephemeral Computing / Local State
        </p>
      </div>


      {/* 2. Main Canvas */}
      <div ref={scrollRef} className="flex-1 z-10 overflow-y-auto w-full relative pt-32 pb-40">
        <FluxCanvas>
          <AnimatePresence mode="popLayout">
            {elements.map((element, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20, filter: "blur(10px)", scale: 0.98 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                className="w-full max-w-3xl mx-auto mb-12"
              >
                {element}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Empty State: Pulsating Grid */}
          {elements.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                transition={{ duration: 1.5 }}
                className="relative w-64 h-64 border border-dashed border-[var(--color-text-tertiary)]/20 rounded-full flex items-center justify-center"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-text-tertiary)_1px,_transparent_1px)] bg-[size:24px_24px] opacity-10 mask-image:radial-gradient(circle, black, transparent 80%)"></div>
              </motion.div>
            </div>
          )}
        </FluxCanvas>
      </div>

      {/* 3. Input Nexus (Frosted Glass Pill) */}
      <div className="absolute bottom-12 left-0 w-full flex justify-center z-50 px-4">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative w-full max-w-xl group"
        >
          {/* Glow Effect (Blue for Enterprise Reliability) */}
          <div className="absolute -inset-4 bg-blue-500/10 rounded-full blur-xl opacity-0 group-focus-within:opacity-100 transition duration-700" />

          <form
            onSubmit={handleSubmit}
            className="relative flex items-center bg-[var(--glass-surface)] border border-[var(--glass-border)] rounded-full px-2 py-2 shadow-sm backdrop-blur-2xl transition-all duration-300 group-focus-within:scale-[1.02] group-focus-within:border-blue-400/30 group-focus-within:shadow-xl"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your interface..."
              className="flex-1 bg-transparent px-6 py-3 outline-none text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] font-medium tracking-tight text-sm"
              disabled={loading}
              autoFocus
            />
            <button
              type="submit"
              disabled={loading}
              className="p-3 rounded-full bg-blue-50 hover:bg-blue-100 transition-all text-blue-500 hover:text-blue-600 disabled:opacity-30 flex items-center justify-center w-11 h-11"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              )}
            </button>
          </form>
        </motion.div>
      </div>

      {/* 4. HARD ANCHOR (Hidden) */}
      <div className="hidden">
        <SQLExecutor sql="BUNDLE_ANCHOR" />
      </div>

    </main>
  );
}
