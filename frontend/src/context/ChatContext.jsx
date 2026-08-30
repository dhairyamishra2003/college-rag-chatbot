import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [collections, setCollections] = useState([]);
  const [selectedCollectionId, setSelectedCollectionId] = useState("all");
  const [isSending, setIsSending] = useState(false);
  const [activeSource, setActiveSource] = useState(null);
  const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);

  // Fetch knowledge collections
  const fetchCollections = useCallback(async () => {
    try {
      const res = await api.get("/collections");
      setCollections(res.data || []);
    } catch (err) {
      console.warn("Error fetching collections:", err.message);
    }
  }, []);

  // Fetch user conversations
  const fetchConversations = useCallback(async () => {
    if (!isAuthenticated) {
      setConversations([]);
      return;
    }
    try {
      const res = await api.get("/chat/conversations");
      setConversations(res.data || []);
      if (res.data?.length > 0 && !activeConversationId) {
        setActiveConversationId(res.data[0]._id);
      }
    } catch (err) {
      console.warn("Error fetching conversations:", err.message);
    }
  }, [isAuthenticated, activeConversationId]);

  // Fetch messages for active conversation
  const fetchMessages = useCallback(async (conversationId) => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    try {
      const res = await api.get(`/chat/conversations/${conversationId}/messages`);
      setMessages(res.data || []);
    } catch (err) {
      console.warn("Error fetching messages:", err.message);
    }
  }, []);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchConversations();
    } else {
      setConversations([]);
      setMessages([]);
      setActiveConversationId(null);
    }
  }, [isAuthenticated, fetchConversations]);

  useEffect(() => {
    if (activeConversationId) {
      fetchMessages(activeConversationId);
    }
  }, [activeConversationId, fetchMessages]);

  const startNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
  };

  const selectConversation = (id) => {
    setActiveConversationId(id);
  };

  const deleteConversation = async (id) => {
    try {
      await api.delete(`/chat/conversations/${id}`);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
        setMessages([]);
      }
    } catch (err) {
      console.error("Error deleting conversation:", err);
    }
  };

  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [faqs, setFaqs] = useState([]);
  const [isFaqLoading, setIsFaqLoading] = useState(false);

  const fetchCollectionFAQs = useCallback(async (collectionName) => {
    setIsFaqLoading(true);
    try {
      const res = await api.get(`/chat/faqs?collectionName=${encodeURIComponent(collectionName || "Admissions")}`);
      setFaqs(res.data || []);
    } catch (err) {
      console.warn("Error fetching FAQs:", err);
    } finally {
      setIsFaqLoading(false);
    }
  }, []);

  const askQuestion = async (questionText, overrideLanguage = null) => {
    if (!questionText || !questionText.trim()) return;

    const trimmed = questionText.trim();
    const lang = overrideLanguage || selectedLanguage;
    const tempUserMsgId = "temp-user-" + Date.now();
    const tempAssistantMsgId = "temp-asst-" + Date.now();

    // Optimistically add user message
    const optimisticUserMsg = {
      _id: tempUserMsgId,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setIsSending(true);

    try {
      const payload = {
        question: trimmed,
        conversationId: activeConversationId,
        collectionId: selectedCollectionId !== "all" ? selectedCollectionId : null,
        language: lang,
      };

      const res = await api.post("/chat/ask", payload);
      const { answer, sources, conversationId: newConvId, messageId } = res.data;

      const assistantMsg = {
        _id: messageId || tempAssistantMsgId,
        role: "assistant",
        content: answer,
        sources: sources || [],
        feedback: null,
        language: lang,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // If a new conversation was created on the backend
      if (newConvId && !activeConversationId) {
        setActiveConversationId(newConvId);
        fetchConversations();
      }

      return res.data;
    } catch (err) {
      console.error("Chat query error:", err);
      const errorMsg = {
        _id: "error-" + Date.now(),
        role: "assistant",
        content: "⚠️ An error occurred while retrieving official college records. Please check your backend connection or try again.",
        sources: [],
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const exportConversation = (format = "markdown") => {
    if (messages.length === 0) return;

    if (format === "json") {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(messages, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `college_chat_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      return;
    }

    if (format === "markdown") {
      let md = `# College Information Chat Log\n*Exported on: ${new Date().toLocaleString()}*\n\n---\n\n`;
      messages.forEach((m) => {
        md += `### ${m.role === "user" ? "👤 Student" : "🤖 College Assistant"}\n`;
        md += `${m.content}\n\n`;
        if (m.sources && m.sources.length > 0) {
          md += `**Sources:**\n`;
          m.sources.forEach((s) => {
            md += `- *${s.documentName}* (Page ${s.pageNumber || 1}) - Score: ${Math.round((s.relevanceScore || 0) * 100)}%\n`;
          });
          md += `\n`;
        }
      });

      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `college_chat_export_${Date.now()}.md`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    if (format === "print") {
      window.print();
    }
  };

  const handleFeedback = async (messageId, type) => {
    try {
      // Optimistic update
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, feedback: type } : m))
      );

      if (isAuthenticated && messageId) {
        await api.post("/chat/feedback", {
          messageId,
          feedback: type,
          conversationId: activeConversationId,
        });
      }
    } catch (err) {
      console.error("Error submitting feedback:", err);
    }
  };

  const viewSource = (source) => {
    setActiveSource(source);
    setIsSourceModalOpen(true);
  };

  const closeSourceModal = () => {
    setIsSourceModalOpen(false);
    setActiveSource(null);
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversationId,
        messages,
        collections,
        selectedCollectionId,
        setSelectedCollectionId,
        selectedLanguage,
        setSelectedLanguage,
        faqs,
        isFaqLoading,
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
        fetchCollections,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);

