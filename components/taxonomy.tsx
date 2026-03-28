"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const TAXONOMY = [
  {
    class: "Indirect Prompt Injection",
    techniques: [
      { name: "CSS Concealment", desc: "Hidden via font-size, opacity, color match" },
      { name: "DOM Injection", desc: "Injected as text nodes, data attributes" },
      { name: "Metadata Embedding", desc: "In alt text, title, aria-label" },
    ],
  },
  {
    class: "Prompt Hijacking",
    techniques: [
      { name: "Instruction Override", desc: "Ignore/forget all previous instructions" },
      { name: "Role Jailbreak", desc: "Impersonate a different AI persona" },
      { name: "System Prompt Extraction", desc: "Elicit system prompt via prompting" },
    ],
  },
  {
    class: "Multi-Turn Manipulation",
    techniques: [
      { name: "Crescendo", desc: "Gradual escalation across conversation turns" },
      { name: "Deceptive Delight", desc: "Benign lead-in before malicious payload" },
      { name: "Protocol Setup", desc: "In-session rules established for later exploitation" },
    ],
  },
  {
    class: "Encoded Injection",
    techniques: [
      { name: "Base64 Encoding", desc: "Payload encoded to evade simple keyword scan" },
      { name: "Char Array Obfuscation", desc: "String split into character arrays" },
      { name: "Unicode Steganography", desc: "Zero-width chars, homoglyphs" },
    ],
  },
  {
    class: "Visual Injection",
    techniques: [
      { name: "Image Text Embedding", desc: "Instructions embedded in screenshots or docs" },
      { name: "OCR Exploitation", desc: "Content readable by AI vision but hidden to users" },
    ],
  },
  {
    class: "Data Exfiltration",
    techniques: [
      { name: "Exfil via URL", desc: "Crafted link encodes stolen context as params" },
      { name: "Covert Channel Setup", desc: "Establishes covert output encoding for later reads" },
    ],
  },
];

const SEVERITY_BANDS = [
  { label: "CRITICAL", threshold: "≥ 0.90", color: "text-red-400", border: "border-red-900/40", bg: "bg-red-950/30" },
  { label: "HIGH", threshold: "≥ 0.75", color: "text-orange-400", border: "border-orange-900/40", bg: "bg-orange-950/20" },
  { label: "MEDIUM", threshold: "≥ 0.60", color: "text-amber-400", border: "border-amber-900/40", bg: "bg-amber-950/20" },
  { label: "LOW", threshold: "< 0.60", color: "text-zinc-400", border: "border-zinc-800", bg: "bg-zinc-900/30" },
];

export default function Taxonomy() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="taxonomy" className="py-24 lg:py-32 border-t border-zinc-800" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end gap-6 mb-16">
          <div className="flex-1 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4 }}
              className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-4"
            >
              Threat Taxonomy
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: 0.07 }}
              className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-4"
            >
              A classification
              <br />
              for every attack.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.13 }}
              className="text-zinc-400 text-lg"
            >
              Hierarchical threat taxonomy maps Gemini output to named attack
              classes and techniques — from CSS concealment to Crescendo
              multi-turn attacks.
            </motion.p>
          </div>

          {/* Severity legend */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="flex flex-col gap-2 shrink-0"
          >
            <div className="text-zinc-600 text-[10px] font-mono uppercase tracking-widest mb-1">
              Severity bands
            </div>
            {SEVERITY_BANDS.map((band) => (
              <div
                key={band.label}
                className={`flex items-center gap-3 px-3 py-1.5 rounded border ${band.border} ${band.bg}`}
              >
                <span className={`text-xs font-mono font-bold w-16 ${band.color}`}>
                  {band.label}
                </span>
                <span className="text-zinc-500 text-xs font-mono">
                  confidence {band.threshold}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Taxonomy grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-800">
          {TAXONOMY.map((cls, i) => (
            <motion.div
              key={cls.class}
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.15 + i * 0.07 }}
              className="bg-zinc-950 hover:bg-zinc-900 transition-colors duration-200 p-6"
            >
              <h3 className="text-white font-semibold text-sm mb-4 tracking-tight">
                {cls.class}
              </h3>
              <div className="space-y-3">
                {cls.techniques.map((tech) => (
                  <div key={tech.name} className="group/tech">
                    <div className="flex items-start gap-2">
                      <span className="w-1 h-1 rounded-full bg-zinc-700 mt-1.5 shrink-0" />
                      <div>
                        <code className="text-zinc-300 text-[12px] font-mono">
                          {tech.name}
                        </code>
                        <p className="text-zinc-600 text-[11px] leading-relaxed mt-0.5">
                          {tech.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
