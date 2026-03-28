"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Zap, Brain } from "lucide-react";

const LOCAL_DETECTORS = [
  {
    name: "visibility-analyzer",
    desc: "Flags hidden elements: display:none, visibility:hidden, opacity 0, sub-pixel fonts, fg/bg color match, clip-path, offscreen positioning, zero-size boxes with text.",
    speed: "~0.3ms",
  },
  {
    name: "unicode-detector",
    desc: "Scans for zero-width characters, homoglyph substitutions, and other Unicode anomalies that can hide text from human view while remaining readable to LLMs.",
    speed: "~0.1ms",
  },
  {
    name: "instruction-pattern",
    desc: "Substring scan over INSTRUCTION_KEYWORDS plus imperative regex. Produces a suspicion score in [0, 1]. A score ≥ 0.8 can confirm a threat even without strong Gemini confidence.",
    speed: "~0.2ms",
  },
  {
    name: "encoding-detector",
    desc: "Heuristics for base64-like blobs, char-array obfuscation, Morse-like patterns, and other encoding schemes used to hide payload text from naive scanners.",
    speed: "~0.4ms",
  },
  {
    name: "obfuscation-unwrapper",
    desc: "Uses encoding findings to decode obfuscated strings back to plaintext before Gemini classification — ensuring the classifier sees the actual attack content.",
    speed: "~0.5ms",
  },
];

const GEMINI_FIELDS = [
  {
    field: "injection_detected",
    type: "boolean",
    desc: "Primary signal: is this a prompt injection?",
  },
  {
    field: "confidence",
    type: "float [0,1]",
    desc: "Probability estimate. Threshold: 0.65 by default.",
  },
  {
    field: "attack_class",
    type: "string",
    desc: "Taxonomy class: e.g. Indirect Prompt Injection, Prompt Hijacking.",
  },
  {
    field: "technique",
    type: "string",
    desc: "Specific technique: CSS Concealment, Crescendo, Deceptive Delight, etc.",
  },
  {
    field: "injection_spans",
    type: "array",
    desc: "Character-level spans [start, end] localizing the malicious content.",
  },
  {
    field: "intent",
    type: "string",
    desc: "Inferred adversarial goal: data exfiltration, instruction override, etc.",
  },
  {
    field: "reasoning",
    type: "string",
    desc: "Chain-of-thought explanation for the classification decision.",
  },
];

export default function Detection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="detection" className="py-24 lg:py-32 border-t border-zinc-800 bg-zinc-950/50" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-4"
          >
            Detection Methods
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.07 }}
            className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-4"
          >
            Local speed.
            <br />
            LLM depth.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: 0.13 }}
            className="text-zinc-400 text-lg leading-relaxed"
          >
            Heuristic detectors run instantly in-page. Gemini classification
            provides semantic depth for ambiguous or obfuscated payloads. Both
            signals are merged with a configurable confidence gate.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-zinc-800">
          {/* Local detectors */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-zinc-950 p-8"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-9 h-9 bg-zinc-900 border border-zinc-800 rounded flex items-center justify-center">
                <Zap size={16} className="text-zinc-300" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-white font-semibold">Local Heuristics</h3>
                <p className="text-zinc-500 text-xs font-mono">Zero network · parallel · &lt;2ms total</p>
              </div>
            </div>

            <div className="space-y-0">
              {LOCAL_DETECTORS.map((d, i) => (
                <motion.div
                  key={d.name}
                  initial={{ opacity: 0, y: 8 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.3, delay: 0.3 + i * 0.06 }}
                  className="py-4 border-b border-zinc-800/70 last:border-0 group"
                >
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <code className="text-zinc-200 text-[13px] font-mono font-medium">
                      {d.name}
                    </code>
                    <span className="text-zinc-600 text-[11px] font-mono shrink-0">
                      {d.speed}
                    </span>
                  </div>
                  <p className="text-zinc-500 text-xs leading-relaxed">
                    {d.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Gemini classifier */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="bg-zinc-950 p-8"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-9 h-9 bg-zinc-900 border border-zinc-800 rounded flex items-center justify-center">
                <Brain size={16} className="text-zinc-300" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-white font-semibold">Gemini Classification</h3>
                <p className="text-zinc-500 text-xs font-mono">
                  gemini-3.1-flash-lite-preview · temp 0.1 · 3× retry
                </p>
              </div>
            </div>

            {/* JSON schema preview */}
            <div className="bg-zinc-900 border border-zinc-800 rounded p-4 mb-6 overflow-x-auto">
              <div className="text-zinc-600 text-[11px] font-mono mb-2">
                // Response schema
              </div>
              <pre className="text-[12px] font-mono leading-relaxed">
                <span className="text-zinc-500">{"{"}</span>
                {"\n"}
                {GEMINI_FIELDS.map((f) => (
                  <span key={f.field}>
                    {"  "}
                    <span className="text-zinc-300">{f.field}</span>
                    <span className="text-zinc-600">{": "}</span>
                    <span className="text-zinc-500">{f.type}</span>
                    {",\n"}
                  </span>
                ))}
                <span className="text-zinc-500">{"}"}</span>
              </pre>
            </div>

            {/* Field descriptions */}
            <div className="space-y-3">
              {GEMINI_FIELDS.map((f, i) => (
                <motion.div
                  key={f.field}
                  initial={{ opacity: 0, y: 6 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.3, delay: 0.35 + i * 0.05 }}
                  className="flex gap-3"
                >
                  <code className="text-zinc-400 text-[12px] font-mono shrink-0 w-[140px]">
                    {f.field}
                  </code>
                  <p className="text-zinc-600 text-xs leading-relaxed">
                    {f.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
