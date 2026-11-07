import { useMemo, useState } from "react";

type Page = "home" | "explore" | "create" | "notifications" | "messages" | "profile" | "settings";
type IconName =
  | Page
  | "search"
  | "more"
  | "heart"
  | "comment"
  | "bookmark"
  | "share"
  | "image"
  | "spark"
  | "send"
  | "arrow"
  | "close"
  | "check"
  | "settings";

const storyImage =
  "https://images.unsplash.com/photo-1631285007201-315592ada85c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1400";
const secondStoryImage =
  "https://images.unsplash.com/photo-1510280735181-e2708469ac80?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1400";

const avatars = {
  maya: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=faces&fit=crop&w=160&h=160",
  theo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160",
  aisha:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
  noah: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=faces&fit=crop&w=160&h=160",
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10M9 20v-6h6v6" />
      </>
    ),
    explore: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1Z" />
      </>
    ),
    create: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
    notifications: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    messages: (
      <>
        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    more: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    comment: <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />,
    bookmark: <path d="M6 3h12v18l-6-4-6 4Z" />,
    share: (
      <>
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8.5" cy="9" r="1.5" />
        <path d="m21 15-5-5L5 20" />
      </>
    ),
    spark: <path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5Z" />,
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    arrow: (
      <>
        <path d="m9 18 6-6-6-6" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo-lockup" aria-label="Tellora">
      <span className="logo-mark">
        <span>T</span>
      </span>
      {!compact && <span className="logo-word">tellora</span>}
    </div>
  );
}

const navItems: { id: Page; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "explore", label: "Explore" },
  { id: "create", label: "Create Story" },
  { id: "notifications", label: "Notifications" },
  { id: "messages", label: "Messages" },
  { id: "profile", label: "Profile" },
];

