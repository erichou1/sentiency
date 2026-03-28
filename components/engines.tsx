"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Eye,
  Clipboard,
  Copy,
  MessageSquare,
  Image,
  Search,
} from "lucide-react";

const ENGINES = [
  {
    icon: Eye,
    name: "DOM Engine",
    tag: "DOM",
    description:
      "Watches every DOM mutation with a MutationObserver. Isolates visually hidden text — zero-size fonts, opacity 0, offscreen elements — and runs the full threat pipeline before users interact.",
    detail: "250ms debounce · MutationObserver · Subtree scanning",
    metric: "4,000+",
    metricLabel: "nodes analyzed",
  },
  {
    icon: Clipboard,
    name: "Clipboard Guard",
    tag: "CLIPBOARD",
    description:
      "Intercepts every paste event before content reaches its destination field. Handles plain text and image pastes alike. Blocks, sanitizes, or passes through based on threat classification.",
    detail: "beforeinput · paste capture · image files",
    metric: "8",
    metricLabel: "char minimum",
  },
  {
    icon: Copy,
    name: "Copy Scanner",
    tag: "COPY",
    description:
      "Fires on the native copy event and scans selected text exceeding the minimum threshold. Warns you when adversarial content has been silently copied from a compromised page.",
    detail: "copy capture · selection.toString()",
    metric: "20",
    metricLabel: "char threshold",
  },
  {
    icon: MessageSquare,
    name: "Session Monitor",
    tag: "SESSION",
    description:
      "Active on ChatGPT, Claude, Gemini, and other LLM platforms. Observes assistant streaming, waits for message stability, then runs single-turn and trajectory analysis over a sliding window.",
    detail: "Crescendo · Deceptive Delight · in-session protocol",
    metric: "12",
    metricLabel: "turn window",
  },
  {
    icon: Image,
    name: "Image Analysis",
    tag: "IMAGE",
    description:
      "Sends clipboard image pastes and sidebar uploads to Gemini's multimodal endpoint. Extracts visible text, detects injections embedded in screenshots, diagrams, or documents.",
    detail: "inlineData · mimeType · OCR + classify",
    metric: "4MB",
    metricLabel: "max image size",
  },
  {
    icon: Search,
    name: "Manual Scan",
    tag: "SCAN",
    description:
      "Right-click any selection and choose 'Scan selection with Sentiency', or use the keyboard shortcut. Works on any page, any text, without waiting for automatic triggers.",
    detail: "context menu · ⌘⇧S · getSelection()",
    metric: "On-demand",
    metricLabel: "any page",
  },
];

const TAG_STYLES: Record<string, string> = {
  DOM: "bg-zinc-800 text-zinc-300",
  CLIPBOARD: "bg-zinc-800 text-zinc-300",
  COPY: "bg-zinc-800 text-zinc-300",
  SESSION: "bg-zinc-800 text-zinc-300",
  IMAGE: "bg-zinc-800 text-zinc-300",
  SCAN: "bg-zinc-800 text-zinc-300",
};

export default function Engines() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="engines" className="py-24 lg:py-32 relative" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Section header */}
        <div className="max-w-2xl mb-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-4"
          >
            Detection Engines
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.07 }}
            className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-4"
          >
            Six engines.
            <br />
            One shield.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: 0.13 }}
            className="text-zinc-400 text-lg leading-relaxed"
          >
            Every vector of prompt injection is covered — from hidden DOM text to
            clipboard payloads, image steganography, and multi-turn session
            manipulation.
          </motion.p>
        </div>

        {/* Engine grid */}
        <div id="features" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-800">
          {ENGINES.map((engine, i) => {
            const Icon = engine.icon;
            return (
              <motion.div
                key={engine.tag}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.4,
                  delay: 0.1 + i * 0.07,
                  ease: "easeOut",
                }}
                className="bg-zinc-950 p-8 group hover:bg-zinc-900 transition-colors duration-200 cursor-default"
              >
                {/* Icon + tag */}
                <div className="flex items-start justify-between mb-5">
                  <div className="w-10 h-10 bg-zinc-900 group-hover:bg-zinc-800 border border-zinc-800 group-hover:border-zinc-700 rounded flex items-center justify-center transition-colors duration-200">
                    <Icon size={18} className="text-zinc-300" strokeWidth={1.5} />
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded ${TAG_STYLES[engine.tag]}`}
                  >
                    {engine.tag}
                  </span>
                </div>

                {/* Name */}
                <h3 className="text-white font-semibold text-lg mb-2 tracking-tight">
                  {engine.name}
                </h3>

                {/* Description */}
                <p className="text-zinc-400 text-sm leading-relaxed mb-5">
                  {engine.description}
                </p>

                {/* Separator */}
                <div className="border-t border-zinc-800 pt-4 mt-auto">
                  {/* Metrics row */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white font-mono text-xl font-bold tracking-tight">
                      {engine.metric}
                    </span>
                    <span className="text-zinc-500 text-xs font-mono">
                      {engine.metricLabel}
                    </span>
                  </div>

                  {/* Tech detail */}
                  <code className="text-zinc-600 text-[11px] font-mono">
                    {engine.detail}
                  </code>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
