"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const STEPS = [
  {
    num: "01",
    title: "Input Detection",
    description:
      "Text enters the pipeline from any of the 6 engines — DOM mutation, clipboard paste, copy event, session stream, image OCR, or manual scan. Each carries metadata: source engine, page URL, tab ID.",
    tags: ["DOM", "CLIPBOARD", "SESSION", "COPY", "IMAGE", "SCAN"],
    code: "analyzeText(text, source, options)",
  },
  {
    num: "02",
    title: "Local Heuristics",
    description:
      "Four fast, zero-network detectors run in parallel: unicode anomaly scanning (zero-width chars, homoglyphs), instruction pattern matching with keyword + imperative regex, encoding detection (base64, char arrays, Morse), and visibility analysis.",
    tags: ["Unicode", "Instruction Pattern", "Encoding", "Visibility"],
    code: "Promise.all([unicode, instruction, encoding])",
  },
  {
    num: "03",
    title: "Gemini Classification",
    description:
      "If local heuristics fire, text exceeds 150 chars, the source is CLIPBOARD or SCAN, or forceClassifier is set — a structured prompt is sent to Gemini. The model returns a JSON object with injection_detected, confidence, attack_class, technique, injection_spans, reasoning.",
    tags: ["gemini-3.1-flash-lite-preview", "JSON schema", "3× retry"],
    code: "callGemini(buildSingleTurnPrompt(text))",
  },
  {
    num: "04",
    title: "Threat Confirmation",
    description:
      "A threat is confirmed when Gemini signals injection with confidence ≥ threshold (default 0.65), OR when the instruction suspicion score alone exceeds 0.8 — ensuring high-confidence local finds cannot be suppressed by a weak LLM response.",
    tags: ["threshold: 0.65", "suspicion ≥ 0.8", "multi-signal merge"],
    code: "confirmed = (gemini && conf ≥ threshold) || suspicion ≥ 0.8",
  },
  {
    num: "05",
    title: "Taxonomy + Severity",
    description:
      "Confirmed threats are mapped to a hierarchical CrowdStrike-style taxonomy (attack class → technique). Severity is scored from confidence bands: CRITICAL ≥ 0.9, HIGH ≥ 0.75, MEDIUM ≥ 0.6, LOW otherwise. Unicode + encoding co-occurrence bumps severity one tier.",
    tags: ["CRITICAL", "HIGH", "MEDIUM", "LOW"],
    code: "mapToTaxonomyPath(class, technique)",
  },
  {
    num: "06",
    title: "Persist & Notify",
    description:
      "The threat object is persisted to chrome.storage.local (max 100 entries, newest-first). The service worker receives THREAT_DETECTED and updates the badge with count and severity color. The content script fires remediations and updates the in-page UI.",
    tags: ["chrome.storage.local", "badge", "remediation"],
    code: "persistAndBroadcastThreat(threat)",
  },
];

export default function Pipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="pipeline" className="py-24 lg:py-32 border-t border-zinc-800" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="max-w-2xl mb-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-4"
          >
            Threat Pipeline
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.07 }}
            className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-4"
          >
            Every threat.
            <br />
            One pipeline.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: 0.13 }}
            className="text-zinc-400 text-lg"
          >
            Six deterministic stages transform raw text or image data into a
            classified, severity-scored, remediated threat object — in
            milliseconds.
          </motion.p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Vertical connector line */}
          <div className="absolute left-[39px] top-0 bottom-0 w-px bg-zinc-800 hidden lg:block" aria-hidden />

          <div className="space-y-0">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: -20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{
                  duration: 0.45,
                  delay: 0.15 + i * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex gap-8 group"
              >
                {/* Step number */}
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className={`w-[52px] h-[52px] rounded-full border flex items-center justify-center shrink-0 z-10 transition-colors duration-200 font-mono text-sm font-bold
                    ${
                      i === 0
                        ? "bg-zinc-900 border-zinc-600 text-white"
                        : "bg-zinc-950 border-zinc-800 text-zinc-500 group-hover:border-zinc-600 group-hover:text-zinc-300"
                    }`}
                  >
                    {step.num}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="w-px flex-1 bg-zinc-800 my-2 min-h-[40px] lg:hidden" />
                  )}
                </div>

                {/* Content */}
                <div
                  className={`flex-1 pb-12 ${
                    i < STEPS.length - 1 ? "border-b border-zinc-800/40" : ""
                  } lg:pb-14 pt-2`}
                >
                  <h3 className="text-white font-semibold text-xl mb-2 tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-zinc-400 text-sm leading-relaxed mb-4 max-w-2xl">
                    {step.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {step.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-mono px-2 py-0.5 bg-zinc-900 border border-zinc-800 rounded text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <code className="text-zinc-600 text-[12px] font-mono">
                    {step.code}
                  </code>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
