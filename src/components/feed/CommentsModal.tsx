import React, { useState } from "react";
import { Story } from "../../types";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function CommentsModal({
  story,
  isOpen,
  onClose,
}: {
  story: Story;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { comments, addComment, currentUser } = useTellora();
  const [content, setContent] = useState("");

  if (!isOpen) return null;

  const storyComments = comments[story.id] || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      addComment(story.id, content.trim());
      setContent("");
    }
  };

  return (
    <div className="settings-dialog-backdrop" onClick={onClose}>
      <div
        className="settings-dialog glass !max-w-[560px] !w-[94%] max-h-[85vh] flex flex-col p-6 sm:p-7"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[var(--line)]">
          <div>
            <span className="eyebrow block mb-0.5">CONVERSATION</span>
            <h2 className="text-xl font-bold font-serif text-white">Responses ({storyComments.length})</h2>
          </div>
          <button className="dialog-close !static" onClick={onClose} aria-label="Close comments">
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* Story context snippet */}
        <div className="py-3 px-4 my-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)]">
          <strong className="text-xs text-[var(--muted)] block mb-1">Replying to story by {story.authorName}</strong>
          <p className="text-sm text-white font-medium line-clamp-1">{story.title}</p>
        </div>

        {/* Comments stream */}
        <div className="flex-1 overflow-y-auto space-y-4 my-2 pr-1">
          {storyComments.length === 0 ? (
            <div className="text-center py-10 text-[var(--muted)]">
              <Icon name="comment" size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No comments yet.</p>
              <p className="text-xs mt-1">Be the first to share your thoughts on this story.</p>
            </div>
          ) : (
            storyComments.map((comment) => (
              <div key={comment.id} className="flex gap-3 text-left">
                <img
                  src={comment.userAvatar || DEFAULT_AVATAR}
                  alt={comment.userName || "User"}
                  className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5"
                />
                <div className="flex-1 bg-[rgba(255,255,255,0.03)] border border-[var(--line)] rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1">
                    <strong className="text-xs text-white">{comment.userName}</strong>
                    <span className="text-[10px] text-[var(--muted)]">{comment.createdAt}</span>
                  </div>
                  <p className="text-xs text-[var(--text)] leading-relaxed">{comment.content}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input composer */}
        <form onSubmit={handleSubmit} className="pt-3 border-t border-[var(--line)] flex gap-2">
          <img
            src={currentUser?.avatar || DEFAULT_AVATAR}
            alt="Current User"
            className="w-9 h-9 rounded-full object-cover flex-shrink-0"
          />
          <div className="flex-1 flex items-center bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3 py-1.5 focus-within:border-[var(--blue)]">
            <input
              className="w-full bg-transparent border-none text-white text-xs placeholder-[var(--muted)] focus:outline-none"
              placeholder="Write a thoughtful comment..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <button
              type="submit"
              disabled={!content.trim()}
              className="text-[#a06cff] disabled:opacity-40 hover:text-white p-1 transition-colors"
            >
              <Icon name="send" size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
