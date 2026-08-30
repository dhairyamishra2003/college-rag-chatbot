import React, { useState } from "react";
import { FileText, X, CheckCircle2, Bookmark, Layers, Copy, Check, Sparkles } from "lucide-react";

const SourceModal = ({ source, isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !source) return null;

  const contentText = source.contentPreview || source.content || "No preview available.";
  const matchPct = source.relevanceScore !== undefined ? Math.round(source.relevanceScore * 100) : 90;

  const handleCopy = () => {
    navigator.clipboard.writeText(contentText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl rounded-2xl glass-panel-glow border border-cyan-500/30 p-6 text-slate-100 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <FileText className="w-6 h-6" />
          </div>
          <div className="flex-1 pr-6">
            <h3 className="font-semibold text-lg text-white line-clamp-1">
              {source.documentName || "Official College Document"}
            </h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Bookmark className="w-3.5 h-3.5 text-cyan-400" />
                Page {source.pageNumber || 1}
              </span>
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Confidence {matchPct}%
              </span>
            </div>
          </div>
        </div>

        {/* Relevance Score Bar */}
        <div className="mb-4 bg-slate-900/80 rounded-xl p-3 border border-slate-800">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              Hybrid Retrieval Confidence
            </span>
            <span className="font-bold text-cyan-300">{matchPct}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                matchPct >= 90
                  ? "bg-gradient-to-r from-emerald-500 to-cyan-400"
                  : matchPct >= 75
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                  : "bg-gradient-to-r from-amber-500 to-orange-500"
              }`}
              style={{ width: `${Math.min(100, matchPct)}%` }}
            />
          </div>
        </div>

        {/* Content Box */}
        <div className="my-3 rounded-xl bg-slate-900/90 border border-slate-800 p-4 max-h-[260px] overflow-y-auto text-xs sm:text-sm leading-relaxed text-slate-200 font-mono">
          <p className="whitespace-pre-line font-sans">{contentText}</p>
        </div>

        {/* Footer info & Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-400">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-medium">Copied Snippet</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-cyan-400" />
                <span>Copy Passage</span>
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors shadow-md"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SourceModal;

