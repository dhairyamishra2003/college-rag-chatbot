import React from "react";
import { Sparkles, ShieldCheck, Cpu, GitBranch } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/90 text-slate-400 text-xs py-8 relative z-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-300 font-medium">CampusAI RAG Knowledge Engine</span>
          <span>•</span>
          <span>Grounded in Official College Documents</span>
        </div>

        <div className="flex items-center gap-4 text-slate-400">
          <span className="flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            Gemini Flash + Vector Store
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Anti-Hallucination Guardrails
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
