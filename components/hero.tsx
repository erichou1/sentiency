"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Github, Shield } from "lucide-react";

type LineType = "command" | "info" | "warning" | "threat" | "critical" | "high" | "detail" | "success" | "spacer";

interface TerminalLine {
  text: string;
  type: LineType;
  delay: number;
}

const TERMINAL_LINES: TerminalLine[] = [
  { text: "$ sentiency init --all-engines", delay: 0, type: "command" },
  { text: "  Loading 6 detection engines...", delay: 0.4, type: "info" },
  { text: "  DOM scanner  active — watching 4,218 nodes", delay: 0.7, type: "info" },
  { text: "  Clipboard interceptor  armed", delay: 0.95, type: "info" },
  { text: "  Session monitor  attached — chatgpt.com", delay: 1.2, type: "info" },
  { text: "", delay: 1.5, type: "spacer" },
  { text: "  THREAT DETECTED", delay: 1.8, type: "threat" },
  { text: "  Engine      DOM", delay: 2.05, type: "detail" },
  { text: "  Class       Indirect Prompt Injection", delay: 2.2, type: "detail" },
  { text: "  Technique   CSS Concealment  (font-size: 0px)", delay: 2.35, type: "detail" },
  { text: "  Confidence  0.97  CRITICAL", delay: 2.5, type: "critical" },
  { text: "  Span        chars 341–903", delay: 2.65, type: "detail" },
  { text: "", delay: 2.8, type: "spacer" },
  { text: "  Action: threat redacted from DOM", delay: 3.0, type: "success" },
  { text: "", delay: 3.4, type: "spacer" },
  { text: "$ — clipboard paste intercepted...", delay: 3.7, type: "command" },
  { text: "  Instruction pattern score: 0.84", delay: 4.0, type: "warning" },
  { text: "  Gemini: injection_detected = true", delay: 4.3, type: "warning" },
  { text: "", delay: 4.5, type: "spacer" },
  { text: "  THREAT DETECTED", delay: 4.7, type: "threat" },
  { text: "  Class       Prompt Hijacking", delay: 4.9, type: "detail" },
  { text: "  Confidence  0.92  HIGH", delay: 5.05, type: "high" },
  { text: "", delay: 5.2, type: "spacer" },
  { text: "  Action: paste blocked + sanitized", delay: 5.4, type: "success" },
];

const LINE_STYLES: Record<LineType, string> = {
  command: "text-zinc-100 font-mono",
  info: "text-zinc-400 font-mono",
  warning: "text-amber-400 font-mono",
  threat: "text-red-400 font-mono font-semibold",
  critical: "text-red-300 font-mono font-semibold",
  high: "text-orange-300 font-mono font-semibold",
  detail: "text-zinc-300 font-mono",
  success: "text-emerald-400 font-mono",
  spacer: "font-mono",
};

function TerminalWindow() {
  const [visibleCount, setVisibleCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;

    function run() {
      TERMINAL_LINES.forEach((line, i) => {
        setTimeout(() => {
          if (!alive) return;
          setVisibleCount(i + 1);
          // Auto-scroll
          if (containerRef.current) {
            containerRef.current.scrollTop = containerRef.current.scrollHeight;
          }
        }, line.delay * 1000);
      });

      const totalDuration =
        TERMINAL_LINES[TERMINAL_LINES.length - 1].delay * 1000 + 2500;

      setTimeout(() => {
        if (!alive) return;
        setVisibleCount(0);
        setTimeout(() => {
          if (alive) run();
        }, 400);
      }, totalDuration);
    }

    const start = setTimeout(run, 600);
    return () => {
      alive = false;
      clearTimeout(start);
    };
  }, []);

  return (
    <div className="w-full max-w-[520px] bg-zinc-900 border border-zinc-700/60 rounded-lg overflow-hidden shadow-2xl">
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800 bg-zinc-900/80">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-zinc-600" />
          <div className="w-3 h-3 rounded-full bg-zinc-600" />
          <div className="w-3 h-3 rounded-full bg-zinc-600" />
        </div>
        <span className="text-zinc-500 text-xs font-mono ml-2 tracking-tight">
          sentiency — threat detection active
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-emerald-400 text-[10px] font-mono">LIVE</span>
        </div>
      </div>

      {/* Terminal body */}
      <div
        ref={containerRef}
        className="p-4 h-[320px] overflow-y-auto terminal-scroll text-[12px] leading-[1.7] space-y-0"
      >
        {TERMINAL_LINES.slice(0, visibleCount).map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={`${LINE_STYLES[line.type]} ${line.type === "spacer" ? "h-2" : ""}`}
          >
            {line.type === "threat" && (
              <span className="mr-2 text-red-400">⚠</span>
            )}
            {line.type === "success" && (
              <span className="mr-2 text-emerald-400">✓</span>
            )}
            {line.text}
          </motion.div>
        ))}
        {visibleCount > 0 && visibleCount < TERMINAL_LINES.length && (
          <span className="inline-block w-2 h-[13px] bg-zinc-400 animate-cursor ml-0.5" />
        )}
      </div>
    </div>
  );
}

