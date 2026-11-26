import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = process.env.TELLORA_DB_PATH || path.join(__dirname, "tellora.db");

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    cover_quote TEXT NOT NULL DEFAULT '',
    followers_count INTEGER NOT NULL DEFAULT 0,
    following_count INTEGER NOT NULL DEFAULT 0,
    stories_count INTEGER NOT NULL DEFAULT 0,
    likes_count INTEGER NOT NULL DEFAULT 0,
    is_verified INTEGER NOT NULL DEFAULT 0,
    joined_date TEXT NOT NULL DEFAULT 'Today',
    role TEXT NOT NULL DEFAULT 'creator',
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    is_admin INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS stories (
    id TEXT PRIMARY KEY,
    author_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    author_username TEXT NOT NULL,
    author_avatar TEXT NOT NULL,
    is_verified INTEGER NOT NULL DEFAULT 0,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    images_json TEXT NOT NULL DEFAULT '[]',
    tags_json TEXT NOT NULL DEFAULT '[]',
    likes_count INTEGER NOT NULL DEFAULT 0,
    liked_by_me INTEGER NOT NULL DEFAULT 0,
    saved_by_me INTEGER NOT NULL DEFAULT 0,
    comments_count INTEGER NOT NULL DEFAULT 0,
    shares_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    time_ago TEXT NOT NULL,
    is_draft INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    is_featured INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    story_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    user_username TEXT NOT NULL,
    user_avatar TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    likes_count INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    participant_id TEXT NOT NULL,
    participant_name TEXT NOT NULL,
    participant_username TEXT NOT NULL,
    participant_avatar TEXT NOT NULL,
    participant_online INTEGER NOT NULL DEFAULT 1,
    last_message TEXT NOT NULL DEFAULT '',
    last_message_time TEXT NOT NULL DEFAULT 'Just now',
    unread_count INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    text TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 1,
    edited INTEGER NOT NULL DEFAULT 0,
    seq INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    actor_id TEXT,
    actor_name TEXT NOT NULL,
    actor_avatar TEXT NOT NULL,
    text TEXT NOT NULL,
    story_title TEXT,
    time TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    target_page TEXT
  );

  CREATE TABLE IF NOT EXISTS follows (
    follower_id TEXT NOT NULL,
    following_id TEXT NOT NULL,
    PRIMARY KEY (follower_id, following_id)
  );

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    story_id TEXT NOT NULL,
    story_title TEXT NOT NULL,
    author_name TEXT NOT NULL,
    reported_by TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS trending_tags (
    tag TEXT PRIMARY KEY,
    count_label TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS site_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    site_name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    maintenance_mode INTEGER NOT NULL DEFAULT 0,
    maintenance_message TEXT NOT NULL,
    allow_signups INTEGER NOT NULL DEFAULT 1,
    enable_splash_intro INTEGER NOT NULL DEFAULT 1,
    announcement_enabled INTEGER NOT NULL DEFAULT 0,
    announcement_text TEXT NOT NULL,
    announcement_tone TEXT NOT NULL DEFAULT 'spark'
  );

  CREATE TABLE IF NOT EXISTS admin_logs (
    id TEXT PRIMARY KEY,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    actor TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    tone TEXT NOT NULL DEFAULT 'info',
    seq INTEGER NOT NULL
  );
