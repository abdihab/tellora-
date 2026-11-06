import { useMemo, useState } from "react";

type Page = "home" | "explore" | "create" | "notifications" | "messages" | "profile";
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
        <button className="nav-item">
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

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const content = useMemo(() => {
    if (page === "home") return <Home onNavigate={setPage} />;
    if (page === "explore") return <Explore onNavigate={setPage} />;
    if (page === "create") return <CreateStory onDone={() => setPage("home")} />;
    if (page === "notifications") return <Notifications />;
    if (page === "messages") return <Messages />;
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
