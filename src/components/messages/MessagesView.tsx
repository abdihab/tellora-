import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { Message, Page } from "../../types";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function MessagesView({
  onNavigate,
  onOpenUser,
  onOpenProfile,
}: {
  onNavigate?: (page: Page) => void;
  onOpenUser?: (userId: string) => void;
  onOpenProfile?: (userId: string) => void;
}) {
  const openUserProfile = onOpenProfile || onOpenUser;
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    sendMessage,
    editMessage,
    deleteMessage,
    markConversationUnread,
  } = useTellora();

  const [draft, setDraft] = useState("");
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [reactions, setReactions] = useState<Record<string, string>>({});

  const active =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  const filteredConversations = conversations.filter(
    (c) =>
      c.participant?.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.participant?.username?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSend = () => {
    if (!draft.trim() || !active) return;

    if (editingMessage) {
      editMessage(active.id, editingMessage.id, draft.trim());
      setEditingMessage(null);
    } else {
      sendMessage(active.id, draft.trim());
    }
    setDraft("");
  };

  const startEdit = (msg: Message) => {
    setEditingMessage(msg);
    setDraft(msg.text);
  };

  const cancelEdit = () => {
    setEditingMessage(null);
    setDraft("");
  };

  const toggleReaction = (msgId: string, emoji: string) => {
    setReactions((prev) => ({
      ...prev,
      [msgId]: prev[msgId] === emoji ? "" : emoji,
    }));
  };

  return (
    <main className="messages-page glass overflow-hidden">
      {/* Left panel: Conversation List */}
      <section
        className={`conversation-panel ${
          mobileChatOpen ? "hidden md:flex" : "flex"
        }`}
      >
        <header>
          <span className="eyebrow">PRIVATE STORIES</span>
          <h1>Messages</h1>
        </header>

        <label className="search-box">
          <Icon name="search" size={17} />
          <input
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <div className="conversation-list overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-10 text-[var(--muted)] text-xs">
              No conversations found.
            </div>
          ) : (
            filteredConversations.map((item) => (
              <button
                className={`${active?.id === item.id ? "active" : ""} transition-all duration-200 hover:translate-x-1`}
                onClick={() => {
                  setActiveConversationId(item.id);
                  setMobileChatOpen(true);
                  if (item.unreadCount > 0) {
                    item.unreadCount = 0;
                  }
                }}
                key={item.id}
              >
                <span className="online-avatar">
                  <img
                    src={item.participant?.avatar || DEFAULT_AVATAR}
                    alt={item.participant?.name || "User"}
                  />
                  {item.participant?.isOnline && <i />}
                </span>
                <span className="truncate text-left">
                  <strong className="block truncate">{item.participant?.name || "User"}</strong>
                  <small className="block truncate">{item.lastMessage}</small>
                </span>
                <em>
                  {item.lastMessageTime}
                  {item.unreadCount > 0 && (
                    <b className="animate-pulse shadow-[0_0_8px_rgba(110,125,255,0.6)]">
                      {item.unreadCount}
                    </b>
                  )}
                </em>
              </button>
            ))
          )}
        </div>
      </section>

      {/* Right panel: Chat Window */}
      {active ? (
        <section
          className={`chat-panel flex-col ${
            !mobileChatOpen ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Chat Header */}
          <header className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                className="md:hidden text-[var(--muted)] hover:text-white mr-1 cursor-pointer"
                onClick={() => setMobileChatOpen(false)}
                aria-label="Back to conversations"
              >
                <Icon name="arrow" size={18} className="rotate-180" />
              </button>

              <span
                className="online-avatar cursor-pointer"
                onClick={() => openUserProfile?.(active.participant?.id || "")}
              >
                <img
                  src={active.participant?.avatar || DEFAULT_AVATAR}
                  alt={active.participant?.name || "User"}
                />
                {active.participant?.isOnline && <i />}
              </span>

              <div
                className="cursor-pointer"
                onClick={() => openUserProfile?.(active.participant?.id || "")}
              >
                <strong>{active.participant?.name || "User"}</strong>
                <small>
                  {active.participant.isOnline ? "Online now" : "Offline · Active recently"}
                </small>
              </div>
            </div>

            <div className="relative">
              <button
                className="more-button cursor-pointer"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Chat options"
              >
                <Icon name="more" />
              </button>

              {menuOpen && (
                <div className="story-menu z-30 animate-in fade-in zoom-in-95 duration-150 right-0 top-10">
                  <button
                    onClick={() => {
                      markConversationUnread(active.id);
                      setMenuOpen(false);
                    }}
                  >
                    Mark as unread
                  </button>
                  <button
                    onClick={() => {
                      openUserProfile?.(active.participant.id);
                      setMenuOpen(false);
                    }}
                  >
                    View profile
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* Message History with 3D Spring Entrance */}
          <div className="message-history flex-1 overflow-y-auto space-y-3 p-4">
            <div className="date-divider">
              <span>Today</span>
            </div>

            <AnimatePresence initial={false}>
              {active.messages.map((msg) => {
                const isSent = msg.senderId === "current-user";
                const currentReaction = reactions[msg.id];

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 450, damping: 28 }}
                    className={`group relative flex flex-col ${
                      isSent ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`bubble ${
                        isSent ? "sent shadow-[0_4px_14px_rgba(110,125,255,0.25)]" : "received shadow-[0_4px_14px_rgba(0,0,0,0.3)]"
                      } relative transition-transform duration-200 hover:scale-[1.01]`}
                    >
                      {msg.text}
                      {msg.edited && (
                        <span className="text-[10px] text-white/50 ml-1 italic">(edited)</span>
                      )}
                      <small>
                        {msg.timestamp} {isSent && "· Sent"}
                      </small>

                      {/* Display attached reaction */}
                      {currentReaction && (
                        <span className="absolute -bottom-2 right-2 px-1.5 py-0.2 rounded-full bg-[rgba(17,20,31,0.9)] border border-[rgba(255,255,255,0.15)] text-[11px] shadow-md animate-in zoom-in-75">
                          {currentReaction}
                        </span>
                      )}
                    </div>

                    {/* Quick Reactions on Hover */}
                    <div
                      className={`opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 mt-1 px-1 text-[11px] ${
                        isSent ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      <div className="flex items-center gap-1 bg-[rgba(17,20,31,0.85)] border border-[var(--line)] px-2 py-0.5 rounded-full shadow-lg">
                        {["❤️", "✨", "🔥", "👏"].map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => toggleReaction(msg.id, emoji)}
                            className="hover:scale-125 transition-transform duration-150 cursor-pointer"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>

                      {isSent && (
                        <div className="flex items-center gap-1.5 text-[var(--muted)] ml-2">
                          <button
                            onClick={() => startEdit(msg)}
                            className="hover:text-white flex items-center gap-0.5 cursor-pointer"
                          >
                            <Icon name="edit" size={12} /> edit
                          </button>
                          <span>·</span>
                          <button
                            onClick={() => deleteMessage(active.id, msg.id)}
                            className="hover:text-red-400 flex items-center gap-0.5 cursor-pointer"
                          >
                            <Icon name="trash" size={12} /> delete
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Editing Banner */}
          {editingMessage && (
            <div className="flex items-center justify-between px-4 py-2 bg-[rgba(110,125,255,0.15)] border-t border-[rgba(134,122,255,0.3)] text-xs text-white">
              <span>
                Editing message: <em>“{editingMessage.text.slice(0, 30)}...”</em>
              </span>
              <button onClick={cancelEdit} className="text-[var(--muted)] hover:text-white cursor-pointer">
                Cancel
              </button>
            </div>
          )}

          {/* Message Composer */}
          <div className="message-composer">
            <button
              type="button"
              className="cursor-pointer transition-transform hover:scale-110 active:scale-95"
              onClick={() => {
                const sampleQuotes = [
                  "Loved reading your recent memory!",
                  "Have you had a chance to see the sunset today?",
                  "Here is a quote that reminded me of your story.",
                ];
                setDraft(sampleQuotes[Math.floor(Math.random() * sampleQuotes.length)]);
              }}
              title="Add quote prompt"
            >
              <Icon name="spark" />
            </button>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={editingMessage ? "Update your message..." : "Write a message..."}
            />
            <button
              className="send-button cursor-pointer transition-transform hover:scale-110 active:scale-90"
              onClick={handleSend}
              disabled={!draft.trim()}
            >
              <Icon name={editingMessage ? "check" : "send"} size={18} />
            </button>
          </div>
        </section>
      ) : (
        <section className="chat-panel items-center justify-center text-[var(--muted)]">
          <Icon name="messages" size={48} className="opacity-40 mb-3" />
          <p className="text-sm">Select a conversation or start a new one.</p>
        </section>
      )}
    </main>
  );
}
