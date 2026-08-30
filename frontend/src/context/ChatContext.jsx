import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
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

  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [faqs, setFaqs] = useState([]);
  const [isFaqLoading, setIsFaqLoading] = useState(false);

  // ============================================================
  // Fetch knowledge collections
  // ============================================================

  const fetchCollections = useCallback(async () => {
    try {
      const res = await api.get("/collections");
      setCollections(res.data || []);
    } catch (err) {
      console.warn("Error fetching collections:", err.message);
    }
  }, []);

  // ============================================================
  // Fetch authenticated user conversations
  // ============================================================

  const fetchConversations = useCallback(async () => {
    if (!isAuthenticated) {
      setConversations([]);
      return;
    }

    try {
      const res = await api.get("/chat/conversations");
      const data = res.data || [];

      setConversations(data);

      if (data.length > 0) {
        setActiveConversationId((currentId) => {
          return currentId || data[0]._id;
        });
      }
    } catch (err) {
      console.warn("Error fetching conversations:", err.message);
    }
  }, [isAuthenticated]);

  // ============================================================
  // Fetch messages for active conversation
  // ============================================================

  const fetchMessages = useCallback(
    async (conversationId) => {
      if (!conversationId) {
        setMessages([]);
        return;
      }

      // Anonymous/demo users do NOT have access to the
      // authenticated conversation history endpoint.
      //
      // Their messages are already maintained locally by
      // askQuestion(), so do not make a /messages request.
      if (!isAuthenticated) {
        return;
      }

      try {
        const res = await api.get(
          `/chat/conversations/${conversationId}/messages`
        );

        setMessages(res.data || []);
      } catch (err) {
        console.warn("Error fetching messages:", err.message);
      }
    },
    [isAuthenticated]
  );

  // ============================================================
  // Initial collection loading
  // ============================================================

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  // ============================================================
  // Authentication state changes
  // ============================================================

  useEffect(() => {
    if (isAuthenticated) {
      fetchConversations();
      return;
    }

    // Anonymous/demo state
    setConversations([]);
    setMessages([]);
    setActiveConversationId(null);
  }, [isAuthenticated, fetchConversations]);

  // ============================================================
  // Load messages when active conversation changes
  // ============================================================

  useEffect(() => {
    if (!activeConversationId) {
      return;
    }

    fetchMessages(activeConversationId);
  }, [activeConversationId, fetchMessages]);

  // ============================================================
  // Start a new chat
  // ============================================================

  const startNewChat = useCallback(() => {
    setActiveConversationId(null);
    setMessages([]);
  }, []);

  // ============================================================
  // Select conversation
  // ============================================================

  const selectConversation = useCallback((id) => {
    if (!id) return;

    setActiveConversationId(id);
  }, []);

  // ============================================================
  // Delete conversation
  // ============================================================

  const deleteConversation = useCallback(
    async (id) => {
      if (!id) return;

      // Anonymous/demo users do not have authenticated
      // conversation-delete access.
      if (!isAuthenticated) {
        if (activeConversationId === id) {
          setActiveConversationId(null);
          setMessages([]);
        }

        setConversations((prev) =>
          prev.filter((conversation) => conversation._id !== id)
        );

        return;
      }

      try {
        await api.delete(`/chat/conversations/${id}`);

        setConversations((prev) =>
          prev.filter((conversation) => conversation._id !== id)
        );

        if (activeConversationId === id) {
          setActiveConversationId(null);
          setMessages([]);
        }
      } catch (err) {
        console.error("Error deleting conversation:", err);
      }
    },
    [isAuthenticated, activeConversationId]
  );

  // ============================================================
  // Fetch collection FAQs
  // ============================================================

  const fetchCollectionFAQs = useCallback(async (collectionName) => {
    setIsFaqLoading(true);

    try {
      const name = collectionName || "Admissions";

      const res = await api.get(
        `/chat/faqs?collectionName=${encodeURIComponent(name)}`
      );

      setFaqs(res.data || []);
    } catch (err) {
      console.warn("Error fetching FAQs:", err);
    } finally {
      setIsFaqLoading(false);
    }
  }, []);

  // ============================================================
  // Ask question
  // ============================================================

  const askQuestion = useCallback(
    async (questionText, overrideLanguage = null) => {
      if (!questionText || !questionText.trim()) {
        return;
      }

      const trimmed = questionText.trim();
      const lang = overrideLanguage || selectedLanguage;

      const tempUserMsgId = `temp-user-${Date.now()}`;
      const tempAssistantMsgId = `temp-asst-${Date.now()}`;

      // ----------------------------------------------------------
      // Optimistic user message
      // ----------------------------------------------------------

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
          collectionId:
            selectedCollectionId !== "all"
              ? selectedCollectionId
              : null,
          language: lang,
        };

        // --------------------------------------------------------
        // Send question to backend
        // --------------------------------------------------------

        const res = await api.post("/chat/ask", payload);

        const {
          answer,
          sources,
          conversationId: newConvId,
          messageId,
        } = res.data;

        // --------------------------------------------------------
        // Add assistant response
        // --------------------------------------------------------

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

        // --------------------------------------------------------
        // Backend may create a new conversation
        // --------------------------------------------------------

        if (newConvId && !activeConversationId) {
          setActiveConversationId(newConvId);

          // Only authenticated users have persistent
          // conversation history.
          if (isAuthenticated) {
            fetchConversations();
          }
        }

        return res.data;
      } catch (err) {
        console.error("Chat query error:", err);

        const errorMsg = {
          _id: `error-${Date.now()}`,
          role: "assistant",
          content:
            "⚠️ An error occurred while retrieving official college records. Please check your backend connection or try again.",
          sources: [],
        };

        setMessages((prev) => [...prev, errorMsg]);

        return null;
      } finally {
        setIsSending(false);
      }
    },
    [
      selectedLanguage,
      activeConversationId,
      selectedCollectionId,
      isAuthenticated,
      fetchConversations,
    ]
  );

  // ============================================================
  // Export conversation
  // ============================================================

  const exportConversation = useCallback(
    (format = "markdown") => {
      if (messages.length === 0) {
        return;
      }

      // ----------------------------------------------------------
      // JSON
      // ----------------------------------------------------------

      if (format === "json") {
        const dataStr =
          "data:text/json;charset=utf-8," +
          encodeURIComponent(JSON.stringify(messages, null, 2));

        const downloadAnchor = document.createElement("a");

        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute(
          "download",
          `college_chat_${Date.now()}.json`
        );

        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();

        return;
      }

      // ----------------------------------------------------------
      // Markdown
      // ----------------------------------------------------------

      if (format === "markdown") {
        let md =
          "# College Information Chat Log\n" +
          `*Exported on: ${new Date().toLocaleString()}*\n\n` +
          "---\n\n";

        messages.forEach((message) => {
          md += `### ${
            message.role === "user"
              ? "👤 Student"
              : "🤖 College Assistant"
          }\n`;

          md += `${message.content}\n\n`;

          if (message.sources && message.sources.length > 0) {
            md += "**Sources:**\n";

            message.sources.forEach((source) => {
              md +=
                `- *${source.documentName || "College Document"}* ` +
                `(Page ${source.pageNumber || 1}) - ` +
                `Score: ${Math.round(
                  (source.relevanceScore || 0) * 100
                )}%\n`;
            });

            md += "\n";
          }
        });

        const blob = new Blob([md], {
          type: "text/markdown;charset=utf-8",
        });

        const url = URL.createObjectURL(blob);

        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = `college_chat_export_${Date.now()}.md`;

        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();

        URL.revokeObjectURL(url);

        return;
      }

      // ----------------------------------------------------------
      // Print
      // ----------------------------------------------------------

      if (format === "print") {
        window.print();
      }
    },
    [messages]
  );

  // ============================================================
  // Handle feedback
  // ============================================================

  const handleFeedback = useCallback(
    async (messageId, type) => {
      try {
        // Optimistic update
        setMessages((prev) =>
          prev.map((message) =>
            message._id === messageId
              ? {
                  ...message,
                  feedback: type,
                }
              : message
          )
        );

        // Only authenticated users persist feedback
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
    },
    [isAuthenticated, activeConversationId]
  );

  // ============================================================
  // Source modal
  // ============================================================

  const viewSource = useCallback((source) => {
    setActiveSource(source);
    setIsSourceModalOpen(true);
  }, []);

  const closeSourceModal = useCallback(() => {
    setIsSourceModalOpen(false);
    setActiveSource(null);
  }, []);

  // ============================================================
  // Context value
  // ============================================================

  return (
    <ChatContext.Provider
      value={{
        user,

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