import React, { useState } from "react";
import { useTellora } from "../../context/TelloraContext";
import { StoryCard } from "./StoryCard";
import { RightRail } from "../layout/RightRail";
import { Icon } from "../common/Icon";
import { Page, Story } from "../../types";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function HomeFeedView({
  onNavigate,
  onOpenAuthor,
  onEditStory,
}: {
  onNavigate: (page: Page) => void;
  onOpenAuthor?: (authorId: string) => void;
  onEditStory?: (story: Story) => void;
}) {
  const {
    currentUser,
    stories,
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    followingUserIds,
  } = useTellora();

  const [activeTab, setActiveTab] = useState<"For You" | "Following">("For You");

  // Filtering logic
  const feedStories = stories.filter((story) => {
    if (story.status === "hidden") return false;

    // Tab filter
    if (activeTab === "Following") {
      if (!followingUserIds.includes(story.authorId)) {
        return false;
      }
    }

    // Hashtag filter
    if (selectedTag) {
      const formattedTag = selectedTag.toLowerCase().replace(/^#/, "");
      const hasTag = story.tags.some(
        (t) => t.toLowerCase().replace(/^#/, "") === formattedTag
      );
      if (!hasTag) return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = story.title.toLowerCase().includes(q);
      const matchBody = story.body.toLowerCase().includes(q);
      const matchAuthor = story.authorName.toLowerCase().includes(q);
      const matchTag = story.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchBody && !matchAuthor && !matchTag) return false;
    }

    return true;
  });

  return (
    <>
      <main className="feed">
        <header className="page-header">
          <div>
            <span className="eyebrow">TELLORA DASHBOARD · DAILY STORIES</span>
            <h1>
              {currentUser
                ? `Good ${getGreeting()}, ${currentUser.name.split(" ")[0]}`
                : "Welcome to Tellora"}
            </h1>
          </div>
          <button
            className="icon-button mobile-only"
            onClick={() => onNavigate("explore")}
            aria-label="Search"
          >
            <Icon name="search" />
          </button>
        </header>

        {/* Feed Tabs: For You & Following */}
        <div className="feed-tabs">
          {(["For You", "Following"] as const).map((tabName) => (
            <button
              key={tabName}
              className={activeTab === tabName ? "active" : ""}
              onClick={() => setActiveTab(tabName)}
            >
              {tabName}
            </button>
          ))}
        </div>

        {/* Quick Composer */}
        <button className="composer glass" onClick={() => onNavigate("create")}>
          <img
            src={currentUser?.avatar || DEFAULT_AVATAR}
            alt=""
          />
          <span>Share a moment, memory, or thought...</span>
          <span className="composer-action">
            <Icon name="image" size={18} /> Add photo
          </span>
        </button>

        {/* Tag filter strip if user selected a hashtag */}
        {selectedTag && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-[rgba(110,125,255,0.12)] border border-[rgba(134,122,255,0.3)] text-xs text-white">
            <span>
              Showing stories tagged with <strong>{selectedTag}</strong>
            </span>
            <button
              onClick={() => setSelectedTag(null)}
              className="text-[var(--muted)] hover:text-white underline text-xs"
            >
              Show all
            </button>
          </div>
        )}

        {/* Story Stream */}
        <div className="story-stream">
          {feedStories.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center text-[var(--muted)] space-y-3">
              <Icon name="spark" size={36} className="mx-auto opacity-40 text-[#a06cff]" />
              <h3 className="text-lg font-serif text-white">No stories found</h3>
              <p className="text-xs max-w-sm mx-auto">
                {activeTab === "Following"
                  ? "You aren't following anyone with stories yet. Try following authors from the right sidebar or switch to 'For You'."
                  : "No stories match your current search criteria."}
              </p>
              {activeTab === "Following" && (
                <button
                  className="primary-button mx-auto !py-2 !px-4 !text-xs mt-2"
                  onClick={() => setActiveTab("For You")}
                >
                  Explore 'For You' Feed
                </button>
              )}
            </div>
          ) : (
            feedStories.map((story) => (
              <StoryCard
                key={story.id}
                story={story}
                onOpenAuthor={onOpenAuthor}
                onEditStory={onEditStory}
              />
            ))
          )}
        </div>
      </main>

      <RightRail onNavigate={onNavigate} onOpenUser={onOpenAuthor} />
    </>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
