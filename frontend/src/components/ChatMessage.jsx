import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Sparkles,
  User,
  Copy,
  Check,
  Pencil,
  RefreshCw,
  Trash2
} from "lucide-react";

function ChatMessage({
  message,
  onEdit,
  onDelete,
  onRegenerate,
  busy
}) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(message.content);
  const [copied, setCopied] = useState(false);

  const isUser = message.role === "user";

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);

    } catch {
      setCopied(false);
    }
  }

  async function saveEdit() {
    if (!content.trim()) return;

    if (!window.confirm(
      "Editing will replace the response and remove later messages. Continue?"
    )) return;

    const success = await onEdit(message.id, content);

    if (success !== false) {
      setEditing(false);
    }
  }

  return (
    <article className={
      `message-row ${isUser ? "user-row" : "assistant-row"}`
    }>

      <div className="message-avatar">
        {isUser ? <User size={20} /> : <Sparkles size={20} />}
      </div>

      <div className="message-body">

        <strong className="message-name">
          {isUser ? "You" : "CareerPilot AI"}
        </strong>

        {editing ? (
          <div className="message-edit">

            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={4}
              maxLength={20000}
            />

            <div className="message-edit-actions">

              <button
                className="secondary-btn"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>

              <button
                className="primary-btn"
                disabled={busy || !content.trim()}
                onClick={saveEdit}
              >
                Save and regenerate
              </button>

            </div>

          </div>
        ) : (
          <>
            <div className="message-text">
              {isUser ? (
                <p className="user-text">{message.content}</p>
              ) : (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              )}
            </div>

            <div className="message-tools">

              <button
                className="icon-btn"
                title="Copy message"
                aria-label="Copy message"
                onClick={copyMessage}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>

              {isUser ? (
                <button
                  className="icon-btn"
                  title="Edit message"
                  aria-label="Edit message"
                  disabled={busy}
                  onClick={() => {
                    setContent(message.content);
                    setEditing(true);
                  }}
                >
                  <Pencil size={16} />
                </button>
              ) : (
                <button
                  className="icon-btn"
                  title="Regenerate response"
                  aria-label="Regenerate response"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(
                      "Regenerate this response? Later messages will be removed."
                    )) {
                      onRegenerate(message.id);
                    }
                  }}
                >
                  <RefreshCw size={16} />
                </button>
              )}

              <button
                className="icon-btn delete-btn"
                title="Delete message"
                aria-label="Delete message"
                disabled={busy}
                onClick={() => {
                  if (window.confirm(
                    "Delete this message and all subsequent messages?"
                  )) {
                    onDelete(message.id);
                  }
                }}
              >
                <Trash2 size={16} />
              </button>

            </div>
          </>
        )}

      </div>

    </article>
  );
}

export default ChatMessage;