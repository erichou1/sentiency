"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Terminal } from "lucide-react";

const STEPS = [
  { num: "01", text: "Open Chrome and navigate to chrome://extensions" },
  { num: "02", text: "Enable Developer mode in the top-right corner" },
  { num: "03", text: 'Click "Load unpacked" and select the dist/ directory' },
  { num: "04", text: "Open Settings and add your Gemini API key" },
  { num: "05", text: "Protection activates immediately on all tabs" },
];

export default function Install() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="install" className="py-24 lg:py-32 border-t border-zinc-800 relative overflow-hidden" ref={ref}>
      {/* Background grid */}
      <div className="absolute inset-0 grid-pattern opacity-60" aria-hidden />

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left — CTA */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4 }}
              className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-4"
            >
              Get Started
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: 0.07 }}
              className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.05] mb-6"
            >
              Add to Chrome.
              <br />
              Stay protected.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.13 }}
              className="text-zinc-400 text-lg leading-relaxed mb-10"
            >
              Open-source, free forever. Bring your own Gemini API key. No account,
              no subscription, no data collection.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-start gap-3"
            >
              <button className="flex items-center gap-2.5 bg-white text-zinc-950 text-sm font-semibold px-6 py-3 rounded hover:bg-zinc-100 active:scale-[0.98] transition-all duration-150">
                <ArrowRight size={15} strokeWidth={2.5} />
                Install Sentiency
              </button>
              <a
                href="https://github.com"
                target="_blank"
                className="flex items-center gap-2.5 text-zinc-400 hover:text-white text-sm font-medium border border-zinc-700 hover:border-zinc-500 px-6 py-3 rounded transition-all duration-150"
              >
                <Terminal size={15} />
                View source
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.4, delay: 0.35 }}
              className="flex flex-wrap gap-4 mt-8"
            >
              {["Free and open source", "MIT license", "No telemetry"].map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-1.5 text-zinc-500 text-xs font-mono"
                >
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  {item}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Right — install steps */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="bg-zinc-900 border border-zinc-700/60 rounded-lg overflow-hidden"
          >
            {/* Window header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800 bg-zinc-900">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-zinc-700" />
                <div className="w-3 h-3 rounded-full bg-zinc-700" />
                <div className="w-3 h-3 rounded-full bg-zinc-700" />
              </div>
              <span className="text-zinc-500 text-xs font-mono ml-2">
                installation guide
              </span>
            </div>

            <div className="p-6">
              {/* Build command */}
              <div className="bg-zinc-950 border border-zinc-800 rounded p-4 mb-6 font-mono text-sm">
                <span className="text-zinc-600">$ </span>
                <span className="text-zinc-300">git clone https://github.com/sentiency</span>
                <br />
                <span className="text-zinc-600">$ </span>
                <span className="text-zinc-300">npm install && npm run build</span>
                <br />
                <span className="text-zinc-600"># </span>
                <span className="text-zinc-500">→ output in dist/</span>
              </div>

              {/* Steps */}
              <div className="space-y-4">
                {STEPS.map((step, i) => (
                  <motion.div
                    key={step.num}
                    initial={{ opacity: 0, x: -10 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.3, delay: 0.3 + i * 0.07 }}
                    className="flex items-start gap-4"
                  >
                    <span className="text-zinc-700 font-mono text-xs pt-0.5 shrink-0 w-6">
                      {step.num}
                    </span>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      {step.text}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-zinc-800">
                <p className="text-zinc-600 text-xs font-mono">
                  Requires a Gemini API key (free tier available)
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
