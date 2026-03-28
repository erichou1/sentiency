"use client";

import Link from "next/link";
import { Github, ExternalLink } from "lucide-react";

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#pipeline" },
    { label: "Threat Taxonomy", href: "#taxonomy" },
    { label: "Security Model", href: "#architecture" },
  ],
  Engines: [
    { label: "DOM Engine", href: "#engines" },
    { label: "Clipboard Guard", href: "#engines" },
    { label: "Session Monitor", href: "#engines" },
    { label: "Image Analysis", href: "#engines" },
  ],
  Resources: [
    { label: "GitHub", href: "https://github.com", external: true },
    { label: "Documentation", href: "#", external: false },
    { label: "Changelog", href: "#", external: false },
    { label: "Issues", href: "https://github.com", external: true },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950">
      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Top row */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-7 h-7 bg-white rounded flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M2 2h4v4H2V2zm6 0h4v4H8V2zm0 6h4v4H8V8zM2 8l5 5"
                    stroke="#09090b"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span className="text-white font-semibold text-[15px] tracking-tight">
                Sentiency
              </span>
            </div>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-[280px] mb-6">
              Real-time prompt injection defense. Runs entirely in your browser —
              no backend, no telemetry, no compromise.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                className="flex items-center gap-2 text-zinc-500 hover:text-white text-sm transition-colors border border-zinc-800 hover:border-zinc-600 px-3 py-1.5 rounded"
                rel="noopener noreferrer"
              >
                <Github size={14} />
                GitHub
              </a>
              <span className="text-zinc-700 text-xs font-mono">v1.0.0</span>
            </div>
          </div>

          {/* Link groups */}
          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <div key={group}>
              <div className="text-zinc-400 text-xs font-semibold uppercase tracking-widest mb-4">
                {group}
              </div>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={"external" in link && link.external ? "_blank" : undefined}
                      rel={"external" in link && link.external ? "noopener noreferrer" : undefined}
                      className="text-zinc-500 hover:text-zinc-200 text-sm transition-colors flex items-center gap-1.5 group"
                    >
                      {link.label}
                      {"external" in link && link.external && (
                        <ExternalLink
                          size={11}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Tech detail strip */}
        <div className="border-t border-zinc-800/60 pt-8 mb-8">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {[
              "Chrome Manifest V3",
              "React 18",
              "Tailwind CSS 3",
              "Webpack 5",
              "gemini-3.1-flash-lite-preview",
              "Shadow DOM",
              "chrome.storage.local",
            ].map((tech) => (
              <span key={tech} className="text-zinc-700 text-[11px] font-mono">
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-zinc-800/60 pt-7">
          <p className="text-zinc-600 text-xs">
            &copy; {new Date().getFullYear()} Sentiency. MIT License.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-zinc-700 text-[11px] font-mono">
              No cookies · No tracking · No telemetry
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
