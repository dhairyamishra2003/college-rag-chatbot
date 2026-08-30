import React, { useState, useRef, useEffect } from "react";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import MiniOrb3D from "../components/canvas/MiniOrb3D";
import SourceModal from "../components/SourceModal";
import {
  Send,
  Plus,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  FileCheck,
  CheckCircle2,
  Copy,
  Check,
  MessageSquare,
  User as UserIcon,
  Layers,
  Mic,
  Volume2,
  VolumeX,
  Globe,
  Download,
  HelpCircle,
  ChevronDown,
  Printer,
  FileText,
  Code,
} from "lucide-react";

const SUGGESTED_PROMPTS = [
  {
    title: "B.Tech Tuition Fees",
    desc: "What is the fee structure for Computer Science and ECE?",
    category: "Admissions",
  },
  {
    title: "Exam Attendance Rules",
    desc: "What is the minimum attendance required to sit in final exams?",
    category: "Academics",
  },
  {
    title: "Campus Placement Stats",
    desc: "What was the highest and average placement package this year?",
    category: "Placements",
  },
  {
    title: "Hostel Rules & Mess Fees",
    desc: "What are the hostel room charges and curfew timings?",
    category: "Hostel",
  },
  {
    title: "Merit Scholarships",
    desc: "What scholarship criteria exist for high-ranking students?",
    category: "Scholarships",
  },
  {
    title: "Unknown Campus Test",
    desc: "What is the admission fee for the Mars Campus?",
    category: "Hallucination Check",
  },
];

const LANGUAGES = [
  { code: "en", name: "English", label: "🇬🇧 English" },
  { code: "hi", name: "Hindi", label: "🇮🇳 हिन्दी (Hindi)" },
  { code: "es", name: "Spanish", label: "🇪🇸 Español" },
  { code: "fr", name: "French", label: "🇫🇷 Français" },
  { code: "de", name: "German", label: "🇩🇪 Deutsch" },
  { code: "te", name: "Telugu", label: "🇮🇳 తెలుగు (Telugu)" },
];

