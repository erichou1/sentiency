"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Lock, HardDrive, Wifi, Layers, RefreshCw } from "lucide-react";

const PRINCIPLES = [
  {
    icon: Lock,
    title: "No backend. Ever.",
    description:
      "Sentiency has no server infrastructure. There is no API to compromise, no data warehouse to breach. The entire detection pipeline runs inside Chrome's renderer process.",
  },
  {
    icon: HardDrive,
    title: "Local-first storage",
    description:
      "All settings, threat logs, and session history are stored in chrome.storage.local — on your machine, under your control, never synchronized to any external service.",
  },
  {
    icon: Wifi,
    title: "Minimal network footprint",
    description:
      "The only outbound connection is to the Gemini API with your own key. No analytics, no telemetry, no beacons. You control the key; you control the data.",
  },
  {
    icon: Layers,
    title: "Shadow DOM isolation",
    description:
      "The in-page UI is mounted in a Shadow DOM with extracted CSS, preventing page styles from leaking in or extension styles from leaking out. No class conflicts, no visual contamination.",
  },
  {
    icon: RefreshCw,
    title: "Manifest V3 architecture",
    description:
      "Built on Chrome's latest extension platform. Service workers replace persistent background pages, reducing resource usage and attack surface. All permissions are declared upfront.",
  },
];

const PERMISSIONS = [
  { name: "activeTab", desc: "Access current tab content on user action" },
  { name: "scripting", desc: "Inject content scripts programmatically" },
  { name: "storage", desc: "Local settings and threat log persistence" },
  { name: "clipboardRead", desc: "Intercepting paste operations" },
  { name: "clipboardWrite", desc: "Sanitizing clipboard content on block" },
  { name: "sidePanel", desc: "Threat log and settings side panel" },
  { name: "tabs", desc: "Badge + session cleanup on tab close" },
  { name: "contextMenus", desc: "Right-click scan selection" },
];

export default function Architecture() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="architecture" className="py-24 lg:py-32 border-t border-zinc-800 bg-zinc-950/50" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-4"
          >
            Security Architecture
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.07 }}
            className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-4"
          >
            Built for your
            <br />
            browser. Not
            <br />
            their servers.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: 0.13 }}
            className="text-zinc-400 text-lg leading-relaxed"
          >
            A security tool that is itself a privacy risk adds no value. Sentiency
            was designed from the ground up to keep all data local.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-px bg-zinc-800">
          {/* Principles — left 3 cols */}
          <div className="lg:col-span-3 bg-zinc-950 p-0">
            <div className="grid grid-cols-1 gap-px bg-zinc-800">
              {PRINCIPLES.map((p, i) => {
                const Icon = p.icon;
                return (
                  <motion.div
                    key={p.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.4, delay: 0.15 + i * 0.07 }}
                    className="bg-zinc-950 hover:bg-zinc-900 transition-colors duration-200 p-6 flex gap-4"
                  >
                    <div className="w-8 h-8 bg-zinc-900 border border-zinc-800 rounded flex items-center justify-center shrink-0 mt-0.5">
                      <Icon size={15} className="text-zinc-400" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-sm mb-1 tracking-tight">
                        {p.title}
                      </h3>
                      <p className="text-zinc-500 text-xs leading-relaxed">
                        {p.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Permissions — right 2 cols */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="lg:col-span-2 bg-zinc-950 p-8"
          >
            <div className="text-zinc-500 text-[11px] font-mono uppercase tracking-widest mb-6">
              manifest.json permissions
            </div>

            <div className="space-y-0">
              {PERMISSIONS.map((perm, i) => (
                <motion.div
                  key={perm.name}
                  initial={{ opacity: 0, y: 6 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
                  className="py-3 border-b border-zinc-800/60 last:border-0 flex items-start gap-3"
                >
                  <code className="text-zinc-300 text-[12px] font-mono shrink-0 w-[130px] mt-0.5">
                    {perm.name}
                  </code>
                  <p className="text-zinc-600 text-[11px] leading-relaxed">
                    {perm.desc}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-zinc-800">
              <div className="text-zinc-500 text-[11px] font-mono uppercase tracking-widest mb-4">
                host_permissions
              </div>
              <div className="space-y-2">
                <code className="block text-zinc-400 text-[12px] font-mono">&lt;all_urls&gt;</code>
                <code className="block text-zinc-400 text-[12px] font-mono">
                  https://generativelanguage.googleapis.com/*
                </code>
              </div>
              <p className="text-zinc-600 text-[11px] mt-3 leading-relaxed">
                All-URLs access required for content script. Generative Language
                API for Gemini classification only.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
