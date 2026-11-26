import React, { useState } from "react";
import confetti from "canvas-confetti";
import { Story } from "../../types";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { CommentsModal } from "./CommentsModal";
import { useCardTilt3D } from "../../hooks/useCardTilt3D";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function StoryCard({
  story,
  onOpenAuthor,
  onEditStory,
}: {
  story: Story;
  onOpenAuthor?: (authorId: string) => void;
  onEditStory?: (story: Story) => void;
}) {
  const { toggleLike, toggleSave, deleteStory, submitReport, showToast, currentUser, setSelectedTag } = useTellora();
  const [menuOpen, setMenuOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [likeAnimating, setLikeAnimating] = useState(false);

  const isOwner = currentUser?.id === story.authorId || currentUser?.username === story.authorUsername;

  // 3D Tilt Hook
  const { cardProps, glarePosition } = useCardTilt3D({ maxTilt: 6, scale: 1.012, speed: 300 });

  const handleLike = (e: React.MouseEvent<HTMLButtonElement>) => {
    // If not liked yet, trigger celebratory micro-confetti burst!
    if (!story.likedByMe) {
      setLikeAnimating(true);
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;

      confetti({
        particleCount: 22,
        spread: 55,
        startVelocity: 18,
        origin: { x, y },
        colors: ["#ff6e96", "#a06cff", "#6e7dff", "#ffffff"],
        disableForReducedMotion: true,
      });

      setTimeout(() => setLikeAnimating(false), 600);
    }
    toggleLike(story.id);
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(`${story.title}\n\n${story.body}`);
    showToast("Story text copied to clipboard");
    setMenuOpen(false);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: story.title,
        text: story.body.slice(0, 100),
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast("Story link copied to clipboard");
    }
    setMenuOpen(false);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this story from Tellora?")) {
      deleteStory(story.id);
    }
    setMenuOpen(false);
  };

  return (
    <>
      <article
        {...cardProps}
        className="story-card glass relative overflow-hidden transition-all duration-300 hover:shadow-[0_20px_50px_rgba(0,0,0,0.6)] hover:border-[rgba(160,108,255,0.4)]"
      >
        {/* Dynamic 3D Glare Lighting Overlay */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-10"
          style={{
            background: `radial-gradient(circle 350px at ${glarePosition.x}% ${glarePosition.y}%, rgba(255,255,255,0.12), transparent 70%)`,
            opacity: glarePosition.opacity,
          }}
        />

        {/* Story author row */}
        <div className="story-author relative z-20">
          <img
            src={story.authorAvatar || DEFAULT_AVATAR}
            alt={story.authorName || "Author"}
            className="cursor-pointer transition-transform duration-200 hover:scale-105"
            onClick={() => onOpenAuthor?.(story.authorId)}
          />
          <div className="cursor-pointer" onClick={() => onOpenAuthor?.(story.authorId)}>
            <strong>
              {story.authorName}{" "}
              {story.isVerified && (
                <span className="verified">
                  <Icon name="check" size={10} />
                </span>
              )}
            </strong>
            <span>
              @{story.authorUsername} · {story.timeAgo}
            </span>
          </div>

          <button
            className="more-button transition-transform duration-200 hover:scale-110"
            aria-label="Story menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name="more" />
          </button>

          {menuOpen && (
            <div className="story-menu z-30 animate-in fade-in zoom-in-95 duration-150">
              <button onClick={handleCopyText}>Copy story text</button>
              <button onClick={handleShare}>Share story</button>
              {isOwner && onEditStory && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onEditStory(story);
                  }}
                >
                  Edit story
                </button>
              )}
              {isOwner && (
                <button onClick={handleDelete} className="!text-red-400">
                  Delete story
                </button>
              )}
              {!isOwner && (
                <button
                  onClick={() => {
                    submitReport(story, "Reported from story feed");
                    setMenuOpen(false);
                  }}
                >
                  Report story
                </button>
              )}
            </div>
          )}
        </div>

        {/* Story Copy with 3D Depth */}
        <div className="story-copy relative z-20">
          <span className="eyebrow">{story.category}</span>
          <h2 className="transition-colors duration-200 hover:text-[#d8c4ff]">{story.title}</h2>
          <p className="whitespace-pre-line leading-relaxed">{story.body}</p>
        </div>

        {/* Attached Images with 3D Float */}
        {story.images && story.images.length > 0 && (
          <div className="story-image-wrap relative z-20 overflow-hidden group">
            <img
              src={story.images[activeImageIndex] || story.images[0]}
              alt={story.title}
              className="w-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-[1.02]"
            />
            {story.images.length > 1 && (
              <div className="absolute bottom-3 right-3 flex items-center gap-2 z-20">
                <span className="image-count">
                  {activeImageIndex + 1} / {story.images.length}
                </span>
                <div className="flex gap-1 bg-[rgba(0,0,0,0.6)] backdrop-blur-md px-2 py-1 rounded-full">
                  {story.images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        activeImageIndex === idx ? "bg-white scale-125" : "bg-white/40"
                      }`}
                      aria-label={`View image ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Story Hashtags */}
        {story.tags && story.tags.length > 0 && (
          <div className="story-tags relative z-20">
            {story.tags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className="hover:text-white hover:bg-[rgba(160,108,255,0.15)] transition-all"
              >
                {tag.startsWith("#") ? tag : `#${tag}`}
              </button>
            ))}
          </div>
        )}

        {/* Story Actions with 3D spring interactions */}
        <div className="story-actions relative z-20">
          <button
            className={`${story.likedByMe ? "selected heart" : ""} ${
              likeAnimating ? "scale-125 transition-transform duration-200" : "transition-transform duration-150 active:scale-90"
            }`}
            onClick={handleLike}
            aria-label="Like story"
          >
            <Icon name="heart" />
            <span>{story.likesCount >= 1000 ? `${(story.likesCount / 1000).toFixed(1)}k` : story.likesCount}</span>
          </button>

          <button
            onClick={() => setCommentsOpen(true)}
            aria-label="Comment on story"
            className="transition-transform duration-150 active:scale-95 hover:text-white"
          >
            <Icon name="comment" />
            <span>{story.commentsCount}</span>
          </button>

          <button
            onClick={handleShare}
            aria-label="Share story"
            className="transition-transform duration-150 active:scale-95 hover:text-white"
          >
            <Icon name="share" />
            <span>{story.sharesCount > 0 ? story.sharesCount : "Share"}</span>
          </button>

          <button
            className={`save-action ${story.savedByMe ? "selected" : ""} transition-transform duration-150 active:scale-90 hover:scale-110`}
            onClick={() => toggleSave(story.id)}
            aria-label="Save story"
          >
            <Icon name="bookmark" />
          </button>
        </div>
      </article>

      {/* Comments Drawer / Modal */}
      <CommentsModal
        story={story}
        isOpen={commentsOpen}
        onClose={() => setCommentsOpen(false)}
      />
    </>
  );
}
