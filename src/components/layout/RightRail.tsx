import React from "react";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { DEFAULT_AVATAR } from "../../data/mockData";
import { Page } from "../../types";

export function RightRail({
  onNavigate,
  onOpenUser,
}: {
  onNavigate: (page: Page) => void;
  onOpenUser?: (userId: string) => void;
}) {
  const {
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    followingUserIds,
    toggleFollow,
    trendingTags,
    managedUsers,
  } = useTellora();

  const suggestedList = managedUsers.filter((u) => u.status !== "suspended").slice(0, 5);

  return (
    <aside className="right-rail">
      {/* Search Input */}
      <label className="search-box">
        <Icon name="search" size={18} />
        <input
          aria-label="Search"
          placeholder="Search Tellora stories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="text-[var(--muted)] hover:text-white text-xs px-1"
          >
            ✕
          </button>
        )}
      </label>

      {/* Tag filter notification if a tag is active */}
      {selectedTag && (
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[rgba(110,125,255,0.15)] border border-[rgba(134,122,255,0.3)] text-xs text-white">
          <span>
            Filtering by <strong>{selectedTag}</strong>
          </span>
          <button
            onClick={() => setSelectedTag(null)}
            className="text-[var(--muted)] hover:text-white"
          >
            Clear
          </button>
        </div>
      )}

      {/* Trending Hashtags Card */}
      <section className="rail-card glass">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DISCOVER</span>
            <h3>Trending stories</h3>
          </div>
          <button onClick={() => onNavigate("explore")}>View all</button>
        </div>

        {trendingTags.map((item, i) => (
          <button
            className={`trend-item ${selectedTag === item.tag ? "!text-[var(--blue)] font-bold" : ""}`}
            key={item.tag}
            onClick={() => {
              setSelectedTag(item.tag);
              onNavigate("home");
            }}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            <strong>
              {item.tag}
              <small>{item.count}</small>
            </strong>
            <Icon name="arrow" size={16} />
          </button>
        ))}
      </section>

      {/* People to follow Card */}
      <section className="rail-card glass">
        <div className="section-heading">
          <h3>People to follow</h3>
          <button onClick={() => onNavigate("explore")}>See all</button>
        </div>

        {suggestedList.map((person) => {
          const isFollowed = followingUserIds.includes(person.id);
          return (
            <div className="follow-row" key={person.id}>
              <img
                src={person?.avatar || DEFAULT_AVATAR}
                alt={person?.name || "User"}
                className="cursor-pointer"
                onClick={() => onOpenUser?.(person.id)}
              />
              <span className="cursor-pointer" onClick={() => onOpenUser?.(person.id)}>
                <strong>{person?.name || "User"}</strong>
                <small>@{person?.username || "user"}</small>
              </span>
              <button
                className={isFollowed ? "following" : ""}
                onClick={() => toggleFollow(person.id)}
              >
                {isFollowed ? "Following" : "Follow"}
              </button>
            </div>
          );
        })}
      </section>

      <footer className="rail-footer">
        About · Privacy · Terms · Guidelines · Help
        <br />© {new Date().getFullYear()} Tellora
      </footer>
    </aside>
  );
}