`);

export const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=faces&fit=crop&w=160&h=160";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, expectedHex] = String(stored).split(":");
  if (!salt || !expectedHex) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export function createToken() {
  return crypto.randomBytes(24).toString("hex");
}

function seedIfEmpty(force = false) {
  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM users").get();
  if (!force && countRow.cnt > 0) return;

  if (force) {
    db.exec(`
      DELETE FROM sessions;
      DELETE FROM comments;
      DELETE FROM stories;
      DELETE FROM messages;
      DELETE FROM conversations;
      DELETE FROM notifications;
      DELETE FROM follows;
      DELETE FROM reports;
      DELETE FROM trending_tags;
      DELETE FROM admin_logs;
      DELETE FROM site_config;
      DELETE FROM users;
    `);
  }

  const seededPassword = hashPassword(process.env.SEED_USER_PASSWORD || crypto.randomBytes(16).toString("hex"));
  const adminPass = hashPassword(process.env.ADMIN_PASSCODE || "tellora-admin");

  const insertUser = db.prepare(`
    INSERT INTO users (
      id, name, username, email, password_hash, avatar, bio, cover_quote,
      followers_count, following_count, stories_count, likes_count,
      is_verified, joined_date, role, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedUsers = [
    [
      "user-maya",
      "Maya Chen",
      "mayawrites",
      "maya.chen@example.com",
      seededPassword,
      DEFAULT_AVATAR,
      "Collecting small moments, family recipes, and the sentences I wish I’d said sooner. Based in Vancouver.",
      "“I write to remember who I was becoming.”",
      12420,
      318,
      28,
      42150,
      1,
      "January 2024",
      "admin",
      "active",
    ],
    [
      "user-aisha",
      "Aisha Jordan",
      "aishaj",
      "aisha@example.com",
      seededPassword,
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
      "Writing about the edges of life, midnight departures, and finding home in people.",
      "“The world is quietest right before everything changes.”",
      8930,
      245,
      19,
      31200,
      1,
      "March 2024",
      "moderator",
      "active",
    ],
    [
      "user-theo",
      "Theo Martin",
      "theonotes",
      "theo@example.com",
      seededPassword,
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160",
      "Architect by trade, storyteller by evening. Looking for beauty in ordinary structures.",
      "“Buildings stand for centuries, but moments last forever.”",
      15400,
      412,
      34,
      56100,
      1,
      "February 2024",
      "creator",
      "active",
    ],
    [
      "user-noah",
      "Noah Williams",
      "noahwanders",
      "noah@example.com",
      seededPassword,
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=faces&fit=crop&w=160&h=160",
      "Photographer documenting slow mornings and forgotten train stations.",
      "“Look closely enough and every corner tells a secret.”",
      6810,
      180,
      14,
      19400,
      0,
      "May 2024",
      "creator",
      "active",
    ],
    [
      "user-elena",
      "Elena Rostova",
      "elenastories",
      "elena@example.com",
      seededPassword,
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?crop=faces&fit=crop&w=160&h=160",
      "Botanist collecting folklore and plant memories across alpine trails.",
      "“Roots remember what winters try to erase.”",
      11200,
      304,
      22,
      38900,
      1,
      "April 2024",
      "creator",
      "active",
    ],
    [
      "user-admin",
      "Tellora Admin",
      "admin",
      "admin@tellora.com",
      adminPass,
      DEFAULT_AVATAR,
      "Tellora Platform Operations & Editorial Desk.",
      "“Every person has a story. Every story matters.”",
      0,
      0,
      0,
      0,
      1,
      "January 2024",
      "admin",
      "active",
    ],
  ];

  for (const row of seedUsers) insertUser.run(...row);

  const insertStory = db.prepare(`
    INSERT INTO stories (
      id, author_id, author_name, author_username, author_avatar, is_verified,
      category, title, body, images_json, tags_json, likes_count, liked_by_me,
      saved_by_me, comments_count, shares_count, created_at, time_ago,
      is_draft, status, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedStories = [
    [
      "story-1",
      "user-aisha",
      "Aisha Jordan",
      "aishaj",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
      1,
      "PERSONAL EXPERIENCE",
      "I almost turned back at sunrise",
      "The trail was steeper than I remembered, and every part of me wanted to quit. Cold wind was biting at my knuckles, and the gravel kept slipping underneath my boots. Then the light broke over the ridge, and suddenly the difficult parts made sense. Sometimes the hardest part isn't the steep ascent—it's convincing your doubts that the summit actually exists.",
      JSON.stringify([
        "https://images.unsplash.com/photo-1631285007201-315592ada85c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1400",
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1400",
      ]),
      JSON.stringify(["#KeepGoing", "#Sunrise", "#MountainTrails", "#SmallMoments"]),
      1248,
      0,
      0,
      84,
      26,
      "2026-11-07T18:00:00Z",
      "2h ago",
      0,
      "published",
      1,
    ],
    [
      "story-2",
      "user-theo",
      "Theo Martin",
      "theonotes",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160",
      1,
      "MEMORIES",
      "The afternoon I learned to slow down",
      "My grandfather never rushed his coffee. He would grind the beans by hand in an old bronze grinder from 1952, boiling the water on a tiny brass kettle. I used to tap my foot and look at my watch. Years later, sitting in an empty apartment after a grueling week, I finally understand what he was protecting: the quiet dignity of a ritual that cannot be sped up.",
      JSON.stringify([
        "https://images.unsplash.com/photo-1510280735181-e2708469ac80?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1400",
      ]),
      JSON.stringify(["#FamilyStories", "#Gratitude", "#LessonsLearned", "#SlowLiving"]),
      1320,
      1,
      1,
      58,
      12,
      "2026-11-07T16:00:00Z",
      "4h ago",
      0,
      "published",
      0,
    ],
    [
      "story-3",
      "user-maya",
      "Maya Chen",
      "mayawrites",
      DEFAULT_AVATAR,
      1,
      "MEMORIES",
      "The recipe I almost forgot",
      "Tucked inside an old copy of a poetry book was a stained index card written in blue ballpoint pen. My grandmother's handwriting was faint, almost like pencil. She didn't measure ginger in grams; she measured it in 'two thumb-widths'. Tonight I made it for the first time without her, and for thirty minutes, the kitchen smelled like 1999 again.",
      JSON.stringify([
        "https://images.unsplash.com/photo-1556910103-1c02745aae4d?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1400",
      ]),
      JSON.stringify(["#FamilyKitchen", "#Recipes", "#Nostalgia", "#Memories"]),
      1824,
      1,
      1,
      96,
      45,
      "2026-11-06T12:00:00Z",
      "1d ago",
      0,
      "published",
      0,
    ],
    [
      "story-4",
      "user-noah",
      "Noah Williams",
      "noahwanders",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=faces&fit=crop&w=160&h=160",
      0,
      "DAILY LIFE",
      "A letter to the city that raised me",
      "You weren't always kind. Your winters were grey slush and freezing rain against bedroom windows. But you taught me how to walk fast, how to read between silence, and how to find warmth in small basement cafes when the world outside felt too loud.",
      JSON.stringify([
        "https://images.unsplash.com/photo-1477959858617-67f30bc75b82?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1400",
      ]),
      JSON.stringify(["#CityLife", "#Reflections", "#StartingOver"]),
      692,
      0,
      0,
      31,
      8,
      "2026-11-05T09:00:00Z",
      "2d ago",
      0,
      "published",
      0,
    ],
    [
      "draft-1",
      "user-maya",
      "Maya Chen",
      "mayawrites",
      DEFAULT_AVATAR,
      1,
      "DAILY LIFE",
      "Notes from a rainy Tuesday",
      "Rain always makes the streetlights look like watercolor drops. I spent two hours watching umbrellas collide on 4th Avenue...",
      JSON.stringify([]),
      JSON.stringify(["#RainyDays", "#DailyLife"]),
      0,
      0,
      0,
      0,
      0,
      "2026-11-07T10:00:00Z",
      "Draft",
      1,
      "published",
      0,
    ],
    [
      "draft-2",
      "user-maya",
      "Maya Chen",
      "mayawrites",
      DEFAULT_AVATAR,
      1,
      "MEMORIES",
      "A room full of old photographs",
      "We found three shoeboxes labeled 'Summer 1984'. None of the faces had names on the back, but every smile told you who loved whom...",
      JSON.stringify([]),
      JSON.stringify(["#OldPhotos", "#Family"]),
      0,
      0,
      0,
      0,
      0,
      "2026-11-06T15:00:00Z",
      "Draft",
      1,
      "published",
      0,
    ],
  ];

  for (const row of seedStories) insertStory.run(...row);

  const insertComment = db.prepare(`
    INSERT INTO comments (id, story_id, user_id, user_name, user_username, user_avatar, content, created_at, likes_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertComment.run(
    "c-1",
    "story-1",
    "user-theo",
    "Theo Martin",
    "theonotes",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160",
    "The photograph captures that exact feeling of dawn when your legs are burning.",
    "1h ago",
    14
  );
  insertComment.run(
    "c-2",
    "story-1",
    "user-maya",
    "Maya Chen",
    "mayawrites",
    DEFAULT_AVATAR,
    "So glad you kept climbing Aisha! Beautiful prose.",
    "45m ago",
    8
  );
  insertComment.run(
    "c-3",
    "story-2",
    "user-aisha",
    "Aisha Jordan",
    "aishaj",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
    "I think about this every time I make tea. Rushing ruins the aroma.",
    "2h ago",
    19
  );

  const insertConv = db.prepare(`
    INSERT INTO conversations (id, participant_id, participant_name, participant_username, participant_avatar, participant_online, last_message, last_message_time, unread_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertConv.run(
    "conv-aisha",
    "user-aisha",
    "Aisha Jordan",
    "aishaj",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
    1,
    "That line really stayed with me.",
    "2m ago",
    2
  );
  insertConv.run(
    "conv-theo",
    "user-theo",
    "Theo Martin",
    "theonotes",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160",
    0,
    "I’d love to hear the rest.",
    "1h ago",
    0
  );
  insertConv.run(
    "conv-noah",
    "user-noah",
    "Noah Williams",
    "noahwanders",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=faces&fit=crop&w=160&h=160",
    1,
    "Thank you for sharing this.",
    "Tue",
    0
  );

  const insertMsg = db.prepare(`
    INSERT INTO messages (id, conversation_id, sender_id, text, timestamp, is_read, edited, seq)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const msgs = [
    ["m-1", "conv-aisha", "user-aisha", "Your story about your grandmother’s kitchen reminded me of home.", "10:24 AM", 1, 0, 1],
    ["m-2", "conv-aisha", "current-user", "That means more than you know. I almost didn’t publish it.", "10:27 AM", 1, 0, 2],
    ["m-3", "conv-aisha", "user-aisha", "I’m glad you did. That line really stayed with me.", "10:28 AM", 0, 0, 3],
    ["m-4", "conv-aisha", "user-aisha", "Are you planning on publishing the continuation this weekend?", "10:30 AM", 0, 0, 4],
    ["m-5", "conv-theo", "user-theo", "Hey Maya! Loved your piece on slowing down.", "09:12 AM", 1, 0, 5],
    ["m-6", "conv-theo", "current-user", "Thanks Theo! Your thoughts on the coffee ritual inspired part of it.", "09:18 AM", 1, 0, 6],
    ["m-7", "conv-theo", "user-theo", "I’d love to hear the rest whenever you have time to chat.", "09:20 AM", 1, 0, 7],
    ["m-8", "conv-noah", "user-noah", "The photo you captured for the mountain story is stunning.", "Nov 3, 2:15 PM", 1, 0, 8],
    ["m-9", "conv-noah", "current-user", "Coming from you Noah, that's high praise!", "Nov 3, 2:20 PM", 1, 0, 9],
    ["m-10", "conv-noah", "user-noah", "Thank you for sharing this. Keep creating!", "Nov 3, 2:25 PM", 1, 0, 10],
  ];
  for (const m of msgs) insertMsg.run(...m);

  const insertNotif = db.prepare(`
    INSERT INTO notifications (id, type, actor_id, actor_name, actor_avatar, text, story_title, time, is_read, target_page)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertNotif.run(
    "notif-1",
    "like",
    "user-aisha",
    "Aisha Jordan",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
    "liked your story",
    "The recipe I almost forgot",
    "8 min ago",
    0,
    "profile"
  );
  insertNotif.run(
    "notif-2",
    "comment",
    "user-theo",
    "Theo Martin",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160",
    "left a thoughtful comment on your story",
    "The recipe I almost forgot",
    "42 min ago",
    0,
    "home"
  );
  insertNotif.run(
    "notif-3",
    "follow",
    "user-noah",
    "Noah Williams",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=faces&fit=crop&w=160&h=160",
    "started following your stories",
    null,
    "2h ago",
    1,
    "profile"
  );
  insertNotif.run(
    "notif-4",
    "milestone",
    null,
    "Tellora Community",
    DEFAULT_AVATAR,
    "reached 500 readers",
    "Notes from a rainy Tuesday",
    "Yesterday at 6:20 PM",
    1,
    "profile"
  );

  const insertFollow = db.prepare("INSERT INTO follows (follower_id, following_id) VALUES (?, ?)");
  insertFollow.run("user-maya", "user-aisha");
  insertFollow.run("user-maya", "user-theo");

  const insertReport = db.prepare(`
    INSERT INTO reports (id, story_id, story_title, author_name, reported_by, reason, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertReport.run(
    "rep-1",
    "story-4",
    "A letter to the city that raised me",
    "Noah Williams",
    "@elenastories",
    "Requesting location privacy review for city skyline photo",
    "pending",
    "18 min ago"
  );
  insertReport.run(
    "rep-2",
    "story-2",
    "The afternoon I learned to slow down",
    "Theo Martin",
    "@aishaj",
    "Duplicate tag formatting check",
    "resolved",
    "Yesterday"
  );

  const insertTag = db.prepare("INSERT INTO trending_tags (tag, count_label, sort_order) VALUES (?, ?, ?)");
  [
    ["#StartingOver", "2.8K stories", 1],
    ["#SmallMoments", "1.9K stories", 2],
    ["#LessonsLearned", "1.4K stories", 3],
    ["#UnexpectedJoy", "982 stories", 4],
    ["#FamilyKitchen", "740 stories", 5],
  ].forEach(([tag, cnt, order]) => insertTag.run(tag, cnt, order));

  db.prepare(`
    INSERT INTO site_config (
      id, site_name, tagline, maintenance_mode, maintenance_message,
      allow_signups, enable_splash_intro, announcement_enabled,
      announcement_text, announcement_tone
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "Tellora",
    "Every person has a story. Every story matters.",
    0,
    "Tellora is undergoing scheduled editorial & server maintenance. We'll be back shortly.",
    1,
    1,
    0,
    "Spring Anthology submissions are now open — tag your essays with #SmallMoments.",
    "spark"
  );

  const insertLog = db.prepare(`
    INSERT INTO admin_logs (id, action, target, actor, timestamp, tone, seq)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertLog.run("log-1", "Verified creator profile", "@elenastories", "Admin Console", "12 min ago", "success", 1);
  insertLog.run("log-2", "Featured story on Explore", "I almost turned back at sunrise", "Admin Console", "1h ago", "info", 2);
  insertLog.run("log-3", "Resolved moderation flag", "Duplicate tag formatting check", "Maya Chen (Admin)", "Yesterday", "warning", 3);
}

seedIfEmpty(false);

export function resetDatabase() {
  seedIfEmpty(true);
}

export function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email,
    avatar: row.avatar,
    bio: row.bio,
    coverQuote: row.cover_quote,
    followersCount: row.followers_count,
    followingCount: row.following_count,
    storiesCount: row.stories_count,
    likesCount: row.likes_count,
    isVerified: Boolean(row.is_verified),
    joinedDate: row.joined_date,
    role: row.role,
    status: row.status,
  };
}

export function mapStory(row) {
  return {
    id: row.id,
    authorId: row.author_id,
    authorName: row.author_name,
    authorUsername: row.author_username,
    authorAvatar: row.author_avatar,
    isVerified: Boolean(row.is_verified),
    category: row.category,
    title: row.title,
    body: row.body,
    images: JSON.parse(row.images_json || "[]"),
    tags: JSON.parse(row.tags_json || "[]"),
    likesCount: row.likes_count,
    likedByMe: Boolean(row.liked_by_me),
    savedByMe: Boolean(row.saved_by_me),
    commentsCount: row.comments_count,
    sharesCount: row.shares_count,
    createdAt: row.created_at,
    timeAgo: row.time_ago,
    isDraft: Boolean(row.is_draft),
    status: row.status,
    isFeatured: Boolean(row.is_featured),
  };
}

export function getSiteConfig() {
  const row = db.prepare("SELECT * FROM site_config WHERE id = 1").get();
  return {
    siteName: row.site_name,
    tagline: row.tagline,
    maintenanceMode: Boolean(row.maintenance_mode),
    maintenanceMessage: row.maintenance_message,
    allowSignups: Boolean(row.allow_signups),
    enableSplashIntro: Boolean(row.enable_splash_intro),
    announcementEnabled: Boolean(row.announcement_enabled),
    announcementText: row.announcement_text,
    announcementTone: row.announcement_tone,
  };
}

export function appendLog(action, target, actor = "Admin Console", tone = "info") {
  const maxRow = db.prepare("SELECT COALESCE(MAX(seq), 0) as maxSeq FROM admin_logs").get();
  const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  db.prepare(`
    INSERT INTO admin_logs (id, action, target, actor, timestamp, tone, seq)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, action, target, actor, "Just now", tone, maxRow.maxSeq + 1);
}

export function getBootstrapData(sessionToken) {
  let currentUser = null;
  if (sessionToken) {
    const sess = db
      .prepare("SELECT user_id FROM sessions WHERE token = ?")
      .get(sessionToken);
    if (sess) {
      currentUser = mapUser(
        db.prepare("SELECT * FROM users WHERE id = ?").get(sess.user_id)
      );
    }
  }
  if (!currentUser && !sessionToken) {
    currentUser = mapUser(
      db.prepare("SELECT * FROM users WHERE id = 'user-maya'").get()
    );
  }

  const stories = db
    .prepare("SELECT * FROM stories WHERE is_draft = 0 ORDER BY created_at DESC")
    .all()
    .map(mapStory);

  const drafts = db
    .prepare("SELECT * FROM stories WHERE is_draft = 1 ORDER BY created_at DESC")
    .all()
    .map(mapStory);

  const commentRows = db.prepare("SELECT * FROM comments ORDER BY rowid ASC").all();
  const comments = {};
  for (const c of commentRows) {
    if (!comments[c.story_id]) comments[c.story_id] = [];
    comments[c.story_id].push({
      id: c.id,
      storyId: c.story_id,
      userId: c.user_id,
      userName: c.user_name,
      userUsername: c.user_username,
      userAvatar: c.user_avatar,
      content: c.content,
      createdAt: c.created_at,
      likesCount: c.likes_count,
    });
  }

  const convRows = db.prepare("SELECT * FROM conversations ORDER BY rowid ASC").all();
  const msgRows = db.prepare("SELECT * FROM messages ORDER BY seq ASC").all();
  const conversations = convRows.map((c) => ({
    id: c.id,
    participant: {
      id: c.participant_id,
      name: c.participant_name,
      username: c.participant_username,
      avatar: c.participant_avatar,
      isOnline: Boolean(c.participant_online),
    },
    lastMessage: c.last_message,
    lastMessageTime: c.last_message_time,
    unreadCount: c.unread_count,
    messages: msgRows
      .filter((m) => m.conversation_id === c.id)
      .map((m) => ({
        id: m.id,
        conversationId: m.conversation_id,
        senderId: m.sender_id,
        text: m.text,
        timestamp: m.timestamp,
        isRead: Boolean(m.is_read),
        edited: Boolean(m.edited),
      })),
  }));

  const notifications = db
    .prepare("SELECT * FROM notifications ORDER BY rowid ASC")
    .all()
    .map((n) => ({
      id: n.id,
      type: n.type,
      actorId: n.actor_id || undefined,
      actorName: n.actor_name,
      actorAvatar: n.actor_avatar,
      text: n.text,
      storyTitle: n.story_title || undefined,
      time: n.time,
      isRead: Boolean(n.is_read),
      targetPage: n.target_page || undefined,
    }));

  const followerId = currentUser?.id || "user-maya";
  const followingUserIds = db
    .prepare("SELECT following_id FROM follows WHERE follower_id = ?")
    .all(followerId)
    .map((r) => r.following_id);

  const managedUsers = db
    .prepare("SELECT * FROM users WHERE id != 'user-admin' ORDER BY rowid ASC")
    .all()
    .map(mapUser);

  const reports = db
    .prepare("SELECT * FROM reports ORDER BY rowid DESC")
    .all()
    .map((r) => ({
      id: r.id,
      storyId: r.story_id,
      storyTitle: r.story_title,
      authorName: r.author_name,
      reportedBy: r.reported_by,
      reason: r.reason,
      status: r.status,
      createdAt: r.created_at,
    }));

  const trendingTags = db
    .prepare("SELECT tag, count_label FROM trending_tags ORDER BY sort_order ASC, rowid ASC")
    .all()
    .map((t) => ({ tag: t.tag, count: t.count_label }));

  const adminLogs = db
    .prepare("SELECT id, action, target, actor, timestamp, tone FROM admin_logs ORDER BY seq DESC LIMIT 25")
    .all();

  return {
    currentUser,
    stories,
    drafts,
    comments,
    conversations,
    notifications,
    followingUserIds,
    managedUsers,
    siteConfig: getSiteConfig(),
    reports,
    trendingTags,
    adminLogs,
  };
}
