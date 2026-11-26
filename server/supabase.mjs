import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db, mapUser, mapStory, getSiteConfig } from "./db.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SCHEMA_PATH = path.resolve(__dirname, "../supabase/schema.sql");

let cachedClient = null;
let cachedKey = "";

export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ""
  ).trim();
  return {
    url,
    key,
    configured: Boolean(url && key),
    hasServiceRole: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
  };
}

export function getSupabaseClient() {
  const { url, key, configured } = getSupabaseConfig();
  if (!configured) return null;
  const cacheSig = `${url}::${key}`;
  if (cachedClient && cachedKey === cacheSig) return cachedClient;
  cachedClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  cachedKey = cacheSig;
  return cachedClient;
}

export function getSchemaSql() {
  if (!fs.existsSync(SCHEMA_PATH)) return "";
  return fs.readFileSync(SCHEMA_PATH, "utf8");
}

export async function testSupabaseConnection(customUrl, customKey) {
  const url = (customUrl ?? getSupabaseConfig().url).trim();
  const key = (customKey ?? getSupabaseConfig().key).trim();
  if (!url || !key) {
    return { ok: false, schemaReady: false, error: "Supabase URL and API key are required." };
  }
  try {
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await client.from("stories").select("id", { count: "exact", head: true });
    if (error) {
      const msg = error.message || String(error);
      const missingTable =
        msg.includes("Could not find the table") ||
        msg.includes("does not exist") ||
        error.code === "42P01" ||
        error.code === "PGRST205";
      if (missingTable) {
        return {
          ok: true,
          schemaReady: false,
          error: "Connected to Supabase, but Tellora tables are not created yet. Run supabase/schema.sql in your Supabase SQL Editor.",
        };
      }
      return { ok: false, schemaReady: false, error: msg };
    }
    return { ok: true, schemaReady: true };
  } catch (err) {
    return { ok: false, schemaReady: false, error: err?.message || "Connection failed" };
  }
}

export async function syncLocalSqliteToSupabase(customClient) {
  const supabase = customClient || getSupabaseClient();
  if (!supabase) throw new Error("Supabase is not configured");

  const users = db.prepare("SELECT * FROM users").all();
  const stories = db.prepare("SELECT * FROM stories").all();
  const comments = db.prepare("SELECT * FROM comments").all();
  const conversations = db.prepare("SELECT * FROM conversations").all();
  const messages = db.prepare("SELECT * FROM messages").all();
  const notifications = db.prepare("SELECT * FROM notifications").all();
  const follows = db.prepare("SELECT * FROM follows").all();
  const reports = db.prepare("SELECT * FROM reports").all();
  const trendingTags = db.prepare("SELECT * FROM trending_tags").all();
  const siteConfigRow = db.prepare("SELECT * FROM site_config WHERE id = 1").get();
  const adminLogs = db.prepare("SELECT * FROM admin_logs").all();

  const upserts = [
    ["users", users.map((u) => ({
      ...u,
      is_verified: Boolean(u.is_verified),
    })), "id"],
    ["stories", stories.map((s) => ({
      ...s,
      is_verified: Boolean(s.is_verified),
      liked_by_me: Boolean(s.liked_by_me),
      saved_by_me: Boolean(s.saved_by_me),
      is_draft: Boolean(s.is_draft),
      is_featured: Boolean(s.is_featured),
    })), "id"],
    ["comments", comments, "id"],
    ["conversations", conversations.map((c) => ({
      ...c,
      participant_online: Boolean(c.participant_online),
    })), "id"],
    ["messages", messages.map((m) => ({
      ...m,
      is_read: Boolean(m.is_read),
      edited: Boolean(m.edited),
    })), "id"],
    ["notifications", notifications.map((n) => ({
      ...n,
      is_read: Boolean(n.is_read),
    })), "id"],
    ["follows", follows, "follower_id,following_id"],
    ["reports", reports, "id"],
    ["trending_tags", trendingTags, "tag"],
    ["site_config", siteConfigRow ? [{
      ...siteConfigRow,
      maintenance_mode: Boolean(siteConfigRow.maintenance_mode),
      allow_signups: Boolean(siteConfigRow.allow_signups),
      enable_splash_intro: Boolean(siteConfigRow.enable_splash_intro),
      announcement_enabled: Boolean(siteConfigRow.announcement_enabled),
    }] : [], "id"],
    ["admin_logs", adminLogs, "id"],
  ];

  const syncedCounts = {};
  for (const [table, rows, onConflict] of upserts) {
    if (!rows.length) {
      syncedCounts[table] = 0;
      continue;
    }
    const { error } = await supabase.from(table).upsert(rows, { onConflict });
    if (error) {
      throw new Error(`Sync failed on ${table}: ${error.message}`);
    }
    syncedCounts[table] = rows.length;
  }

  return syncedCounts;
}

