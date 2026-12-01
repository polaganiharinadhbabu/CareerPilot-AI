import { useEffect, useState, useRef } from "react";

import {
  Sparkles,
  ArrowUp,
  Code2,
  GraduationCap,
  Lightbulb,
  FileText
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import ChatMessage from "../components/ChatMessage";

import {
  djangoAPI,
  errorMessage
} from "../services/api";

import "../styles/chatbot.css";

const suggestions = [
  {
    icon: Code2,
    text: "Explain Python with simple examples",
    color: "blue"
  },
  {
    icon: GraduationCap,
    text: "Prepare me for a software developer interview",
    color: "purple"
  },
  {
    icon: Lightbulb,
    text: "Create a full-stack developer roadmap",
    color: "yellow"
  },
  {
    icon: FileText,
    text: "How can I improve my resume?",
    color: "orange"
  }
];

function Chatbot({ onBusyChange }) {
  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  async function loadChats() {
    const response = await djangoAPI.get("/chats/");
    setChats(response.data);
  }

  async function loadConversation(id) {
    const response = await djangoAPI.get(`/chats/${id}/`);

    setMessages(response.data.messages);
    setActiveId(id);
  }

  useEffect(() => {
    loadChats().catch(err =>
      setError(errorMessage(err))
    );
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, busy]);

  function startBusy() {
    setBusy(true);
    onBusyChange(true);
    setError("");
  }

  function stopBusy() {
    setBusy(false);
    onBusyChange(false);
  }

  function newChat() {
    setActiveId(null);
    setMessages([]);
    setMessage("");
    setError("");
  }

  async function openChat(id) {
    startBusy();

    try {
      await loadConversation(id);
      setMessage("");

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      stopBusy();
    }
  }

  async function sendMessage(e) {
    e.preventDefault();

    if (!message.trim() || busy) return;

    const text = message.trim();

    startBusy();

    try {
      let id = activeId;

      if (!id) {
        const response = await djangoAPI.post("/chats/", {
          title: "New Chat"
        });

        id = response.data.id;

        setActiveId(id);
        await loadChats();
      }

      const response = await djangoAPI.post(
        `/chats/${id}/messages/`,
        { message: text }
      );

      setMessages(previous => [
        ...previous,
        response.data.user_message,
        response.data.assistant_message
      ]);

      setMessage("");

      await loadChats();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      stopBusy();
    }
  }

  async function renameChat(id, title) {
    startBusy();

    try {
      await djangoAPI.patch(`/chats/${id}/`, { title });
      await loadChats();

      return true;

    } catch (err) {
      setError(errorMessage(err));
      return false;

    } finally {
      stopBusy();
    }
  }

  async function deleteChat(id) {
    startBusy();

    try {
      await djangoAPI.delete(`/chats/${id}/`);

      if (activeId === id) {
        newChat();
      }

      await loadChats();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      stopBusy();
    }
  }

  async function editMessage(id, content) {
    startBusy();

    try {
      await djangoAPI.patch(`/messages/${id}/`, {
        message: content
      });

      await loadConversation(activeId);
      await loadChats();

      return true;

    } catch (err) {
      setError(errorMessage(err));
      return false;

    } finally {
      stopBusy();
    }
  }

  async function deleteMessage(id) {
    startBusy();

    try {
      await djangoAPI.delete(`/messages/${id}/`);
      await loadConversation(activeId);
      await loadChats();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      stopBusy();
    }
  }

  async function regenerateMessage(id) {
    startBusy();

    try {
      await djangoAPI.post(
        `/messages/${id}/regenerate/`
      );

      await loadConversation(activeId);
      await loadChats();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      stopBusy();
    }
  }

  const activeTitle =
    chats.find(chat => chat.id === activeId)?.title
      || "New conversation";

  return (
    <div className="workspace chat-workspace">

      <Sidebar
        title="Chat History"
        buttonText="New Chat"
        items={chats}
        activeId={activeId}
        onNew={newChat}
        onSelect={openChat}
        onRename={renameChat}
        onDelete={deleteChat}
        busy={busy}
      />

      <main className="chat-main">

        <div className="chat-topbar">

          <span className="chat-ai-label">
            <Sparkles size={16} />
            CareerPilot AI
          </span>

          <span className="muted">{activeTitle}</span>

        </div>

        <div className="chat-scroll">

          {messages.length === 0 && (
            <section className="chat-welcome">

              <div className="welcome-icon">
                <Sparkles size={34} />
              </div>

              <h1>
                What can I
                <span className="gradient-text">
                  {" "}help you with?
                </span>
              </h1>

              <p className="muted">
                Your personal assistant for learning,
                interviews and career growth.
              </p>

              <div className="suggestion-grid">

                {suggestions.map(item => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.text}
                      className="suggestion-card"
                      disabled={busy}
                      onClick={() => setMessage(item.text)}
                    >
                      <Icon
                        size={24}
                        className={`${item.color}-accent`}
                      />

                      <span>{item.text}</span>
                    </button>
                  );
                })}

              </div>

            </section>
          )}

          <div className="messages-container">

            {messages.map(item => (
              <ChatMessage
                key={item.id}
                message={item}
                onEdit={editMessage}
                onDelete={deleteMessage}
                onRegenerate={regenerateMessage}
                busy={busy}
              />
            ))}

            {busy && (
              <div className="thinking">
                <Sparkles size={20} />
                <span>Processing your request...</span>
              </div>
            )}

            <div ref={bottomRef}></div>

          </div>

        </div>

        <div className="composer-wrapper">

          {error && <div className="error">{error}</div>}

          <form
            className="chat-composer"
            onSubmit={sendMessage}
          >

            <textarea
              placeholder="Ask CareerPilot anything..."
              aria-label="Chat message"
              value={message}
              onChange={e => setMessage(e.target.value)}
              maxLength={20000}
              rows={2}
              onKeyDown={e => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  sendMessage(e);
                }
              }}
            />

            <button
              className="send-btn"
              aria-label="Send message"
              disabled={busy || !message.trim()}
            >
              <ArrowUp size={22} />
            </button>

          </form>

          <p className="chat-disclaimer">
            AI can make mistakes. Verify important
            information. Messages are saved and sent
            to Gemini to generate responses.
          </p>

        </div>

      </main>

    </div>
  );
}

export default Chatbot;