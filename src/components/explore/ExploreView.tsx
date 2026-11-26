import React, { useState } from "react";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { Page, Story } from "../../types";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function ExploreView({
  onNavigate,
  onOpenAuthor,
  onSelectStory,
}: {
  onNavigate: (page: Page) => void;
  onOpenAuthor?: (authorId: string) => void;
  onSelectStory?: (story: Story) => void;
}) {
  const { stories, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory } =
    useTellora();

  const categories = [
    "All",
    "Personal Experience",
    "Daily Life",
    "Memories",
    "Inspiration",
    "Travel & Places",
    "Relationships",
  ];

  const [currentCategory, setCurrentCategory] = useState(selectedCategory || "All");

  const visibleStories = stories.filter((s) => s.status !== "hidden");

  const filteredStories = visibleStories.filter((s) => {
    const matchesCategory =
      currentCategory === "All" ||
      s.category.toUpperCase().includes(currentCategory.toUpperCase());
    const matchesSearch =
      !searchQuery ||
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const featuredStory =
    visibleStories.find((s) => s.isFeatured) || visibleStories[0];

  return (
    <main className="wide-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">EXPLORE TELLORA</span>
          <h1>Find stories that stay with you.</h1>
        </div>
      </header>

      {/* Hero Search Box */}
      <label className="hero-search glass">
        <Icon name="search" />
        <input
          placeholder="Search stories, people, and hashtags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="text-[var(--muted)] hover:text-white px-2"
          >
            ✕
          </button>
        )}
      </label>

      {/* Category Pills */}
      <div className="category-row">
        {categories.map((item) => (
          <button
            className={currentCategory === item ? "active" : ""}
            onClick={() => {
              setCurrentCategory(item);
              setSelectedCategory(item === "All" ? null : item);
            }}
            key={item}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Featured Story Showcase */}
      {featuredStory && !searchQuery && currentCategory === "All" && (
        <section className="explore-feature">
          <img
            src={
              featuredStory.images[0] ||
              "https://images.unsplash.com/photo-1631285007201-315592ada85c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1400"
            }
            alt={featuredStory.title}
          />
          <div className="feature-overlay">
            <span className="eyebrow">EDITOR'S PICK · {featuredStory.category}</span>
            <h2>{featuredStory.title}</h2>
            <p className="line-clamp-2">{featuredStory.body}</p>
            <button className="primary-button" onClick={() => onNavigate("home")}>
              Read story <Icon name="arrow" size={17} />
            </button>
          </div>
        </section>
      )}

      {/* Story Grid */}
      <div className="explore-title">
        <h2>
          {currentCategory !== "All"
            ? `${currentCategory} Stories`
            : searchQuery
            ? `Search Results (${filteredStories.length})`
            : "Stories worth your time"}
        </h2>
        <button onClick={() => onNavigate("home")}>See latest in Feed</button>
      </div>

      {filteredStories.length === 0 ? (
        <div className="text-center py-16 text-[var(--muted)]">
          <Icon name="search" size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">No stories found matching your criteria.</p>
        </div>
      ) : (
        <div className="story-grid">
          {filteredStories.map((story, i) => (
            <article
              className="mini-story glass cursor-pointer hover:border-[rgba(160,108,255,0.4)] transition-all group"
              key={story.id}
              onClick={() => onNavigate("home")}
            >
              <div className={`mini-art art-${i % 3} relative overflow-hidden`}>
                {story.images[0] ? (
                  <img
                    src={story.images[0]}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <Icon name="spark" size={28} />
                )}
              </div>
              <span className="eyebrow">{story.category}</span>
              <h3 className="line-clamp-2">{story.title}</h3>
              <div
                className="cursor-pointer hover:opacity-80 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenAuthor?.(story.authorId);
                }}
              >
                <img src={story.authorAvatar || DEFAULT_AVATAR} alt="" />
                <span>
                  {story.authorName}
                  <small>
                    {Math.max(2, Math.floor(story.body.length / 300))} min read ·{" "}
                    {story.likesCount} likes
                  </small>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
