"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const STATS = [
  { value: 6, suffix: "", label: "Detection engines" },
  { value: 0, suffix: "", label: "Backend servers" },
  { value: 250, suffix: "ms", label: "Avg. latency" },
  { value: 100, suffix: "%", label: "Local analysis" },
  { value: 4, suffix: "", label: "LLM platforms" },
  { value: 3, suffix: "×", label: "Retry resilience" },
];

function AnimatedNumber({
  value,
  suffix,
  inView,
}: {
  value: number;
  suffix: string;
  inView: boolean;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1200;
    const fps = 60;
    const steps = (duration / 1000) * fps;
    const increment = value / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, 1000 / fps);

    return () => clearInterval(timer);
  }, [inView, value]);

  return (
    <span>
      {value === 0 ? "0" : display}
      {suffix}
    </span>
  );
}

export default function TrustBar() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="border-y border-zinc-800 bg-zinc-950 relative overflow-hidden">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 grid-pattern-dense opacity-40" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-0">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: i * 0.06, ease: "easeOut" }}
              className={`flex flex-col items-center justify-center py-6 px-4 ${
                i < STATS.length - 1
                  ? "border-r border-zinc-800 last:border-r-0"
                  : ""
              } ${i < 3 ? "border-b border-zinc-800 lg:border-b-0" : ""}`}
            >
              <div className="text-3xl font-bold text-white tracking-tight mb-1 tabular-nums font-mono">
                {stat.suffix === "ms" && inView ? (
                  <span>
                    &lt;
                    <AnimatedNumber value={stat.value} suffix={stat.suffix} inView={inView} />
                  </span>
                ) : (
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} inView={inView} />
                )}
              </div>
              <div className="text-zinc-500 text-[11px] font-mono uppercase tracking-widest text-center">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
