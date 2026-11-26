import React, { useState } from "react";
import { User, Story, Page } from "../../types";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { EditProfileModal } from "./EditProfileModal";
import { sampleUsers, DEFAULT_AVATAR } from "../../data/mockData";
import { useCardTilt3D } from "../../hooks/useCardTilt3D";

function ProfileStoryCard({
  story,
  index,
  isOwner,
  onDelete,
  badgeText,
}: {
  story: Story;
  index: number;
  isOwner?: boolean;
  onDelete?: () => void;
  badgeText?: string;
}) {
  const { cardProps, glarePosition } = useCardTilt3D({ maxTilt: 7, scale: 1.02 });

  return (
    <article
      {...cardProps}
      className="profile-story glass group relative overflow-hidden transition-all duration-300 hover:shadow-[0_20px_45px_rgba(0,0,0,0.5)] hover:border-[rgba(160,108,255,0.4)]"
    >
      {/* 3D Glare */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-10"
        style={{
          background: `radial-gradient(circle 250px at ${glarePosition.x}% ${glarePosition.y}%, rgba(255,255,255,0.18), transparent 70%)`,
          opacity: glarePosition.opacity,
        }}
      />

      <div className={`story-gradient gradient-${index % 3} relative overflow-hidden`}>
        {story.images[0] ? (
          <img
            src={story.images[0]}
            alt={story.title}
            className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <span>{story.category}</span>
        )}
        <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded bg-[rgba(0,0,0,0.65)] backdrop-blur-md text-[10px] font-bold text-white z-20">
          {badgeText || story.category}
        </span>
      </div>

      <div className="relative z-20">
        <h3 className="line-clamp-2 transition-colors duration-200 group-hover:text-[#d8c4ff]">
          {story.title}
        </h3>
        <p>
          {story.likesCount} likes · {story.commentsCount} comments
        </p>
        {isOwner && onDelete && (
          <div className="flex items-center gap-1 mt-2">
            <button
              className="text-xs text-red-400 hover:text-red-300 p-1 cursor-pointer transition-colors"
              onClick={onDelete}
              title="Delete story"
            >
              <Icon name="trash" size={15} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export function ProfileView({
  userId,
  targetUserId,
  onNavigate,
  onOpenCreate,
  onEditStory,
  onEditDraft,
  onOpenAuthor,
  onBack,
}: {
  userId?: string;
  targetUserId?: string;
  onNavigate?: (page: Page) => void;
  onOpenCreate?: () => void;
  onEditStory?: (story: Story) => void;
  onEditDraft?: (draft: Story) => void;
  onOpenAuthor?: (authorId: string) => void;
  onBack?: () => void;
}) {
  const {
    currentUser,
    stories,
    drafts,
    deleteDraft,
    publishDraft,
    followingUserIds,
    toggleFollow,
    startConversationWith,
    deleteStory,
  } = useTellora();

  const [activeTab, setActiveTab] = useState<"stories" | "drafts" | "saved" | "about">("stories");
  const [editModalOpen, setEditModalOpen] = useState(false);

  const effectiveUserId = userId || targetUserId;
  const navigate = (p: Page) => {
    if (p === "create" && onOpenCreate) {
      onOpenCreate();
    } else if (onNavigate) {
      onNavigate(p);
    }
  };

  // Determine which user profile to show
  const isOwner = !effectiveUserId || effectiveUserId === currentUser?.id;
  const user: User = isOwner
    ? currentUser || {
        id: "guest",
        name: "Maya Chen",
        username: "mayawrites",
        email: "maya@tellora.com",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=faces&fit=crop&w=160&h=160",
        bio: "Collecting small moments, family recipes, and the sentences I wish I’d said sooner.",
        coverQuote: "“I write to remember who I was becoming.”",
        followersCount: 12400,
        followingCount: 318,
        storiesCount: 28,
        likesCount: 42000,
        isVerified: true,
      }
    : Object.values(sampleUsers).find((u) => u.id === effectiveUserId) || {
        id: effectiveUserId,
        name: "Storyteller",
        username: "writer",
        email: "writer@tellora.com",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
        bio: "Storyteller on Tellora.",
        followersCount: 1400,
        followingCount: 120,
        storiesCount: 5,
        likesCount: 3200,
      };

  const isFollowed = followingUserIds.includes(user.id);

  // Filter stories for this user
  const userStories = stories.filter(
    (s) => s.authorId === user.id || s.authorUsername === user.username
  );

  // Filter saved stories (for owner)
  const savedStories = stories.filter((s) => s.savedByMe);

  const handleStartMessage = () => {
    startConversationWith(user);
    navigate("messages");
  };

  return (
    <main className="standard-page profile-page">
      {onBack && !isOwner && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-white mb-4 transition-colors cursor-pointer"
        >
          <Icon name="arrow" size={14} className="rotate-180" />
          <span>Back to Feed</span>
        </button>
      )}

      {/* Profile Hero with Cover Art & Glass Info */}
      <section className="profile-hero glass overflow-hidden">
        <div className="cover-art relative overflow-hidden group">
          <div className="orb animate-pulse" />
          <div className="cover-quote transition-transform duration-500 group-hover:scale-105">
            {user.coverQuote || "“Every person has a story. Every story matters.”"}
          </div>
        </div>

        <div className="profile-info">
          <img
            src={user?.avatar || DEFAULT_AVATAR}
            alt={user?.name || "Profile"}
            className="transition-transform duration-300 hover:scale-105 ring-2 ring-[var(--violet)]"
          />
          <div className="profile-name">
            <h1 className="flex items-center gap-2">
              {user?.name || "Storyteller"}
              {user?.isVerified && (
                <span className="verified">
                  <Icon name="check" size={12} />
                </span>
              )}
            </h1>
            <span>@{user?.username || "storyteller"}</span>
          </div>

          <div className="flex items-center gap-2">
            {isOwner ? (
              <button
                className="secondary-button cursor-pointer transition-transform hover:scale-105 active:scale-95"
                onClick={() => setEditModalOpen(true)}
              >
                <Icon name="create" size={17} /> Edit profile
              </button>
            ) : (
              <>
                <button
                  className={`primary-button !py-2 !px-4 cursor-pointer transition-all duration-200 active:scale-95 ${
                    isFollowed ? "!bg-[rgba(255,255,255,0.1)] !border-[var(--line)]" : "shadow-[0_0_20px_rgba(110,125,255,0.4)]"
                  }`}
                  onClick={() => toggleFollow(user.id)}
                >
                  <Icon name={isFollowed ? "check" : "spark"} size={15} />
                  <span>{isFollowed ? "Following" : "Follow"}</span>
                </button>
                <button
                  className="secondary-button !py-2 !px-4 cursor-pointer transition-transform hover:scale-105 active:scale-95"
                  onClick={handleStartMessage}
                >
                  <Icon name="messages" size={16} />
                  <span>Message</span>
                </button>
              </>
            )}
          </div>
        </div>

        <p className="leading-relaxed">{user.bio}</p>

        {/* Profile Statistics Strip */}
        <div className="profile-stats">
          <span>
            <strong>{userStories.length > 0 ? userStories.length : user.storiesCount}</strong> Stories
          </span>
          <span>
            <strong>
              {user.followersCount >= 1000
                ? `${(user.followersCount / 1000).toFixed(1)}K`
                : user.followersCount}
            </strong>{" "}
            Followers
          </span>
          <span>
            <strong>{user.followingCount}</strong> Following
          </span>
          <span>
            <strong>
              {user.likesCount >= 1000 ? `${(user.likesCount / 1000).toFixed(1)}K` : user.likesCount}
            </strong>{" "}
            Likes
          </span>
        </div>
      </section>

      {/* Profile Tabs */}
      <div className="profile-tabs">
        <button
          className={activeTab === "stories" ? "active" : ""}
          onClick={() => setActiveTab("stories")}
        >
          Stories ({userStories.length})
        </button>

        {isOwner && (
          <button
            className={activeTab === "drafts" ? "active" : ""}
            onClick={() => setActiveTab("drafts")}
          >
            Drafts {drafts.length > 0 && <span>{drafts.length}</span>}
          </button>
        )}

        {isOwner && (
          <button
            className={activeTab === "saved" ? "active" : ""}
            onClick={() => setActiveTab("saved")}
          >
            Saved ({savedStories.length})
          </button>
        )}

        <button
          className={activeTab === "about" ? "active" : ""}
          onClick={() => setActiveTab("about")}
        >
          About
        </button>
      </div>

      {/* Tab: Published Stories */}
      {activeTab === "stories" && (
        <>
          <div className="profile-story-header">
            <div>
              <span className="eyebrow">COLLECTION</span>
              <h2>Published stories</h2>
            </div>
            {isOwner && (
              <button className="primary-button cursor-pointer" onClick={() => navigate("create")}>
                <Icon name="create" size={17} /> New story
              </button>
            )}
          </div>

          {userStories.length === 0 ? (
            <div className="text-center py-16 text-[var(--muted)]">
              <Icon name="spark" size={36} className="mx-auto mb-2 opacity-40 text-[#a06cff]" />
              <p className="text-base text-white">No stories published yet.</p>
              <p className="text-xs mt-1">Start writing your first piece in Story Studio.</p>
              {isOwner && (
                <button className="primary-button mt-4 cursor-pointer" onClick={() => navigate("create")}>
                  Write First Story
                </button>
              )}
            </div>
          ) : (
            <div className="profile-story-grid">
              {userStories.map((story, i) => (
                <ProfileStoryCard
                  key={story.id}
                  story={story}
                  index={i}
                  isOwner={isOwner}
                  onDelete={() => {
                    if (confirm("Delete this story?")) deleteStory(story.id);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Tab: Drafts */}
      {activeTab === "drafts" && isOwner && (
        <>
          <div className="profile-story-header">
            <div>
              <span className="eyebrow">IN PROGRESS</span>
              <h2>Saved drafts ({drafts.length})</h2>
            </div>
            <button className="primary-button cursor-pointer" onClick={() => navigate("create")}>
              <Icon name="create" size={17} /> New story
            </button>
          </div>

          {drafts.length === 0 ? (
            <div className="text-center py-16 text-[var(--muted)]">
              <Icon name="create" size={36} className="mx-auto mb-2 opacity-40" />
              <p className="text-base text-white">No active drafts.</p>
              <p className="text-xs mt-1">Stories you save as drafts will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {drafts.map((draft) => (
                <div
                  key={draft.id}
                  className="glass rounded-2xl p-5 border border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[rgba(160,108,255,0.4)]"
                >
                  <div className="space-y-1">
                    <span className="eyebrow">{draft.category || "DRAFT"}</span>
                    <h3 className="text-lg font-serif text-white">{draft.title || "Untitled Draft"}</h3>
                    <p className="text-xs text-[var(--muted)] line-clamp-1">{draft.body}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      className="secondary-button !py-2 !px-3 !text-xs cursor-pointer"
                      onClick={() => {
                        const editHandler = onEditStory || onEditDraft;
                        if (editHandler) {
                          editHandler(draft);
                        } else {
                          navigate("create");
                        }
                      }}
                    >
                      <Icon name="edit" size={14} /> Continue Editing
                    </button>
                    <button
                      className="primary-button !py-2 !px-3 !text-xs cursor-pointer"
                      onClick={() => publishDraft(draft.id)}
                    >
                      <Icon name="spark" size={14} /> Publish
                    </button>
                    <button
                      className="text-red-400 hover:text-red-300 p-2 text-xs cursor-pointer"
                      onClick={() => deleteDraft(draft.id)}
                      title="Discard draft"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Tab: Saved Bookmarks */}
      {activeTab === "saved" && isOwner && (
        <>
          <div className="profile-story-header">
            <div>
              <span className="eyebrow">BOOKMARKS</span>
              <h2>Stories you saved ({savedStories.length})</h2>
            </div>
          </div>

          {savedStories.length === 0 ? (
            <div className="text-center py-16 text-[var(--muted)]">
              <Icon name="bookmark" size={36} className="mx-auto mb-2 opacity-40 text-[#a06cff]" />
              <p className="text-base text-white">No saved stories yet.</p>
              <p className="text-xs mt-1">Click the bookmark icon on any story card to save it for later.</p>
            </div>
          ) : (
            <div className="profile-story-grid">
              {savedStories.map((story, i) => (
                <ProfileStoryCard
                  key={story.id}
                  story={story}
                  index={i}
                  badgeText={`by ${story.authorName}`}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Tab: About */}
      {activeTab === "about" && (
        <div className="glass rounded-2xl p-6 sm:p-8 border border-[var(--line)] space-y-6 max-w-2xl">
          <div>
            <span className="eyebrow block mb-1">BIOGRAPHY</span>
            <p className="text-white text-base leading-relaxed">{user.bio}</p>
          </div>

          <div className="pt-4 border-t border-[var(--line)] grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1">
                Member Since
              </span>
              <strong className="text-sm text-white">
                {user.joinedDate || "January 2024"}
              </strong>
            </div>
            <div>
              <span className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1">
                Status
              </span>
              <strong className="text-sm text-[#c8a8ff] flex items-center gap-1">
                <Icon name="check" size={14} /> Active Storyteller
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <EditProfileModal
          user={user}
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
        />
      )}
    </main>
  );
}