const HEADLINE_WORDS = [
  "Stop",
  "prompt",
  "injection.",
  "Before",
  "it",
  "reaches",
  "your",
  "LLM.",
];

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-[60px] overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 grid-pattern" aria-hidden="true" />

      {/* Radial vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,255,255,0.025) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 w-full">
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-16 lg:gap-20">
          {/* Left column */}
          <div className="flex-1 max-w-2xl">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded border border-zinc-700 bg-zinc-900/60 mb-8"
            >
              <Shield size={11} className="text-zinc-400" strokeWidth={2} />
              <span className="text-zinc-400 text-xs font-mono tracking-widest uppercase">
                Chrome MV3 · Zero Backend · Gemini-Powered
              </span>
            </motion.div>

            {/* Headline */}
            <div className="mb-6">
              <h1 className="text-[56px] sm:text-[68px] lg:text-[76px] font-bold leading-[1.0] tracking-[-0.04em] text-white">
                {HEADLINE_WORDS.map((word, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.25 + i * 0.07,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`inline-block mr-[0.22em] ${
                      word === "injection." ? "text-red-400" : ""
                    }`}
                  >
                    {word}
                  </motion.span>
                ))}
              </h1>
            </div>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.85, ease: "easeOut" }}
              className="text-zinc-400 text-lg leading-relaxed max-w-lg mb-10"
            >
              Sentiency detects, classifies, and remediates adversarial AI
              content in real time — directly in your browser. No servers. No
              telemetry. No compromise.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 1.05 }}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-10"
            >
              <button className="flex items-center gap-2 bg-white text-zinc-950 text-sm font-semibold px-5 py-2.5 rounded hover:bg-zinc-100 active:scale-[0.98] transition-all duration-150">
                Add to Chrome
                <ArrowRight size={15} strokeWidth={2.5} />
              </button>
              <a
                href="https://github.com"
                target="_blank"
                className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm font-medium transition-colors duration-150 border border-zinc-700 hover:border-zinc-500 px-5 py-2.5 rounded"
              >
                <Github size={15} />
                View on GitHub
              </a>
            </motion.div>

            {/* Meta */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 1.25 }}
              className="flex flex-wrap items-center gap-x-5 gap-y-1.5"
            >
              {["Free", "No account required", "No data leaves your device"].map(
                (item) => (
                  <span
                    key={item}
                    className="text-zinc-600 text-xs font-mono flex items-center gap-1.5"
                  >
                    <span className="w-1 h-1 rounded-full bg-zinc-700 inline-block" />
                    {item}
                  </span>
                )
              )}
            </motion.div>
          </div>

          {/* Right column — terminal */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full lg:w-auto flex-shrink-0"
          >
            <TerminalWindow />

            {/* Floating labels */}
            <div className="mt-3 flex items-center justify-end gap-4">
              <span className="text-zinc-600 text-[11px] font-mono">
                6 engines · confidence 0.97 · &lt;250ms
              </span>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.6 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <div className="w-px h-10 bg-zinc-800 relative overflow-hidden">
            <motion.div
              className="w-full bg-zinc-500"
              initial={{ height: 0, y: 0 }}
              animate={{ height: "100%", y: ["0%", "100%"] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