const Chat = () => {
  const { user } = useAuth();
  const {
    conversations,
    activeConversationId,
    messages,
    collections,
    selectedCollectionId,
    setSelectedCollectionId,
    selectedLanguage,
    setSelectedLanguage,
    faqs,
    fetchCollectionFAQs,
    isSending,
    startNewChat,
    selectConversation,
    deleteConversation,
    askQuestion,
    exportConversation,
    handleFeedback,
    activeSource,
    isSourceModalOpen,
    viewSource,
    closeSourceModal,
  } = useChat();

  const [inputQuery, setInputQuery] = useState("");
  const [copiedMsgId, setCopiedMsgId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showFaqDrawer, setShowFaqDrawer] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  // Fetch FAQs when collection scope changes
  useEffect(() => {
    const activeCol = collections.find((c) => c._id === selectedCollectionId);
    fetchCollectionFAQs(activeCol ? activeCol.name : "Admissions");
  }, [selectedCollectionId, collections, fetchCollectionFAQs]);

  // Voice Recognition (Speech to Text)
  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = selectedLanguage.toLowerCase().includes("hindi") ? "hi-IN" : "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputQuery((prev) => (prev ? prev + " " + transcript : transcript));
      };

      recognition.start();
    } catch (err) {
      console.warn("Speech recognition error:", err);
      setIsListening(false);
    }
  };

  // Text to Speech (Audio Reader)
  const toggleSpeak = (msgId, text) => {
    if (!window.speechSynthesis) return;

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`•]/g, "").replace(/\n+/g, " ");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!inputQuery.trim() || isSending) return;

    const q = inputQuery.trim();
    setInputQuery("");
    await askQuestion(q);
  };

  const handlePromptClick = (promptText) => {
    askQuestion(promptText);
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-950 text-slate-100 overflow-hidden relative">
      {/* Sidebar: Conversations & Knowledge Collections */}
      <aside className="w-72 hidden md:flex flex-col border-r border-slate-800/80 bg-slate-900/60 backdrop-blur-xl shrink-0">
        {/* New Chat Button */}
        <div className="p-4 border-b border-slate-800">
          <button
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            New Conversation
          </button>
        </div>

        {/* Collection Selector */}
        <div className="px-4 py-3 border-b border-slate-800/60 bg-slate-950/40">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            Knowledge Base Scope
          </label>
          <select
            value={selectedCollectionId}
            onChange={(e) => setSelectedCollectionId(e.target.value)}
            className="w-full text-xs rounded-lg bg-slate-800 border border-slate-700 text-slate-200 p-2 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">⚡ All College Knowledge (Unified)</option>
            {collections.map((col) => (
              <option key={col._id} value={col._id}>
                📁 {col.name} ({col.department})
              </option>
            ))}
          </select>
        </div>

        {/* FAQs Quick Toggle Button */}
        <div className="px-4 py-2 border-b border-slate-800/40">
          <button
            onClick={() => setShowFaqDrawer(!showFaqDrawer)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              showFaqDrawer
                ? "bg-cyan-500/20 border border-cyan-500/40 text-cyan-300"
                : "bg-slate-800/60 hover:bg-slate-800 text-slate-300"
            }`}
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
              Instant College FAQs
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showFaqDrawer ? "rotate-180" : ""}`} />
          </button>
        </div>

        {/* Conversation History List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Recent Chats
          </div>

          {conversations.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              No conversations yet. Start asking below!
            </div>
          ) : (
            conversations.map((conv) => {
              const isSelected = conv._id === activeConversationId;
              return (
                <div
                  key={conv._id}
                  onClick={() => selectConversation(conv._id)}
                  className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-xs transition-all ${
                    isSelected
                      ? "bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 shadow-inner"
                      : "hover:bg-slate-800/60 text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-cyan-400" : "text-slate-500"}`} />
                    <span className="truncate">{conv.title || "College Q&A"}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conv._id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 rounded transition-all"
                    title="Delete Chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* User Footer Profile */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-xs">
              {user ? user.name.charAt(0).toUpperCase() : "S"}
            </div>
            <div className="truncate">
              <p className="font-semibold text-slate-200 truncate">{user ? user.name : "Alex Johnson"}</p>
              <p className="text-[10px] text-slate-400 uppercase">{user ? user.role : "Student"}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950 relative">
        {/* Top Header Controls */}
        <div className="h-14 border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between bg-slate-950/60 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3">
            <MiniOrb3D size={28} isThinking={isSending} />
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                College AI Knowledge Assistant
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono">
                  RAG Hybrid
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Selector */}
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-cyan-400 absolute left-2.5 pointer-events-none" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="pl-7 pr-3 py-1.5 text-xs rounded-xl bg-slate-900 border border-slate-700/80 text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.name}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Conversation Export Dropdown */}
            {messages.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 hover:border-cyan-500 text-xs text-slate-200 transition-colors"
                  title="Export Conversation"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">Export</span>
                </button>

                {showExportMenu && (
                  <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 z-30 animate-fadeIn">
                    <button
                      onClick={() => {
                        exportConversation("markdown");
                        setShowExportMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-slate-800"
                    >
                      <FileText className="w-3.5 h-3.5 text-cyan-400" />
                      Markdown (.md)
                    </button>
                    <button
                      onClick={() => {
                        exportConversation("json");
                        setShowExportMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-slate-800"
                    >
                      <Code className="w-3.5 h-3.5 text-blue-400" />
                      JSON Data
                    </button>
                    <button
                      onClick={() => {
                        exportConversation("print");
                        setShowExportMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-slate-800"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-400" />
                      Print / PDF
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={startNewChat}
              className="md:hidden px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300"
            >
              New
            </button>
          </div>
        </div>

        {/* Collapsible FAQ Drawer */}
        {showFaqDrawer && (
          <div className="bg-slate-900/90 border-b border-cyan-500/20 p-4 animate-fadeIn max-h-56 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Frequently Asked College Questions
              </span>
              <span className="text-[10px] text-slate-400">Click to ask instantly</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {faqs.map((faq, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    askQuestion(faq.question);
                    setShowFaqDrawer(false);
                  }}
                  className="text-left p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-300 transition-all group"
                >
                  <p className="font-semibold text-cyan-200 group-hover:text-white line-clamp-1">
                    {faq.question}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{faq.answer}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Thread Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.length === 0 ? (
            /* Empty State with 3D Orb and Suggested Questions */
            <div className="max-w-2xl mx-auto my-auto text-center py-8">
              <div className="flex justify-center mb-4">
                <MiniOrb3D size={56} />
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                How can I assist you with <span className="text-gradient-cyan">College Info</span>?
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-md mx-auto">
                Ask about official admissions, course fees, hostel rules, exam policies, scholarships, or placements.
              </p>

              {/* Suggestions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 text-left">
                {SUGGESTED_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handlePromptClick(prompt.desc)}
                    className="p-3.5 rounded-xl glass-card text-left transition-all hover:border-cyan-500/40 group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-cyan-300 group-hover:text-cyan-200">
                        {prompt.title}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        {prompt.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{prompt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Message List */
            messages.map((msg) => {
              const isUser = msg.role === "user";
              const isSpeaking = speakingMsgId === msg._id;

              return (
                <div
                  key={msg._id}
                  className={`flex gap-3 max-w-3xl ${
                    isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                  }`}
                >
                  {/* Avatar */}
                  <div className="shrink-0 mt-1">
                    {isUser ? (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-bold text-xs shadow-md">
                        <UserIcon className="w-4 h-4" />
                      </div>
                    ) : (
                      <MiniOrb3D size={32} />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`rounded-2xl p-4 sm:p-5 text-sm leading-relaxed ${
                      isUser
                        ? "bg-gradient-to-br from-cyan-600/30 to-blue-700/30 border border-cyan-500/30 text-white"
                        : "glass-panel text-slate-200"
                    }`}
                  >
                    {/* Content text */}
                    <div className="whitespace-pre-line prose-invert">
                      {msg.content}
                    </div>

                    {/* Sources section if assistant */}
                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-800/80">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-400 mb-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Grounded Sources ({msg.sources.length})
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, i) => {
                            const confPct = src.relevanceScore ? Math.round(src.relevanceScore * 100) : 90;
                            return (
                              <button
                                key={i}
                                onClick={() => viewSource(src)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-cyan-500/25 text-xs text-cyan-300 hover:bg-cyan-500/10 hover:border-cyan-400 transition-colors"
                              >
                                <FileCheck className="w-3 h-3 text-cyan-400" />
                                <span className="font-medium truncate max-w-[180px]">
                                  {src.documentName}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  P.{src.pageNumber}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 font-semibold font-mono">
                                  {confPct}%
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Assistant Message Actions (Speaker TTS, Copy, Feedback) */}
                    {!isUser && (
                      <div className="mt-3 pt-2 flex items-center justify-between border-t border-slate-800/40 text-xs text-slate-400">
                        <div className="flex items-center gap-3">
                          {/* Text-to-Speech Speaker Button */}
                          <button
                            onClick={() => toggleSpeak(msg._id, msg.content)}
                            className={`flex items-center gap-1 transition-colors ${
                              isSpeaking ? "text-cyan-400 font-semibold animate-pulse" : "hover:text-white"
                            }`}
                            title={isSpeaking ? "Stop Audio" : "Listen to Answer"}
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Listen</span>
                              </>
                            )}
                          </button>

                          {/* Copy Button */}
                          <button
                            onClick={() => copyToClipboard(msg.content, msg._id)}
                            className="flex items-center gap-1 hover:text-white transition-colors"
                          >
                            {copiedMsgId === msg._id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Feedback 👍 / 👎 */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleFeedback(msg._id, "UP")}
                            className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors ${
                              msg.feedback === "UP" ? "text-emerald-400 bg-emerald-500/10" : "text-slate-400"
                            }`}
                            title="Helpful"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleFeedback(msg._id, "DOWN")}
                            className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors ${
                              msg.feedback === "DOWN" ? "text-rose-400 bg-rose-500/10" : "text-slate-400"
                            }`}
                            title="Not helpful"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Thinking / Sending animation */}
          {isSending && (
            <div className="flex gap-3 max-w-2xl mr-auto items-center animate-fadeIn">
              <MiniOrb3D size={32} isThinking={true} />
              <div className="rounded-2xl glass-panel p-4 text-xs text-cyan-300 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Retrieving knowledge vectors and synthesizing grounded answer...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/80 backdrop-blur-xl shrink-0">
          <form
            onSubmit={handleSend}
            className="max-w-4xl mx-auto relative flex items-center rounded-2xl glass-panel-glow p-2 focus-within:border-cyan-400 transition-all"
          >
            {/* Microphone Voice Input Button */}
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`p-2 rounded-xl transition-all mr-1 ${
                isListening
                  ? "bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/30"
                  : "bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-cyan-400"
              }`}
              title={isListening ? "Listening... Click to stop" : "Voice Input (Speech to Text)"}
            >
              {isListening ? <Mic className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={
                isListening
                  ? "Listening to your voice..."
                  : "Ask anything from college documents (Press Enter to send)..."
              }
              disabled={isSending}
              className="w-full bg-transparent border-none text-sm text-white placeholder-slate-500 focus:outline-none px-2"
            />

            <button
              type="submit"
              disabled={isSending || !inputQuery.trim()}
              className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-bold transition-all shadow-lg shadow-cyan-500/20 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center mt-2 text-[10px] text-slate-500 flex items-center justify-center gap-3">
            <span>Verified against official college knowledge base</span>
            <span>•</span>
            <span>No hallucinations</span>
            <span>•</span>
            <span>Multilingual & Voice Enabled</span>
          </div>
        </div>
      </main>

      {/* Source Citation Modal */}
      <SourceModal
        isOpen={isSourceModalOpen}
        onClose={closeSourceModal}
        source={activeSource}
      />
    </div>
  );
};

export default Chat;