export async function getSupabaseBootstrap(sessionToken) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const [
    usersRes,
    storiesRes,
    commentsRes,
    convsRes,
    msgsRes,
    notifsRes,
    followsRes,
    reportsRes,
    tagsRes,
    configRes,
    logsRes,
  ] = await Promise.all([
    supabase.from("users").select("*").order("created_at", { ascending: true }),
    supabase.from("stories").select("*").order("created_at", { ascending: false }),
    supabase.from("comments").select("*"),
    supabase.from("conversations").select("*"),
    supabase.from("messages").select("*").order("seq", { ascending: true }),
    supabase.from("notifications").select("*"),
    supabase.from("follows").select("*"),
    supabase.from("reports").select("*").order("id", { ascending: false }),
    supabase.from("trending_tags").select("*").order("sort_order", { ascending: true }),
    supabase.from("site_config").select("*").eq("id", 1).maybeSingle(),
    supabase.from("admin_logs").select("*").order("seq", { ascending: false }).limit(25),
  ]);

  if (storiesRes.error) {
    throw new Error(storiesRes.error.message);
  }

  const allUsers = usersRes.data || [];
  let currentUser = null;
  if (sessionToken) {
    const sess = await supabase
      .from("sessions")
      .select("user_id")
      .eq("token", sessionToken)
      .maybeSingle();
    if (sess.data) {
      currentUser = mapUser(allUsers.find((u) => u.id === sess.data.user_id));
    }
  }
  if (!currentUser && !sessionToken) {
    currentUser = mapUser(allUsers.find((u) => u.id === "user-maya") || allUsers[0]);
  }

  const allStories = (storiesRes.data || []).map(mapStory);
  const stories = allStories.filter((s) => !s.isDraft);
  const drafts = allStories.filter((s) => s.isDraft);

  const comments = {};
  for (const c of commentsRes.data || []) {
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

  const msgRows = msgsRes.data || [];
  const conversations = (convsRes.data || []).map((c) => ({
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

  const notifications = (notifsRes.data || []).map((n) => ({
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
  const followingUserIds = (followsRes.data || [])
    .filter((f) => f.follower_id === followerId)
    .map((f) => f.following_id);

  const managedUsers = allUsers.filter((u) => u.id !== "user-admin").map(mapUser);
  const reports = (reportsRes.data || []).map((r) => ({
    id: r.id,
    storyId: r.story_id,
    storyTitle: r.story_title,
    authorName: r.author_name,
    reportedBy: r.reported_by,
    reason: r.reason,
    status: r.status,
    createdAt: r.created_at,
  }));

  const trendingTags = (tagsRes.data || []).map((t) => ({
    tag: t.tag,
    count: t.count_label,
  }));

  const cfgRow = configRes.data;
  const siteConfig = cfgRow
    ? {
        siteName: cfgRow.site_name,
        tagline: cfgRow.tagline,
        maintenanceMode: Boolean(cfgRow.maintenance_mode),
        maintenanceMessage: cfgRow.maintenance_message,
        allowSignups: Boolean(cfgRow.allow_signups),
        enableSplashIntro: Boolean(cfgRow.enable_splash_intro),
        announcementEnabled: Boolean(cfgRow.announcement_enabled),
        announcementText: cfgRow.announcement_text,
        announcementTone: cfgRow.announcement_tone,
      }
    : getSiteConfig();

  const adminLogs = (logsRes.data || []).map((l) => ({
    id: l.id,
    action: l.action,
    target: l.target,
    actor: l.actor,
    timestamp: l.timestamp,
    tone: l.tone,
  }));

  return {
    currentUser,
    stories,
    drafts,
    comments,
    conversations,
    notifications,
    followingUserIds,
    managedUsers,
    siteConfig,
    reports,
    trendingTags,
    adminLogs,
  };
}

export async function getSupabaseTablesOverview() {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const tableNames = [
    "users",
    "sessions",
    "stories",
    "comments",
    "conversations",
    "messages",
    "notifications",
    "follows",
    "reports",
    "trending_tags",
    "site_config",
    "admin_logs",
  ];
  const tables = await Promise.all(
    tableNames.map(async (name) => {
      const { count } = await supabase.from(name).select("*", { count: "exact", head: true });
      return { name, rowCount: count ?? 0, columns: [] };
    })
  );
  return tables;
}

export async function getSupabaseTableRows(tableName) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from(tableName).select("*").limit(100);
  if (error) throw new Error(error.message);
  const rows = (data || []).map((row) => {
    const clean = { ...row };
    if ("password_hash" in clean) clean.password_hash = "[redacted]";
    if ("token" in clean) clean.token = `${String(clean.token).slice(0, 8)}...`;
    return clean;
  });
  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
  return { table: tableName, columns, rows };
}

