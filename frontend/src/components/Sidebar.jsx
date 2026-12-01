import { useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  History,
  Check,
  X
} from "lucide-react";

function Sidebar({
  title,
  buttonText,
  items,
  activeId,
  onNew,
  onSelect,
  onRename,
  onDelete,
  busy
}) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [newTitle, setNewTitle] = useState("");

  const filtered = items.filter(item =>
    item.title.toLowerCase().includes(
      search.toLowerCase()
    )
  );

  async function saveTitle(id) {
    if (!newTitle.trim()) return;

    const success = await onRename(id, newTitle.trim());

    if (success !== false) {
      setEditing(null);
    }
  }

  return (
    <aside className="sidebar">

      <button
        className="primary-btn new-item-btn"
        onClick={onNew}
        disabled={busy}
      >
        <Plus size={19} />
        {buttonText}
      </button>

      <div className="history-search">
        <Search size={17} />

        <input
          placeholder="Search history..."
          aria-label="Search history"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <h4 className="history-heading">
        <History size={15} />
        {title}
      </h4>

      <div className="history-list">

        {filtered.length === 0 && (
          <p className="empty-history">
            No history found.
          </p>
        )}

        {filtered.map(item => (
          <div
            key={item.id}
            className={
              "history-item " +
              (activeId === item.id ? "selected" : "")
            }
          >

            {editing === item.id ? (
              <div className="history-edit">

                <input
                  value={newTitle}
                  maxLength={200}
                  onChange={e => setNewTitle(e.target.value)}
                  autoFocus
                />

                <button
                  className="icon-btn"
                  aria-label="Save title"
                  disabled={busy}
                  onClick={() => saveTitle(item.id)}
                >
                  <Check size={16} />
                </button>

                <button
                  className="icon-btn"
                  aria-label="Cancel editing"
                  onClick={() => setEditing(null)}
                >
                  <X size={16} />
                </button>

              </div>
            ) : (
              <>
                <button
                  className="history-title"
                  disabled={busy}
                  onClick={() => onSelect(item.id)}
                  title={item.title}
                >
                  {item.title}
                </button>

                <div className="history-actions">

                  <button
                    className="icon-btn edit-btn"
                    aria-label="Rename history item"
                    disabled={busy}
                    onClick={() => {
                      setEditing(item.id);
                      setNewTitle(item.title);
                    }}
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    className="icon-btn delete-btn"
                    aria-label="Delete history item"
                    disabled={busy}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Permanently delete this item?"
                        )
                      ) {
                        onDelete(item.id);
                      }
                    }}
                  >
                    <Trash2 size={14} />
                  </button>

                </div>
              </>
            )}

          </div>
        ))}

      </div>

      <div className="sidebar-footer">
        CareerPilot AI · Your workspace
      </div>

    </aside>
  );
}

export default Sidebar;