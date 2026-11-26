import React, { useState } from "react";
import { useTellora } from "../../context/TelloraContext";
import { Logo, LogoMark } from "../common/Logo";
import { Icon } from "../common/Icon";
import { Page, Story } from "../../types";
import { sampleUsers, DEFAULT_AVATAR } from "../../data/mockData";
import { useCardTilt3D } from "../../hooks/useCardTilt3D";

export interface LandingPageProps {
  onEnterApp: (targetPage?: Page, storyToView?: Story) => void;
  onSearch?: (query: string) => void;
}

export function LandingPage({ onEnterApp, onSearch }: LandingPageProps) {
  const { isAuthenticated, stories, showToast } = useTellora();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroSearchInput, setHeroSearchInput] = useState("");

  // 3D Tilt for Hero Showcase Card
  const { cardProps: heroCardProps, glarePosition: heroGlare } = useCardTilt3D({
    maxTilt: 7,
    scale: 1.02,
    speed: 350,
  });

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = heroSearchInput.trim();
    if (!query) {
      showToast("Please enter a keyword, topic, or author to search");
      return;
    }
    showToast(`Searching for "${query}"... Please sign in to explore`);
    if (onSearch) {
      onSearch(query);
    } else {
      onEnterApp("signin");
    }
  };

  const handleTagClick = (tag: string) => {
    showToast(`Exploring "${tag}"... Sign in to view all stories`);
    if (onSearch) {
      onSearch(tag);
    } else {
      onEnterApp("signin");
    }
  };

  const handleActionRequiresAuth = (destination: Page = "signin", feedbackText?: string) => {
    if (isAuthenticated) {
      onEnterApp(destination);
    } else {
      if (feedbackText) {
        showToast(feedbackText);
      }
      onEnterApp("signin");
    }
  };

  const featuredStories = stories.slice(0, 3);
  const communityCreators = [
    {
      name: "Maya Chen",
      username: "@mayawrites",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=faces&fit=crop&w=160&h=160",
      role: "Memoirist & Food Essayist",
      stories: "28 Stories",
      followers: "12.4K Followers",
      quote: "“I write to remember who I was becoming.”",
    },
    {
      name: "Theo Martin",
      username: "@theonotes",
      avatar: sampleUsers.theo?.avatar || DEFAULT_AVATAR,
      role: "Architect & Daily Observer",
      stories: "34 Stories",
      followers: "15.4K Followers",
      quote: "“Buildings stand for centuries, but moments last forever.”",
    },
    {
      name: "Aisha Jordan",
      username: "@aishaj",
      avatar: sampleUsers.aisha?.avatar || DEFAULT_AVATAR,
      role: "Mountain Climber & Travel Writer",
      stories: "19 Stories",
      followers: "8.9K Followers",
      quote: "“The world is quietest right before everything changes.”",
    },
    {
      name: "Noah Williams",
      username: "@noahwanders",
      avatar: sampleUsers.noah?.avatar || DEFAULT_AVATAR,
      role: "Urban Photographer & Poet",
      stories: "14 Stories",
      followers: "6.8K Followers",
      quote: "“Look closely enough and every corner tells a secret.”",
    },
  ];

  const platformFeatures = [
    {
      id: "share",
      title: "Share Your Stories",
      description:
        "Publish high-impact text and photography with our elegant Story Studio. Every layout is crafted for readability and depth.",
      icon: "create" as const,
      color: "from-[#6e7dff] to-[#a06cff]",
    },
    {
      id: "discover",
      title: "Discover New Voices",
      description:
        "Explore curated collections, trending hashtags, and authentic perspectives categorized by real-life emotion.",
      icon: "explore" as const,
      color: "from-[#a06cff] to-[#6bd8e6]",
    },
    {
      id: "connect",
      title: "Connect With People",
      description:
        "Follow thoughtful creators, leave meaningful responses, and build lasting friendships around shared life lessons.",
      icon: "users" as const,
      color: "from-[#6bd8e6] to-[#6e7dff]",
    },
    {
      id: "messages",
      title: "Private Messaging",
      description:
        "Communicate directly in a beautiful, responsive chat interface with online status indicators and instant replies.",
      icon: "messages" as const,
      color: "from-[#a06cff] to-[#ff6e96]",
    },
    {
      id: "community",
      title: "Create Your Community",
      description:
        "Find people who share your specific passions, from morning coffee rituals to mountain climbing expeditions.",
      icon: "spark" as const,
      color: "from-[#ff6e96] to-[#6e7dff]",
    },
  ];

  const howItWorksSteps = [
    {
      number: "01",
      title: "Create Your Account",
      description:
        "Choose your handle, set your avatar, and craft a personalized bio and cover quote that captures your voice.",
    },
    {
      number: "02",
      title: "Write and Share Your Story",
      description:
        "Use our distraction-free story editor. Add beautiful photographs, tags, and categories that make your words resonate.",
    },
    {
      number: "03",
      title: "Connect With the Community",
      description:
        "Receive thoughtful feedback, appreciate others' words, and become part of a community that values authentic human experience.",
    },
  ];

  const popularTags = [
    "#memoir",
    "#photography",
    "#architecture",
    "#morningreflections",
    "#creativewriting",
    "#traveldiaries",
    "#philosophy",
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative overflow-x-hidden selection:bg-[rgba(160,108,255,0.35)]">
      {/* Ambient background glows */}
      <div className="ambient ambient-one !opacity-25" />
      <div className="ambient ambient-two !opacity-20" />
      <div className="fixed top-[30%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[760px] h-[760px] bg-[radial-gradient(circle,rgba(110,125,255,0.1)_0%,transparent_70%)] pointer-events-none blur-3xl" />

      {/* 2. NAVIGATION BAR */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-2xl bg-[rgba(7,9,15,0.85)] border-b border-[var(--line)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--muted)]">
            <a href="#hero" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#featured" className="hover:text-white transition-colors">
              Explore
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#community" className="hover:text-white transition-colors">
              Community
            </a>
          </nav>

          {/* Auth Action Buttons - Always Visible */}
          <div className="hidden md:flex items-center gap-3">
            <button
              className="px-4 py-2 text-sm font-semibold text-[var(--muted)] hover:text-white transition-colors cursor-pointer"
              onClick={() => onEnterApp("signin")}
            >
              Log In
            </button>
            <button
              className="primary-button !py-2.5 !px-5 !text-sm cursor-pointer"
              onClick={() => onEnterApp("signup")}
            >
              <Icon name="spark" size={15} />
              <span>Sign Up</span>
            </button>
            {isAuthenticated && (
              <button
                className="secondary-button !py-2.5 !px-4 !text-sm cursor-pointer ml-1"
                onClick={() => onEnterApp("home")}
              >
                <span>Feed</span>
                <Icon name="arrow" size={14} />
              </button>
            )}
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              className="p-2 text-[var(--muted)] hover:text-white focus:outline-none cursor-pointer"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              <Icon name={mobileMenuOpen ? "close" : "more"} size={22} />
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden glass border-b border-[var(--line)] px-6 py-5 space-y-4 animate-in slide-in-from-top-4 duration-200">
            <nav className="flex flex-col space-y-3 text-sm font-medium">
              <a
                href="#hero"
                className="text-white hover:text-[#c8a8ff]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </a>
              <a
                href="#featured"
                className="text-[var(--muted)] hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Explore
              </a>
              <a
                href="#about"
                className="text-[var(--muted)] hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </a>
              <a
                href="#features"
                className="text-[var(--muted)] hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="text-[var(--muted)] hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                How It Works
              </a>
              <a
                href="#community"
                className="text-[var(--muted)] hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Community
              </a>
            </nav>

            <div className="pt-4 border-t border-[var(--line)] flex flex-col gap-2.5">
              <button
                className="secondary-button w-full justify-center !py-2.5 cursor-pointer"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterApp("signin");
                }}
              >
                Log In
              </button>
              <button
                className="primary-button w-full justify-center !py-2.5 cursor-pointer"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterApp("signup");
                }}
              >
                Sign Up
              </button>
              {isAuthenticated && (
                <button
                  className="secondary-button w-full justify-center !py-2.5 text-[#c8a8ff]"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onEnterApp("home");
                  }}
                >
                  Enter Tellora Feed →
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 3. HERO SECTION */}
      <section
        id="hero"
        className="relative pt-10 pb-20 md:pt-16 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Hero Copy & Search Experience */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left z-10">
            {/* Tellora Brand Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[rgba(160,108,255,0.12)] border border-[rgba(160,108,255,0.3)] text-xs font-semibold text-[#c8a8ff] tracking-wide">
              <LogoMark size={18} />
              <span>TELLORA · SOCIAL STORYTELLING</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-normal tracking-tight text-white leading-[1.12]">
              Every Story Deserves <br />
              <span className="bg-gradient-to-r from-[#6e7dff] via-[#a06cff] to-[#6bd8e6] bg-clip-text text-transparent">
                to Be Heard.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-[var(--muted)] max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Discover stories, share your experiences, and connect with a community of people who
              believe every voice matters.
            </p>

            {/* SEARCHING GO LOGIN EXPERIENCE */}
            <div className="pt-2 max-w-xl mx-auto lg:mx-0">
              <form
                onSubmit={handleHeroSearch}
                className="relative flex items-center p-1.5 rounded-2xl bg-[rgba(17,20,31,0.85)] border border-[rgba(160,108,255,0.35)] shadow-[0_12px_36px_rgba(0,0,0,0.5)] focus-within:border-[#8e7aff] focus-within:ring-2 focus-within:ring-[rgba(160,108,255,0.3)] transition-all"
              >
                <div className="pl-3.5 pr-2 text-[var(--muted)] flex items-center justify-center">
                  <Icon name="search" size={18} />
                </div>
                <input
                  type="text"
                  value={heroSearchInput}
                  onChange={(e) => setHeroSearchInput(e.target.value)}
                  placeholder="Search stories, writers, thoughts, and ideas on Tellora..."
                  className="w-full bg-transparent text-sm sm:text-base text-white placeholder-[var(--muted)] outline-none py-2 pr-2"
                />
                <button
                  type="submit"
                  className="primary-button !py-2.5 !px-5 !text-sm whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_20px_rgba(110,125,255,0.4)]"
                >
                  <span>Search</span>
                  <Icon name="arrow" size={14} />
                </button>
              </form>

              {/* Popular Search Tags */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5 pt-3 text-xs">
                <span className="text-[var(--muted)] mr-1">Trending:</span>
                {popularTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTagClick(tag)}
                    className="px-2.5 py-1 rounded-full bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] text-[var(--muted)] hover:text-white hover:border-[rgba(160,108,255,0.4)] hover:bg-[rgba(160,108,255,0.1)] transition-all cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-3">
              <button
                className="primary-button !py-3.5 !px-7 !text-base w-full sm:w-auto shadow-[0_0_35px_rgba(110,125,255,0.35)] hover:shadow-[0_0_55px_rgba(160,108,255,0.5)] transition-all cursor-pointer"
                onClick={() => handleActionRequiresAuth("create", "Sign in or create an account to start writing your story")}
              >
                <Icon name="create" size={18} />
                <span>Start Your Story</span>
              </button>
              <button
                className="secondary-button !py-3.5 !px-7 !text-base w-full sm:w-auto cursor-pointer"
                onClick={() => {
                  const featuredSection = document.getElementById("featured");
                  if (featuredSection) {
                    featuredSection.scrollIntoView({ behavior: "smooth" });
                  } else {
                    onEnterApp("signin");
                  }
                }}
              >
                <Icon name="explore" size={18} />
                <span>Explore Stories</span>
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[var(--line)] max-w-md mx-auto lg:mx-0">
              <div>
                <strong className="text-2xl sm:text-3xl font-serif text-white block">100K+</strong>
                <small className="text-xs text-[var(--muted)] uppercase tracking-wider">Stories Shared</small>
              </div>
              <div>
                <strong className="text-2xl sm:text-3xl font-serif text-[#a06cff] block">84K</strong>
                <small className="text-xs text-[var(--muted)] uppercase tracking-wider">Active Writers</small>
              </div>
              <div>
                <strong className="text-2xl sm:text-3xl font-serif text-[#6bd8e6] block">4.9 ★</strong>
                <small className="text-xs text-[var(--muted)] uppercase tracking-wider">Community Rating</small>
              </div>
            </div>
          </div>

          {/* Right Hero Visual: Authentic Tellora Knot Emblem & 3D Cards */}
          <div className="lg:col-span-5 relative perspective-1000 min-h-[480px] flex items-center justify-center">
            {/* Glowing background halo */}
            <div className="absolute w-80 h-80 bg-gradient-to-tr from-[rgba(110,125,255,0.35)] via-[rgba(160,108,255,0.25)] to-[rgba(70,25,45,0.4)] rounded-full blur-3xl pointer-events-none" />

            {/* 3D Showcase Container - The Rich Burgundy Brand Container matching user reference */}
            <div className="w-full max-w-md relative z-20">
              {/* Reference Design Frame: Deep burgundy rounded card with Tellora 3D Knot badge */}
              <div
                {...heroCardProps}
                className="rounded-[32px] p-6 sm:p-7 bg-gradient-to-br from-[#3b1523] via-[#240e17] to-[#12070c] border border-[rgba(255,255,255,0.14)] shadow-[0_35px_100px_rgba(0,0,0,0.8)] relative overflow-hidden backdrop-blur-2xl transition-all duration-300"
              >
                {/* 3D Moving Glare Overlay */}
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-10"
                  style={{
                    background: `radial-gradient(circle 350px at ${heroGlare.x}% ${heroGlare.y}%, rgba(255,255,255,0.16), transparent 70%)`,
                    opacity: heroGlare.opacity,
                  }}
                />

                {/* Top Subtle Light Streak */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                {/* Header Lockup inside the brand card */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <LogoMark size={42} />
                    <div>
                      <h4 className="font-serif text-lg text-white font-medium tracking-tight">Tellora</h4>
                      <p className="text-[11px] text-[rgba(255,255,255,0.6)]">Social Storytelling Network</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[rgba(255,255,255,0.08)] text-[#e0b8ff] border border-[rgba(255,255,255,0.12)]">
                    Official
                  </span>
                </div>

                {/* Story Preview Card inside the frame */}
                <div className="rounded-2xl bg-[rgba(12,14,22,0.7)] p-4 border border-[rgba(255,255,255,0.09)] space-y-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160"
                      alt="Aisha Jordan"
                      className="w-8 h-8 rounded-full object-cover ring-1 ring-[var(--violet)]"
                    />
                    <div>
                      <div className="text-xs font-semibold text-white flex items-center gap-1">
                        Aisha Jordan
                        <span className="verified">
                          <Icon name="check" size={9} />
                        </span>
                      </div>
                      <span className="text-[10px] text-[var(--muted)]">@aishaj · Mountain Climber</span>
                    </div>
                  </div>

                  <p className="font-serif text-sm text-white leading-snug">
                    “The trail was steeper than I remembered, but at sunrise the whole valley lit up.”
                  </p>

                  <div className="rounded-xl overflow-hidden aspect-[16/9] relative">
                    <img
                      src="https://images.unsplash.com/photo-1631285007201-315592ada85c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=800"
                      alt="Sunrise over ridge"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[var(--muted)] pt-1">
                    <span className="text-[#ff6e96] flex items-center gap-1">
                      <Icon name="heart" size={13} /> 1.2K
                    </span>
                    <span className="flex items-center gap-1">
                      <Icon name="comment" size={13} /> 84
                    </span>
                    <button
                      onClick={() => handleActionRequiresAuth("signin", "Sign in to read Aisha's full story")}
                      className="text-[#a06cff] hover:text-white font-medium cursor-pointer"
                    >
                      Read Story →
                    </button>
                  </div>
                </div>
              </div>

              {/* Floating Pill 1: Theo Martin */}
              <div className="hidden sm:flex items-center gap-3 glass px-4 py-2.5 rounded-2xl border border-[rgba(134,122,255,0.35)] shadow-[0_15px_35px_rgba(0,0,0,0.6)] absolute -bottom-5 -left-6 z-30 animate-float-card2">
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160"
                  alt="Theo Martin"
                  className="w-8 h-8 rounded-full object-cover ring-1 ring-[var(--cyan)]"
                />
                <div className="text-left">
                  <strong className="text-xs text-white block">Theo Martin</strong>
                  <small className="text-[10px] text-[#6bd8e6]">“The slow coffee ritual”</small>
                </div>
              </div>

              {/* Floating Pill 2: Maya Chen */}
              <div className="hidden sm:flex items-center gap-2.5 glass px-4 py-2 rounded-2xl border border-[rgba(255,255,255,0.14)] shadow-[0_15px_35px_rgba(0,0,0,0.6)] absolute -top-4 -right-4 z-10 animate-float-slow">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=faces&fit=crop&w=160&h=160"
                  alt="Maya Chen"
                  className="w-7 h-7 rounded-full object-cover"
                />
                <div className="text-left">
                  <strong className="text-xs text-white block">Maya Chen</strong>
                  <small className="text-[10px] text-[var(--muted)]">12.4K followers</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED STORIES SECTION */}
      <section
        id="featured"
        className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--line)]"
      >
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="eyebrow">CURATED VOICES</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white">
            Stories Worth Discovering
          </h2>
          <p className="text-base text-[var(--muted)]">
            Explore authentic reflections, creative essays, and memorable journeys shared by real people.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredStories.map((story) => {
            const coverImage =
              story.images?.[0] ||
              "https://images.unsplash.com/photo-1631285007201-315592ada85c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000";
            const authorAvatar =
              story.authorAvatar ||
              "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=faces&fit=crop&w=160&h=160";
            const authorName = story.authorName || "Tellora Writer";
            const timeAgo = story.timeAgo || "2h ago";

            return (
              <article
                key={story.id}
                className="glass rounded-3xl overflow-hidden border border-[rgba(255,255,255,0.1)] hover:border-[rgba(160,108,255,0.4)] transition-all duration-300 hover:-translate-y-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col justify-between group"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden relative">
                    <img
                      src={coverImage}
                      alt={story.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[rgba(7,9,15,0.75)] backdrop-blur-md text-[#c8a8ff] border border-[rgba(255,255,255,0.15)]">
                        {story.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={authorAvatar}
                        alt={authorName}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="text-xs text-[var(--muted)]">{authorName}</span>
                      <span className="text-[10px] text-[var(--muted)]">· {timeAgo}</span>
                    </div>

                    <h3 className="font-serif text-xl text-white group-hover:text-[#c8a8ff] transition-colors line-clamp-1">
                      {story.title}
                    </h3>

                    <p className="text-sm text-[var(--muted)] line-clamp-2 leading-relaxed">
                      {story.body}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs text-[var(--muted)]">
                  <span className="flex items-center gap-1.5 text-[#ff6e96]">
                    <Icon name="heart" size={14} />
                    <span>{story.likesCount}</span>
                  </span>
                  <button
                    onClick={() => handleActionRequiresAuth("signin", `Sign in to read "${story.title}"`)}
                    className="font-semibold text-[#a06cff] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Read Story</span>
                    <Icon name="arrow" size={13} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. PLATFORM FEATURES SECTION */}
      <section
        id="features"
        className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--line)]"
      >
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="eyebrow">CREATOR ECOSYSTEM</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white">
            Everything You Need to Tell Your Story
          </h2>
          <p className="text-base text-[var(--muted)]">
            Built from the ground up for writers, thinkers, visual storytellers, and deep listeners.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {platformFeatures.map((feat, idx) => (
            <div
              key={feat.id}
              className={`glass rounded-3xl p-8 border border-[rgba(255,255,255,0.1)] hover:border-[rgba(160,108,255,0.4)] transition-all duration-300 hover:-translate-y-1.5 space-y-4 ${
                idx === 4 ? "md:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white shadow-[0_8px_20px_rgba(110,125,255,0.3)]`}
              >
                <Icon name={feat.icon} size={22} />
              </div>

              <h3 className="text-xl font-serif text-white">{feat.title}</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. HOW IT WORKS SECTION */}
      <section
        id="how-it-works"
        className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--line)]"
      >
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="eyebrow">SIMPLE ONBOARDING</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white">
            Your Story Begins Here
          </h2>
          <p className="text-base text-[var(--muted)]">
            Three simple steps to unlock a world where your authentic voice is celebrated.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {howItWorksSteps.map((step) => (
            <div
              key={step.number}
              className="glass rounded-3xl p-8 border border-[rgba(255,255,255,0.1)] space-y-4 relative overflow-hidden"
            >
              <span className="text-5xl font-serif font-bold text-[rgba(160,108,255,0.25)] block">
                {step.number}
              </span>
              <h3 className="text-xl font-serif text-white">{step.title}</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. COMMUNITY SECTION */}
      <section
        id="community"
        className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--line)]"
      >
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="eyebrow">GLOBAL CREATIVE NETWORK</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white">
            A Community Built Around Stories
          </h2>
          <p className="text-base text-[var(--muted)]">
            Meet the writers, essayists, and everyday people sharing life-changing stories on Tellora.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {communityCreators.map((creator) => (
            <div
              key={creator.username}
              className="glass rounded-3xl p-6 border border-[rgba(255,255,255,0.1)] text-center space-y-3 hover:border-[rgba(160,108,255,0.4)] transition-all"
            >
              <img
                src={creator?.avatar || DEFAULT_AVATAR}
                alt={creator?.name || "Creator"}
                className="w-16 h-16 rounded-full object-cover mx-auto ring-2 ring-[var(--violet)]"
              />
              <div>
                <h4 className="text-base font-semibold text-white">{creator.name}</h4>
                <p className="text-xs text-[var(--muted)]">{creator.username}</p>
              </div>
              <p className="text-xs italic text-[rgba(255,255,255,0.7)]">{creator.quote}</p>
              <div className="pt-2 border-t border-[var(--line)] flex justify-around text-[11px] text-[var(--muted)]">
                <span>{creator.stories}</span>
                <span>{creator.followers}</span>
              </div>
              <button
                onClick={() => handleActionRequiresAuth("signin", `Sign in to follow ${creator.name}`)}
                className="secondary-button w-full justify-center !py-2 !text-xs cursor-pointer"
              >
                Follow
              </button>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={() => handleActionRequiresAuth("home", "Sign in to explore the full Tellora community")}
            className="primary-button !py-3.5 !px-8 cursor-pointer"
          >
            <Icon name="explore" size={17} />
            <span>Explore Community</span>
          </button>
        </div>
      </section>

      {/* 8. CALL TO ACTION SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-3xl p-10 sm:p-14 bg-gradient-to-r from-[rgba(110,125,255,0.2)] via-[rgba(160,108,255,0.25)] to-[rgba(107,216,230,0.15)] border border-[rgba(160,108,255,0.4)] text-center space-y-6 relative overflow-hidden backdrop-blur-xl">
          <div className="w-14 h-14 rounded-2xl bg-[rgba(160,108,255,0.2)] border border-[rgba(160,108,255,0.5)] flex items-center justify-center mx-auto text-[#c8a8ff]">
            <LogoMark size={32} />
          </div>

          <h2 className="text-3xl sm:text-5xl font-serif text-white">
            Your Voice Matters. Start Sharing Today.
          </h2>

          <p className="text-base sm:text-lg text-[var(--muted)] max-w-xl mx-auto">
            Join thousands of writers and readers who have found a home for genuine thoughts,
            moments, and stories on Tellora.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              className="primary-button !py-4 !px-9 !text-base shadow-[0_0_35px_rgba(160,108,255,0.5)] cursor-pointer"
              onClick={() => onEnterApp("signup")}
            >
              <Icon name="spark" size={18} />
              <span>Join Tellora Free</span>
            </button>
            <button
              className="secondary-button !py-4 !px-9 !text-base cursor-pointer"
              onClick={() => onEnterApp("signin")}
            >
              <span>Sign In to Your Account</span>
            </button>
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer className="border-t border-[var(--line)] py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-sm text-[var(--muted)]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <Logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs">
            <a href="#hero" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#featured" className="hover:text-white transition-colors">
              Explore
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#community" className="hover:text-white transition-colors">
              Community
            </a>
            <button
              onClick={() => onEnterApp("signin")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </div>

          <p className="text-xs">
            © {new Date().getFullYear()} Tellora Inc. Every story deserves to be heard.
          </p>
        </div>
      </footer>
    </div>
  );
}