function Sidebar({ page, onNavigate }: { page: Page; onNavigate: (page: Page) => void }) {
  return (
    <aside className="sidebar">
      <Logo />
      <nav className="main-nav" aria-label="Main navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${page === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">
              <Icon name={item.id} />
            </span>
            <span>{item.label}</span>
            {item.id === "notifications" && <i className="notice-dot" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button
          className={`nav-item ${page === "settings" ? "active" : ""}`}
          onClick={() => onNavigate("settings")}
        >
          <span className="nav-icon">
            <Icon name="settings" />
          </span>
          <span>Settings</span>
        </button>
        <button className="user-chip" onClick={() => onNavigate("profile")}>
          <img src={avatars.maya} alt="Maya Chen" />
          <span>
            <strong>Maya Chen</strong>
            <small>@mayawrites</small>
          </span>
          <Icon name="more" size={18} />
        </button>
      </div>
    </aside>
  );
}

function MobileHeader({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <header className="mobile-header">
      <Logo />
      <div>
        <button className="icon-button">
          <Icon name="search" />
        </button>
        <button
          className="icon-button"
          aria-label="Settings"
          onClick={() => onNavigate("settings")}
        >
          <Icon name="settings" />
        </button>
        <button className="avatar-button" onClick={() => onNavigate("profile")}>
          <img src={avatars.maya} alt="Your profile" />
        </button>
      </div>
    </header>
  );
}

function MobileNav({ page, onNavigate }: { page: Page; onNavigate: (page: Page) => void }) {
  return (
    <nav className="mobile-nav">
      {navItems.slice(0, 5).map((item) => (
        <button
          key={item.id}
          aria-label={item.label}
          className={page === item.id ? "active" : ""}
          onClick={() => onNavigate(item.id)}
        >
          <Icon name={item.id} size={22} />
          {item.id === "notifications" && <i />}
        </button>
      ))}
    </nav>
  );
}

function Composer({ onCreate }: { onCreate: () => void }) {
  return (
    <button className="composer glass" onClick={onCreate}>
      <img src={avatars.maya} alt="" />
      <span>Share a moment, memory, or thought...</span>
      <span className="composer-action">
        <Icon name="image" size={18} /> Add photo
      </span>
    </button>
  );
}

function StoryCard({ second = false }: { second?: boolean }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [menu, setMenu] = useState(false);
  return (
    <article className="story-card glass">
      <div className="story-author">
        <img
          src={second ? avatars.theo : avatars.aisha}
          alt={second ? "Theo Martin" : "Aisha Jordan"}
        />
        <div>
          <strong>
            {second ? "Theo Martin" : "Aisha Jordan"}{" "}
            <span className="verified">
              <Icon name="check" size={10} />
            </span>
          </strong>
          <span>{second ? "@theonotes · 4h" : "@aishaj · 2h"}</span>
        </div>
        <button className="more-button" aria-label="Story menu" onClick={() => setMenu(!menu)}>
          <Icon name="more" />
        </button>
        {menu && (
          <div className="story-menu">
            <button>Copy story text</button>
            <button>Share story</button>
            <button>Report story</button>
          </div>
        )}
      </div>
      <div className="story-copy">
        <span className="eyebrow">{second ? "MEMORIES" : "PERSONAL EXPERIENCE"}</span>
        <h2>
          {second ? "The afternoon I learned to slow down" : "I almost turned back at sunrise"}
        </h2>
        <p>
          {second
            ? "My grandfather never rushed his coffee. I used to think it was just a habit. Years later, I finally understand what he was protecting."
            : "The trail was steeper than I remembered, and every part of me wanted to quit. Then the light broke over the ridge, and suddenly the difficult parts made sense."}
        </p>
      </div>
      <div className="story-image-wrap">
        <img
          src={second ? secondStoryImage : storyImage}
          alt={
            second ? "A quiet moment on a sunlit cliff" : "A hiker overlooking a mountain landscape"
          }
        />
        <span className="image-count">1 / 3</span>
      </div>
      <div className="story-tags">
        <button>#SmallMoments</button>
        <button>{second ? "#FamilyStories" : "#KeepGoing"}</button>
        <button>{second ? "#Gratitude" : "#Sunrise"}</button>
      </div>
      <div className="story-actions">
        <button className={liked ? "selected heart" : ""} onClick={() => setLiked(!liked)}>
          <Icon name="heart" />
          <span>{liked ? "1.3k" : "1.2k"}</span>
        </button>
        <button>
          <Icon name="comment" />
          <span>{second ? "58" : "84"}</span>
        </button>
        <button>
          <Icon name="share" />
          <span>{second ? "12" : "26"}</span>
        </button>
        <button
          className={`save-action ${saved ? "selected" : ""}`}
          onClick={() => setSaved(!saved)}
        >
          <Icon name="bookmark" />
        </button>
      </div>
    </article>
  );
}

function RightRail({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const people = [
    { name: "Noah Williams", user: "@noahwanders", avatar: avatars.noah },
    { name: "Theo Martin", user: "@theonotes", avatar: avatars.theo },
    { name: "Lena Ortiz", user: "@lenatells", avatar: avatars.aisha },
  ];
  return (
    <aside className="right-rail">
      <label className="search-box">
        <Icon name="search" size={18} />
        <input aria-label="Search" placeholder="Search Tellora" />
      </label>
      <section className="rail-card glass">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DISCOVER</span>
            <h3>Trending stories</h3>
          </div>
          <button onClick={() => onNavigate("explore")}>View all</button>
        </div>
        {[
          ["#StartingOver", "2.8K stories"],
          ["#SmallMoments", "1.9K stories"],
          ["#LessonsLearned", "1.4K stories"],
          ["#UnexpectedJoy", "982 stories"],
        ].map(([tag, count], i) => (
          <button className="trend-item" key={tag}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <strong>
              {tag}
              <small>{count}</small>
            </strong>
            <Icon name="arrow" size={16} />
          </button>
        ))}
      </section>
      <section className="rail-card glass">
        <div className="section-heading">
          <h3>People to follow</h3>
          <button>See all</button>
        </div>
        {people.map((person) => (
          <FollowRow key={person.user} {...person} />
        ))}
      </section>
      <footer className="rail-footer">
        About · Privacy · Terms · Help
        <br />© 2025 Tellora
      </footer>
    </aside>
  );
}

function FollowRow({ name, user, avatar }: { name: string; user: string; avatar: string }) {
  const [following, setFollowing] = useState(false);
  return (
    <div className="follow-row">
      <img src={avatar} alt={name} />
      <span>
        <strong>{name}</strong>
        <small>{user}</small>
      </span>
      <button className={following ? "following" : ""} onClick={() => setFollowing(!following)}>
        {following ? "Following" : "Follow"}
      </button>
    </div>
  );
}

function Home({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const [tab, setTab] = useState<"For You" | "Following">("For You");
  return (
    <>
      <main className="feed">
        <header className="page-header">
          <div>
            <span className="eyebrow">YOUR DAILY STORIES</span>
            <h1>Good morning, Maya</h1>
          </div>
          <button className="icon-button mobile-only">
            <Icon name="search" />
          </button>
        </header>
        <div className="feed-tabs">
          {(["For You", "Following"] as const).map((item) => (
            <button
              key={item}
              className={tab === item ? "active" : ""}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <Composer onCreate={() => onNavigate("create")} />
        <div className="story-stream">
          <StoryCard />
          <StoryCard second />
        </div>
      </main>
      <RightRail onNavigate={onNavigate} />
    </>
  );
}

function Explore({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const categories = [
    "For You",
    "Daily Life",
    "Memories",
    "Inspiration",
    "Travel",
    "Relationships",
  ];
  const [category, setCategory] = useState("For You");
  return (
    <main className="wide-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">EXPLORE TELLORA</span>
          <h1>Find stories that stay with you.</h1>
        </div>
      </header>
      <label className="hero-search glass">
        <Icon name="search" />
        <input placeholder="Search stories, people, and hashtags" />
      </label>
      <div className="category-row">
        {categories.map((item) => (
          <button
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
            key={item}
          >
            {item}
          </button>
        ))}
      </div>
      <section className="explore-feature">
        <img src={storyImage} alt="Featured mountain story" />
        <div className="feature-overlay">
          <span className="eyebrow">EDITOR'S PICK</span>
          <h2>The stories we carry up the mountain</h2>
          <p>Six strangers. One trail. A collection of reasons to keep moving forward.</p>
          <button className="primary-button">
            Read story <Icon name="arrow" size={17} />
          </button>
        </div>
      </section>
      <div className="explore-title">
        <h2>Stories worth your time</h2>
        <button onClick={() => onNavigate("home")}>See latest</button>
      </div>
      <div className="story-grid">
        {[
          ["The quiet courage of beginning again", "Aisha Jordan", avatars.aisha],
          ["What my father taught me without words", "Theo Martin", avatars.theo],
          ["A letter to the city that raised me", "Noah Williams", avatars.noah],
        ].map(([title, author, avatar], i) => (
          <article className="mini-story glass" key={title}>
            <div className={`mini-art art-${i}`}>
              <Icon name="spark" size={28} />
            </div>
            <span className="eyebrow">{i === 1 ? "FAMILY" : "PERSONAL EXPERIENCE"}</span>
            <h3>{title}</h3>
            <div>
              <img src={avatar} alt="" />
              <span>
                {author}
                <small>
                  {i + 3} min read · {86 + i * 41} likes
                </small>
              </span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

function CreateStory({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(false);
  const count = body.length;
  if (published)
    return (
      <main className="center-page">
        <div className="success-card glass">
          <span className="success-icon">
            <Icon name="check" size={32} />
          </span>
          <span className="eyebrow">STORY PUBLISHED</span>
          <h1>Your story is now part of Tellora.</h1>
          <p>Every story shared makes someone feel a little less alone.</p>
          <button className="primary-button" onClick={onDone}>
            View in home feed <Icon name="arrow" size={17} />
          </button>
        </div>
      </main>
    );
  return (
    <main className="editor-page">
      <header className="editor-header">
        <button className="back-link" onClick={onDone}>
          Cancel
        </button>
        <div>
          <span className="eyebrow">STORY STUDIO</span>
          <h1>Create a story</h1>
        </div>
        <button className="secondary-button">Save draft</button>
      </header>
      <div className="editor-layout">
        <section className="editor-card glass">
          <label className="field-label">STORY TITLE</label>
          <input
            className="title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your story a meaningful title..."
            maxLength={90}
          />
          <div className="editor-rule" />
          <label className="field-label">YOUR STORY</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Take your time. Tell it the way you remember it..."
          />
          <div className="editor-toolbar">
            <span>{count} characters</span>
            <div>
              <button>
                <strong>B</strong>
              </button>
              <button>
                <em>I</em>
              </button>
              <button>
                <Icon name="image" size={18} />
              </button>
            </div>
          </div>
        </section>
        <aside className="editor-options">
          <section className="option-card glass">
            <h3>Add images</h3>
            <p>Bring your story to life. Up to 6 images.</p>
            <button className="upload-zone">
              <Icon name="image" size={27} />
              <strong>Choose images</strong>
              <span>JPG or PNG, up to 10 MB</span>
            </button>
          </section>
          <section className="option-card glass">
            <label className="field-label">CATEGORY</label>
            <select defaultValue="Personal Experience">
              <option>Personal Experience</option>
              <option>Daily Life</option>
              <option>Memories</option>
              <option>Funny Moments</option>
              <option>Inspiration</option>
            </select>
            <label className="field-label">HASHTAGS</label>
            <input placeholder="Add a hashtag and press Enter" />
          </section>
          <button
            className="primary-button publish"
            disabled={!title || !body}
            onClick={() => setPublished(true)}
          >
            <Icon name="spark" size={18} /> Publish story
          </button>
        </aside>
      </div>
    </main>
  );
}

const notificationData = [
  {
    avatar: avatars.aisha,
    text: (
      <>
        <strong>Aisha Jordan</strong> liked your story <b>“The recipe I almost forgot.”</b>
      </>
    ),
    time: "8 min",
    icon: "heart" as IconName,
  },
  {
    avatar: avatars.theo,
    text: (
      <>
        <strong>Theo Martin</strong> left a thoughtful comment on your story.
      </>
    ),
    time: "42 min",
    icon: "comment" as IconName,
  },
  {
    avatar: avatars.noah,
    text: (
      <>
        <strong>Noah Williams</strong> started following your stories.
      </>
    ),
    time: "2h",
    icon: "profile" as IconName,
  },
];

function Notifications() {
  const [read, setRead] = useState(false);
  return (
    <main className="standard-page">
      <header className="page-header split">
        <div>
          <span className="eyebrow">STAY CONNECTED</span>
          <h1>Notifications</h1>
        </div>
        <button className="text-button" onClick={() => setRead(true)}>
          Mark all as read
        </button>
      </header>
      <h4 className="day-label">TODAY</h4>
      <section className="notification-list glass">
        {notificationData.map((item, i) => (
          <button className={`notification-row ${!read && i < 2 ? "unread" : ""}`} key={i}>
            <div className="notification-avatar">
              <img src={item.avatar} alt="" />
              <span>
                <Icon name={item.icon} size={12} />
              </span>
            </div>
            <p>
              {item.text}
              <small>{item.time} ago</small>
            </p>
            <Icon name="arrow" size={17} />
          </button>
        ))}
      </section>
      <h4 className="day-label">YESTERDAY</h4>
      <section className="notification-list glass">
        <button className="notification-row">
          <div className="notification-avatar">
            <img src={avatars.maya} alt="" />
            <span>
              <Icon name="spark" size={12} />
            </span>
          </div>
          <p>
            Your story <b>“Notes from a rainy Tuesday”</b> reached 500 readers.
            <small>Yesterday at 6:20 PM</small>
          </p>
          <Icon name="arrow" size={17} />
        </button>
      </section>
    </main>
  );
}

function Messages() {
  const [selected, setSelected] = useState(0);
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const conversations = [
    {
      name: "Aisha Jordan",
      avatar: avatars.aisha,
      preview: "That line really stayed with me.",
      time: "2m",
      unread: 2,
    },
    {
      name: "Theo Martin",
      avatar: avatars.theo,
      preview: "I’d love to hear the rest.",
      time: "1h",
      unread: 0,
    },
    {
      name: "Noah Williams",
      avatar: avatars.noah,
      preview: "Thank you for sharing this.",
      time: "Tue",
      unread: 0,
    },
  ];
  const active = conversations[selected];
  const send = () => {
    if (draft.trim()) {
      setSent([...sent, draft.trim()]);
      setDraft("");
    }
  };
  return (
    <main className="messages-page glass">
      <section className="conversation-panel">
        <header>
          <span className="eyebrow">PRIVATE STORIES</span>
          <h1>Messages</h1>
        </header>
        <label className="search-box">
          <Icon name="search" size={17} />
          <input placeholder="Search conversations" />
        </label>
        <div className="conversation-list">
          {conversations.map((item, i) => (
            <button
              className={selected === i ? "active" : ""}
              onClick={() => setSelected(i)}
              key={item.name}
            >
              <span className="online-avatar">
                <img src={item.avatar} alt="" />
                <i />
              </span>
              <span>
                <strong>{item.name}</strong>
                <small>{item.preview}</small>
              </span>
              <em>
                {item.time}
                {item.unread > 0 && <b>{item.unread}</b>}
              </em>
            </button>
          ))}
        </div>
      </section>
      <section className="chat-panel">
        <header>
          <span className="online-avatar">
            <img src={active.avatar} alt="" />
            <i />
          </span>
          <div>
            <strong>{active.name}</strong>
            <small>Online now</small>
          </div>
          <button className="more-button">
            <Icon name="more" />
          </button>
        </header>
        <div className="message-history">
          <div className="date-divider">
            <span>Today</span>
          </div>
          <div className="bubble received">
            Your story about your grandmother’s kitchen reminded me of home.<small>10:24 AM</small>
          </div>
          <div className="bubble sent">
            That means more than you know. I almost didn’t publish it.<small>10:27 AM · Read</small>
          </div>
          <div className="bubble received">
            I’m glad you did. That line really stayed with me.<small>10:28 AM</small>
          </div>
          {sent.map((message, i) => (
            <div className="bubble sent" key={i}>
              {message}
              <small>Now · Sent</small>
            </div>
          ))}
        </div>
        <div className="message-composer">
          <button>
            <Icon name="image" />
          </button>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Write a message..."
          />
          <button className="send-button" onClick={send}>
            <Icon name="send" size={18} />
          </button>
        </div>
      </section>
    </main>
  );
}

function Profile({ onCreate }: { onCreate: () => void }) {
  return (
    <main className="standard-page profile-page">
      <section className="profile-hero glass">
        <div className="cover-art">
          <div className="orb" />
          <div className="cover-quote">
            “I write to remember
            <br />
            who I was becoming.”
          </div>
        </div>
        <div className="profile-info">
          <img src={avatars.maya} alt="Maya Chen" />
          <div className="profile-name">
            <h1>Maya Chen</h1>
            <span>@mayawrites</span>
          </div>
          <button className="secondary-button">
            <Icon name="create" size={17} /> Edit profile
          </button>
        </div>
        <p>
          Collecting small moments, family recipes, and the sentences I wish I’d said sooner. Based
          in Vancouver.
        </p>
        <div className="profile-stats">
          <span>
            <strong>28</strong> Stories
          </span>
          <span>
            <strong>12.4K</strong> Followers
          </span>
          <span>
            <strong>318</strong> Following
          </span>
          <span>
            <strong>42K</strong> Likes
          </span>
        </div>
      </section>
      <div className="profile-tabs">
        <button className="active">Stories</button>
        <button>
          Drafts <span>3</span>
        </button>
        <button>Saved</button>
        <button>About</button>
      </div>
      <div className="profile-story-header">
        <div>
          <span className="eyebrow">YOUR COLLECTION</span>
          <h2>Published stories</h2>
        </div>
        <button className="primary-button" onClick={onCreate}>
          <Icon name="create" size={17} /> New story
        </button>
      </div>
      <div className="profile-story-grid">
        {[
          "The recipe I almost forgot",
          "Notes from a rainy Tuesday",
          "A room full of old photographs",
        ].map((title, i) => (
          <article className="profile-story glass" key={title}>
            <div className={`story-gradient gradient-${i}`}>
              <span>{["MEMORIES", "DAILY LIFE", "FAMILY"][i]}</span>
            </div>
            <div>
              <h3>{title}</h3>
              <p>
                {i === 0
                  ? "1.8K likes · 96 comments"
                  : `${540 + i * 120} likes · ${24 + i * 8} comments`}
              </p>
              <button>
                <Icon name="more" size={18} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

type SettingsSection =
  | "account"
  | "privacy"
  | "notifications"
  | "appearance"
  | "security"
  | "premium"
  | "help";

const settingsSections: { id: SettingsSection; label: string; description: string }[] = [
  { id: "account", label: "Personal", description: "Profile and personal details" },
  { id: "privacy", label: "Privacy", description: "Visibility and messaging" },
  { id: "notifications", label: "Notifications", description: "Choose what reaches you" },
  { id: "appearance", label: "Appearance", description: "Theme and reading comfort" },
  { id: "security", label: "Security", description: "Password and active sessions" },
  { id: "premium", label: "Tellora Premium", description: "Verification and benefits" },
  { id: "help", label: "Help & Support", description: "Answers and assistance" },
];

function Toggle({
  enabled,
  onChange,
  label,
}: {
  enabled: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      className={`toggle ${enabled ? "enabled" : ""}`}
      onClick={onChange}
      role="switch"
      aria-checked={enabled}
      aria-label={label}
    >
      <span />
    </button>
  );
}

function Settings() {
  const [section, setSection] = useState<SettingsSection>("account");
  const [saved, setSaved] = useState(false);
  const [resetPassword, setResetPassword] = useState(false);
  const [dialog, setDialog] = useState<"add-account" | "logout" | null>(null);
  const [supportSent, setSupportSent] = useState(false);
  const [preferences, setPreferences] = useState({
    privateProfile: false,
    activityStatus: true,
    storyLikes: true,
    comments: true,
    follows: true,
    messages: true,
    weeklyDigest: false,
    reducedMotion: false,
  });
  const setPreference = (key: keyof typeof preferences) =>
    setPreferences((current) => ({ ...current, [key]: !current[key] }));

  return (
    <main className="settings-page">
      <header className="page-header split settings-heading">
        <div>
          <span className="eyebrow">YOUR SPACE, YOUR RULES</span>
          <h1>Settings</h1>
          <p>Manage your Tellora experience and account preferences.</p>
        </div>
        <button
          className="primary-button"
          onClick={() => {
            setSaved(true);
            window.setTimeout(() => setSaved(false), 2200);
          }}
        >
          <Icon name={saved ? "check" : "spark"} size={16} />
          {saved ? "Changes saved" : "Save changes"}
        </button>
      </header>

      <div className="settings-layout">
        <aside className="settings-nav glass">
          {settingsSections.map((item) => (
            <button
              key={item.id}
              className={section === item.id ? "active" : ""}
              onClick={() => setSection(item.id)}
            >
              <span className="settings-nav-icon">
                <Icon
                  name={
                    item.id === "account"
                      ? "profile"
                      : item.id === "notifications"
                        ? "notifications"
                        : item.id === "appearance"
                          ? "spark"
                          : item.id === "premium"
                            ? "check"
                            : item.id === "help"
                              ? "messages"
                              : "settings"
                  }
                  size={18}
                />
              </span>
              <span>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
              <Icon name="arrow" size={15} />
            </button>
          ))}
          <div className="settings-account-actions">
            <button onClick={() => setDialog("add-account")}>
              <span className="account-action-icon">+</span>
              <span>
                <strong>Add account</strong>
                <small>Use another Tellora profile</small>
              </span>
            </button>
            <button className="logout-action" onClick={() => setDialog("logout")}>
              <span className="account-action-icon">
                <Icon name="arrow" size={15} />
              </span>
              <span>
                <strong>Log out</strong>
                <small>@mayawrites</small>
              </span>
            </button>
          </div>
        </aside>

        <section className="settings-content glass">
          {section === "account" && (
            <>
              <SettingsTitle
                title="Personal information"
                description="Update the details people see across Tellora."
              />
              <div className="profile-photo-setting">
                <img src={avatars.maya} alt="Maya Chen" />
                <div>
                  <strong>Profile photo</strong>
                  <span>JPG or PNG. Maximum size 5 MB.</span>
                </div>
                <button className="secondary-button">Change photo</button>
              </div>
              <div className="settings-form">
                <label>
                  <span>Full name</span>
                  <input defaultValue="Maya Chen" />
                </label>
                <label>
                  <span>Username</span>
                  <div className="prefix-input">
                    <i>@</i>
                    <input defaultValue="mayawrites" />
                  </div>
                </label>
                <label className="full-field">
                  <span>Email address</span>
                  <input type="email" defaultValue="maya.chen@example.com" />
                </label>
                <label className="full-field">
                  <span>Bio</span>
                  <textarea defaultValue="Collecting small moments, family recipes, and the sentences I wish I'd said sooner." />
                  <small>92 / 160 characters</small>
                </label>
              </div>
            </>
          )}

          {section === "privacy" && (
            <>
              <SettingsTitle
                title="Privacy and visibility"
                description="Decide how people can find and connect with you."
              />
              <SettingRow
                title="Private profile"
                description="Only approved followers can see your stories."
                control={
                  <Toggle
                    enabled={preferences.privateProfile}
                    onChange={() => setPreference("privateProfile")}
                    label="Private profile"
                  />
                }
              />
              <SettingRow
                title="Show activity status"
                description="Let people you message know when you're active."
                control={
                  <Toggle
                    enabled={preferences.activityStatus}
                    onChange={() => setPreference("activityStatus")}
                    label="Show activity status"
                  />
                }
              />
              <SettingRow
                title="Who can message you"
                description="Control who can start a private conversation."
                control={
                  <select defaultValue="People I follow">
                    <option>Everyone</option>
                    <option>People I follow</option>
                    <option>No one</option>
                  </select>
                }
              />
              <button className="blocked-button">
                <span>
                  <strong>Blocked accounts</strong>
                  <small>Review the 3 accounts you've blocked</small>
                </span>
                <Icon name="arrow" size={17} />
              </button>
            </>
          )}

          {section === "notifications" && (
            <>
              <SettingsTitle
                title="Notification preferences"
                description="Choose the activity you want to hear about."
              />
              {[
                ["storyLikes", "Story likes", "When someone appreciates one of your stories"],
                ["comments", "Comments and replies", "When someone joins your conversation"],
                ["follows", "New followers", "When someone starts following your stories"],
                ["messages", "Direct messages", "When a new private message arrives"],
                [
                  "weeklyDigest",
                  "Weekly story digest",
                  "A thoughtful roundup delivered every Sunday",
                ],
              ].map(([key, title, description]) => (
                <SettingRow
                  key={key}
                  title={title}
                  description={description}
                  control={
                    <Toggle
                      enabled={preferences[key as keyof typeof preferences]}
                      onChange={() => setPreference(key as keyof typeof preferences)}
                      label={title}
                    />
                  }
                />
              ))}
            </>
          )}

          {section === "appearance" && (
            <>
              <SettingsTitle
                title="Appearance"
                description="Make Tellora feel comfortable and familiar."
              />
              <div className="theme-options">
                <button className="theme-card active">
                  <span className="theme-preview dark-preview">
                    <i />
                    <b />
                    <b />
                  </span>
                  <strong>Tellora dark</strong>
                  <small>Our signature focused experience</small>
                  <em>
                    <Icon name="check" size={12} />
                  </em>
                </button>
                <button className="theme-card">
                  <span className="theme-preview light-preview">
                    <i />
                    <b />
                    <b />
                  </span>
                  <strong>Soft light</strong>
                  <small>Bright and gentle for daytime</small>
                </button>
                <button className="theme-card">
                  <span className="theme-preview system-preview">
                    <i />
                    <b />
                    <b />
                  </span>
                  <strong>Use system</strong>
                  <small>Match your device automatically</small>
                </button>
              </div>
              <SettingRow
                title="Reduce motion"
                description="Minimize animation and depth effects across Tellora."
                control={
                  <Toggle
                    enabled={preferences.reducedMotion}
                    onChange={() => setPreference("reducedMotion")}
                    label="Reduce motion"
                  />
                }
              />
              <SettingRow
                title="Reading size"
                description="Adjust the size of story text."
                control={
                  <select defaultValue="Comfortable">
                    <option>Compact</option>
                    <option>Comfortable</option>
                    <option>Large</option>
                  </select>
                }
              />
            </>
          )}

          {section === "security" && (
            <>
              <SettingsTitle
                title="Security"
                description="Protect your stories and conversations."
              />
              <button className="security-action" onClick={() => setResetPassword(!resetPassword)}>
                <span className="security-icon">
                  <Icon name="settings" size={18} />
                </span>
                <span>
                  <strong>Reset password</strong>
                  <small>Last changed 4 months ago</small>
                </span>
                <Icon name="arrow" size={17} />
              </button>
              {resetPassword && (
                <div className="reset-password-panel">
                  <label>
                    <span>Current password</span>
                    <input type="password" placeholder="Enter current password" />
                  </label>
                  <label>
                    <span>New password</span>
                    <input type="password" placeholder="At least 8 characters" />
                  </label>
                  <label>
                    <span>Confirm new password</span>
                    <input type="password" placeholder="Repeat new password" />
                  </label>
                  <div>
                    <button className="back-link" onClick={() => setResetPassword(false)}>
                      Cancel
                    </button>
                    <button className="primary-button" onClick={() => setResetPassword(false)}>
                      Reset password
                    </button>
                  </div>
                </div>
              )}
              <button className="security-action">
                <span className="security-icon">
                  <Icon name="check" size={18} />
                </span>
                <span>
                  <strong>Two-step verification</strong>
                  <small>Add an extra layer of protection</small>
                </span>
                <b>Set up</b>
              </button>
              <button className="security-action">
                <span className="security-icon">
                  <Icon name="profile" size={18} />
                </span>
                <span>
                  <strong>Active sessions</strong>
                  <small>2 devices currently signed in</small>
                </span>
                <Icon name="arrow" size={17} />
              </button>
              <div className="danger-zone">
                <span>
                  <strong>Delete your account</strong>
                  <small>Permanently remove your stories, profile, and messages.</small>
                </span>
                <button>Delete account</button>
              </div>
            </>
          )}

          {section === "premium" && (
            <>
              <SettingsTitle
                title="Tellora Premium"
                description="Stand out as an authentic voice and unlock more ways to tell your story."
              />
              <div className="premium-hero">
                <span className="premium-symbol">
                  <Icon name="check" size={24} />
                </span>
                <div>
                  <span className="eyebrow">PREMIUM VERIFICATION</span>
                  <h3>Get verified. Tell your story with confidence.</h3>
                  <p>
                    A verified badge helps readers know that the stories and conversations come from
                    the real you.
                  </p>
                </div>
              </div>
              <div className="premium-benefits">
                {[
                  ["Verified profile badge", "Build trust across stories, comments, and messages."],
                  ["Story insights", "Understand how readers discover and engage with your work."],
                  [
                    "Longer stories",
                    "Share deeper stories with expanded writing and image limits.",
                  ],
                  ["Priority support", "Get faster, dedicated help whenever you need it."],
                ].map(([title, description]) => (
                  <div key={title}>
                    <span>
                      <Icon name="check" size={13} />
                    </span>
                    <p>
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </p>
                  </div>
                ))}
              </div>
              <div className="premium-plan">
                <span>
                  <small>MONTHLY PLAN</small>
                  <strong>
                    $7.99 <i>/ month</i>
                  </strong>
                </span>
                <button className="primary-button">
                  <Icon name="spark" size={16} /> Get verified
                </button>
              </div>
            </>
          )}

          {section === "help" && (
            <>
              <SettingsTitle
                title="Help & Support"
                description="Find an answer or start a conversation with the Tellora team."
              />
              <label className="support-search">
                <Icon name="search" size={18} />
                <input placeholder="Search help articles" />
              </label>
              <div className="help-grid">
                {[
                  ["Writing & publishing", "Drafts, images, hashtags, and story visibility"],
                  ["Your account", "Profiles, privacy, login, and account access"],
                  ["Messages & safety", "Conversations, reporting, blocking, and trust"],
                  ["Premium & billing", "Verification, plans, payments, and receipts"],
                ].map(([title, description]) => (
                  <button key={title}>
                    <span className="security-icon">
                      <Icon name={title.includes("Messages") ? "messages" : "spark"} size={17} />
                    </span>
                    <span>
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </span>
                    <Icon name="arrow" size={15} />
                  </button>
                ))}
              </div>
              <div className="contact-support">
                <span>
                  <strong>{supportSent ? "Request received" : "Still need help?"}</strong>
                  <small>
                    {supportSent
                      ? "Our support team will reply to your Tellora inbox."
                      : "Tell us what happened and our support team will get back to you."}
                  </small>
                </span>
                <button className="secondary-button" onClick={() => setSupportSent(true)}>
                  <Icon name={supportSent ? "check" : "messages"} size={16} />
                  {supportSent ? "Message sent" : "Contact support"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      {dialog && (
        <div className="settings-dialog-backdrop" onClick={() => setDialog(null)}>
          <div
            className="settings-dialog glass"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="dialog-close" onClick={() => setDialog(null)}>
              <Icon name="close" size={18} />
            </button>
            {dialog === "add-account" ? (
              <>
                <span className="dialog-icon">+</span>
                <h2>Add another account</h2>
                <p>
                  Sign in to another Tellora account. You can switch profiles without logging out.
                </p>
                <label>
                  <span>Email or username</span>
                  <input placeholder="you@example.com" />
                </label>
                <label>
                  <span>Password</span>
                  <input type="password" placeholder="Your password" />
                </label>
                <button className="primary-button dialog-primary" onClick={() => setDialog(null)}>
                  Add account
                </button>
              </>
            ) : (
              <>
                <span className="dialog-icon logout-dialog-icon">
                  <Icon name="arrow" size={22} />
                </span>
                <h2>Log out of Tellora?</h2>
                <p>
                  You'll need to sign in again to access your stories, messages, and saved drafts.
                </p>
                <div className="dialog-actions">
                  <button className="secondary-button" onClick={() => setDialog(null)}>
                    Stay signed in
                  </button>
                  <button className="logout-button" onClick={() => setDialog(null)}>
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function SettingsTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="settings-title">
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function SettingRow({
  title,
  description,
  control,
}: {
  title: string;
  description: string;
  control: React.ReactNode;
}) {
  return (
    <div className="setting-row">
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      {control}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const content = useMemo(() => {
    if (page === "home") return <Home onNavigate={setPage} />;
    if (page === "explore") return <Explore onNavigate={setPage} />;
    if (page === "create") return <CreateStory onDone={() => setPage("home")} />;
    if (page === "notifications") return <Notifications />;
    if (page === "messages") return <Messages />;
    if (page === "settings") return <Settings />;
    return <Profile onCreate={() => setPage("create")} />;
  }, [page]);
  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <Sidebar page={page} onNavigate={setPage} />
      <MobileHeader onNavigate={setPage} />
      <div className={`content-shell page-${page}`}>{content}</div>
      <MobileNav page={page} onNavigate={setPage} />
    </div>
  );
}
