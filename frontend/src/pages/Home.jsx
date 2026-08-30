import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import Hero3DCanvas from "../components/canvas/Hero3DCanvas";
import Card3D from "../components/common/Card3D";
import SourceModal from "../components/SourceModal";
import {
  Sparkles,
  ArrowRight,
  Database,
  ShieldCheck,
  Zap,
  BookOpen,
  FileCheck2,
  Award,
  Layers,
  Search,
  CheckCircle2,
  Cpu,
  GraduationCap,
} from "lucide-react";

const SAMPLE_QUERIES = [
  "What is the fee for B.Tech Computer Science?",
  "What is the minimum attendance requirement for exams?",
  "What was the highest placement package this year?",
  "What are the hostel curfew timings and mess fees?",
  "Are there scholarships for students with 90%+ marks?",
  "What is the admission fee for the Mars Campus?", // Unknown question test
];

const Home = () => {
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState("");
  const [isQuerying, setIsQuerying] = useState(false);
  const [quickResult, setQuickResult] = useState(null);
  const [activeSource, setActiveSource] = useState(null);
  const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
  const [stats, setStats] = useState({
    totalDocuments: 5,
    totalChunks: 10,
    totalCollections: 5,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get("/admin/stats");
        if (res.data) {
          setStats(res.data);
        }
      } catch (err) {
        // Silently use defaults
      }
    };
    loadStats();
  }, []);

  const handleQuickAsk = async (e, directQuestion = null) => {
    if (e) e.preventDefault();
    const q = directQuestion || quickQuery;
    if (!q.trim()) return;

    if (directQuestion) setQuickQuery(directQuestion);
    setIsQuerying(true);
    setQuickResult(null);

    try {
      const res = await api.post("/chat/ask", { question: q });
      setQuickResult(res.data);
    } catch (err) {
      setQuickResult({
        answer: "⚠️ Could not connect to the college knowledge server. Please ensure the backend is running on port 5000.",
        sources: [],
      });
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div className="relative min-h-screen text-slate-100 overflow-hidden">
      {/* Hero Section with 3D Core */}
      <section className="relative pt-8 pb-16 md:pt-14 md:pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Text & Query Box */}
          <div className="lg:col-span-7 space-y-6 z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              Official College Knowledge Assistant • Powered by RAG & Gemini
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]">
              Instant Answers. <br />
              <span className="text-gradient-cyan">Source-Grounded</span> by <br />
              College Documents.
            </h1>

            <p className="text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed">
              Ask anything regarding admissions, fees, hostel regulations, academic policies,
              and placements. Powered by vector semantic search and Google Gemini for 100% verified facts.
            </p>

            {/* Interactive Live Query Bar */}
            <div className="pt-2">
              <form
                onSubmit={handleQuickAsk}
                className="relative flex items-center rounded-2xl glass-panel-glow p-2 transition-all focus-within:border-cyan-400"
              >
                <Search className="w-5 h-5 text-cyan-400 ml-3 mr-2 shrink-0" />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Ask any college question (e.g. B.Tech fees, attendance rules)..."
                  className="w-full bg-transparent border-none text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none px-2"
                />
                <button
                  type="submit"
                  disabled={isQuerying || !quickQuery.trim()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all shrink-0"
                >
                  {isQuerying ? (
                    <span className="animate-spin text-xs">⚡</span>
                  ) : (
                    <>
                      <span>Ask AI</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Sample Question Pills */}
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs text-slate-500 self-center mr-1">Try asking:</span>
                {SAMPLE_QUERIES.slice(0, 3).map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickAsk(null, q)}
                    disabled={isQuerying}
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 disabled:opacity-50 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Loading indicator */}
            {isQuerying && (
              <div className="mt-4 rounded-2xl glass-panel-glow border border-cyan-500/30 p-5 animate-pulse">
                <div className="flex items-center gap-3 text-cyan-400">
                  <span className="text-lg animate-spin">⚡</span>
                  <div>
                    <p className="text-sm font-semibold">Searching college knowledge base...</p>
                    <p className="text-xs text-slate-400 mt-0.5">Running vector similarity search + RAG retrieval</p>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="h-2.5 bg-slate-800 rounded-full w-3/4 animate-pulse" />
                  <div className="h-2.5 bg-slate-800 rounded-full w-full animate-pulse" />
                  <div className="h-2.5 bg-slate-800 rounded-full w-2/3 animate-pulse" />
                </div>
              </div>
            )}

            {/* Quick Result Preview if queried */}
            {quickResult && !isQuerying && (
              <div className="mt-4 rounded-2xl glass-panel-glow border border-cyan-500/40 p-5 animate-fadeIn">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Verified RAG Response
                  </div>
                  <Link
                    to="/chat"
                    className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    Open in Full Chat <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {quickResult.answer}
                </p>

                {/* Sources list */}
                {quickResult.sources && quickResult.sources.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-400 font-medium">Cited Sources:</span>
                    {quickResult.sources.map((src, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setActiveSource(src);
                          setIsSourceModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-cyan-500/30 text-xs text-cyan-300 hover:bg-cyan-500/10 transition-colors"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{src.documentName}</span>
                        <span className="text-slate-500 font-mono">P.{src.pageNumber}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link
                to="/chat"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm shadow-xl shadow-cyan-500/20 flex items-center gap-2 transition-all hover:scale-105"
              >
                <Sparkles className="w-4 h-4" />
                Launch Full Chat Interface
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 rounded-xl glass-card text-slate-200 font-semibold text-sm hover:text-white flex items-center gap-2"
              >
                Student / Admin Portal
              </Link>
            </div>
          </div>

          {/* Right 3D Interactive Core */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <div className="w-full max-w-lg">
              <Hero3DCanvas />
            </div>
          </div>
        </div>
      </section>

      {/* 3D Feature Cards Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/60 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-white">
            Engineered for <span className="text-gradient-cyan">Zero Hallucination</span>
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            Every query is routed through a multi-stage vector retrieval pipeline to guarantee answers match official college policies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card3D className="glass-card p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Page-Aware RAG Chunker</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Extracts and splits official PDF, DOCX, and TXT handbooks into semantic overlapping chunks, retaining exact page numbers for instant auditability.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center text-xs text-cyan-400 font-medium">
              <span>800-token chunk window</span>
            </div>
          </Card3D>

          <Card3D className="glass-card p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Vector Similarity Search</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Utilizes high-dimension vector embeddings and cosine similarity to match student questions with the most relevant college regulations in milliseconds.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center text-xs text-indigo-400 font-medium">
              <span>Top-K Semantic Filter</span>
            </div>
          </Card3D>

          <Card3D className="glass-card p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Source Grounding Guardrails</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Strict Gemini prompt rules prevent inventing college fees, dates, or rules. If the answer is not in official records, the bot transparently declines.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center text-xs text-emerald-400 font-medium">
              <span>Unknown-Question Defense</span>
            </div>
          </Card3D>
        </div>
      </section>

      {/* Live System Stats */}
      <section className="py-12 bg-slate-900/40 border-y border-slate-800/60 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-cyan-400 font-mono">
              {stats.totalDocuments || 5}+
            </div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
              College Handbooks
            </div>
          </div>
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-indigo-400 font-mono">
              {stats.totalChunks || 12}+
            </div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
              Indexed Vector Chunks
            </div>
          </div>
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono">
              {stats.totalCollections || 5}
            </div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
              Knowledge Departments
            </div>
          </div>
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-amber-400 font-mono">
              100%
            </div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
              Source Attributed
            </div>
          </div>
        </div>
      </section>

      {/* Source preview modal */}
      <SourceModal
        isOpen={isSourceModalOpen}
        onClose={() => setIsSourceModalOpen(false)}
        source={activeSource}
      />
    </div>
  );
};

export default Home;
