import "./env.mjs";
import crypto from "node:crypto";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { saveSupabaseEnv } from "./env.mjs";
import {
  getSupabaseConfig,
  getSupabaseClient,
  getSchemaSql,
  testSupabaseConnection,
  syncLocalSqliteToSupabase,
  getSupabaseBootstrap,
  getSupabaseTablesOverview,
  getSupabaseTableRows,
} from "./supabase.mjs";
import {
  db,
  DB_PATH,
  DEFAULT_AVATAR,
  hashPassword,
  verifyPassword,
  createToken,
  resetDatabase,
  mapUser,
  mapStory,
  getSiteConfig,
  appendLog,
  getBootstrapData,
} from "./db.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, "../dist");
const SERVE_DIST = process.argv.includes("--serve-dist") || process.env.SERVE_DIST === "1";
const PORT = parseInt(process.env.API_PORT || (SERVE_DIST ? process.env.PORT || "8443" : "8787"), 10);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Tellora-Session",
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const limit = 10 * 1024 * 1024;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function getSessionToken(req) {
  const headerToken = req.headers["x-tellora-session"];
  if (typeof headerToken === "string" && headerToken.trim()) return headerToken.trim();
  const auth = req.headers.authorization;
  if (typeof auth === "string" && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  return "";
}

function getActiveUser(req) {
  const token = getSessionToken(req);
  if (token) {
    const sess = db.prepare("SELECT user_id FROM sessions WHERE token = ?").get(token);
    if (sess) {
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(sess.user_id);
      if (user) return mapUser(user);
    }
  }
  const fallback = db.prepare("SELECT * FROM users WHERE id = 'user-maya'").get();
  return mapUser(fallback);
}

function serveStatic(req, res, pathname) {
  if (!fs.existsSync(DIST_DIR)) {
    return sendJson(res, 404, { error: "dist/ not built yet. Run npm run build first." });
  }
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(DIST_DIR, safePath === "/" ? "index.html" : safePath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, "index.html");
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

async function handleApi(req, res, pathname, url) {
  const method = req.method || "GET";
  const sbConfig = getSupabaseConfig();

  const mirrorToSupabase = () => {
    if (!getSupabaseConfig().configured) return;
    void syncLocalSqliteToSupabase().catch(() => {});
  };

  // Health
  if (method === "GET" && pathname === "/api/health") {
    const storiesCount = db.prepare("SELECT COUNT(*) as cnt FROM stories WHERE is_draft = 0").get().cnt;
    const usersCount = db.prepare("SELECT COUNT(*) as cnt FROM users").get().cnt;
    const reportsCount = db.prepare("SELECT COUNT(*) as cnt FROM reports WHERE status = 'pending'").get().cnt;
    let engine = "node:sqlite";
    let supabaseStatus = { configured: sbConfig.configured, schemaReady: false };
    if (sbConfig.configured) {
      const check = await testSupabaseConnection();
      supabaseStatus = { configured: true, schemaReady: check.schemaReady, ok: check.ok, error: check.error };
      if (check.ok && check.schemaReady) {
        engine = "supabase";
      }
    }
    return sendJson(res, 200, {
      ok: true,
      engine,
      supabase: supabaseStatus,
      dbPath: path.basename(DB_PATH),
      storiesCount,
      usersCount,
      pendingReports: reportsCount,
      timestamp: new Date().toISOString(),
    });
  }

  // Bootstrap
  if (method === "GET" && pathname === "/api/bootstrap") {
    const token = getSessionToken(req);
    if (sbConfig.configured) {
      try {
        const sbData = await getSupabaseBootstrap(token);
        if (sbData && sbData.stories.length > 0) {
          return sendJson(res, 200, { ...sbData, databaseEngine: "supabase" });
        }
      } catch {
        // Fallback to SQLite if Supabase schema isn't ready yet
      }
    }
    return sendJson(res, 200, { ...getBootstrapData(token), databaseEngine: "node:sqlite" });
  }

  // Auth: Login
  if (method === "POST" && pathname === "/api/auth/login") {
    const body = await readJsonBody(req);
    const identifier = String(body.usernameOrEmail || "").trim().replace(/^@/, "").toLowerCase();
    const password = String(body.password || "");
    if (!identifier || !password) {
      return sendJson(res, 400, { error: "Username/email and password are required" });
    }

    const userRow = db
      .prepare("SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?")
      .get(identifier, identifier);

    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return sendJson(res, 401, { error: "Invalid email/username or password" });
    }

    if (userRow.status === "suspended") {
      return sendJson(res, 403, { error: "This account has been suspended by Tellora moderation." });
    }

    const token = createToken();
    db.prepare("INSERT INTO sessions (token, user_id, is_admin, created_at) VALUES (?, ?, ?, ?)").run(
      token,
      userRow.id,
      userRow.role === "admin" ? 1 : 0,
      new Date().toISOString()
    );

    return sendJson(res, 200, { token, user: mapUser(userRow) });
  }

  // Auth: Signup
  if (method === "POST" && pathname === "/api/auth/signup") {
    const config = getSiteConfig();
    if (!config.allowSignups) {
      return sendJson(res, 403, { error: "New registrations are currently paused by administrators." });
    }
    const body = await readJsonBody(req);
    const name = String(body.name || "").trim();
    const username = String(body.username || "").trim().replace(/^@/, "");
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!name || !username || !email || !password) {
      return sendJson(res, 400, { error: "Name, username, email, and password are required." });
    }

    const existing = db
      .prepare("SELECT id FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?")
      .get(username.toLowerCase(), email);
    if (existing) {
      return sendJson(res, 409, { error: "Username or email is already registered." });
    }

    const id = `user-${Date.now()}`;
    const avatar = String(body.avatar || DEFAULT_AVATAR);
    const bio = String(body.bio || "Storyteller on Tellora.");
    db.prepare(`
      INSERT INTO users (
        id, name, username, email, password_hash, avatar, bio, cover_quote,
        followers_count, following_count, stories_count, likes_count,
        is_verified, joined_date, role, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 2, 0, 0, 0, 'Today', 'creator', 'active')
    `).run(
      id,
      name,
      username,
      email,
      hashPassword(password),
      avatar,
      bio,
      "“Every person has a story. Every story matters.”"
    );

    db.prepare("INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)").run(id, "user-aisha");
    db.prepare("INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)").run(id, "user-theo");

    const token = createToken();
    db.prepare("INSERT INTO sessions (token, user_id, is_admin, created_at) VALUES (?, ?, 0, ?)").run(
      token,
      id,
      new Date().toISOString()
    );

    const createdUser = mapUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id));
    appendLog("New user registered", `@${username}`, "Tellora Auth", "info");
    return sendJson(res, 201, { token, user: createdUser });
  }

  // Auth: Logout
  if (method === "POST" && pathname === "/api/auth/logout") {
    const token = getSessionToken(req);
    if (token) {
      db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    }
    return sendJson(res, 200, { ok: true });
  }

  // Auth: Admin Console Login
  if (method === "POST" && pathname === "/api/auth/admin-login") {
    const body = await readJsonBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const passcode = String(body.passcode || "");

    const adminUser = db
      .prepare("SELECT * FROM users WHERE LOWER(email) = ? AND role IN ('admin', 'moderator')")
      .get(email);

    const validPasscode =
      passcode === "tellora-admin" ||
      (adminUser && verifyPassword(passcode, adminUser.password_hash));

    if (!validPasscode || (!adminUser && email !== "admin@tellora.com")) {
      return sendJson(res, 401, { error: "Invalid administrator email or passcode." });
    }

    const userId = adminUser?.id || "user-admin";
    const token = createToken();
    db.prepare("INSERT INTO sessions (token, user_id, is_admin, created_at) VALUES (?, ?, 1, ?)").run(
      token,
      userId,
      new Date().toISOString()
    );
    appendLog("Admin console unlocked", email || "admin@tellora.com", "Security Gate", "info");
    return sendJson(res, 200, { ok: true, token });
  }

  // Profile update
  if (method === "PATCH" && pathname === "/api/users/me") {
    const body = await readJsonBody(req);
    const user = getActiveUser(req);
    if (!user) return sendJson(res, 401, { error: "Not authenticated" });

    const nextName = body.name ?? user.name;
    const nextUsername = String(body.username ?? user.username).replace(/^@/, "");
    const nextEmail = body.email ?? user.email;
    const nextBio = body.bio ?? user.bio;
    const nextQuote = body.coverQuote ?? user.coverQuote ?? "";
    const nextAvatar = body.avatar ?? user.avatar;

    db.prepare(`
      UPDATE users SET name = ?, username = ?, email = ?, bio = ?, cover_quote = ?, avatar = ?
      WHERE id = ?
    `).run(nextName, nextUsername, nextEmail, nextBio, nextQuote, nextAvatar, user.id);

    db.prepare(`
      UPDATE stories SET author_name = ?, author_username = ?, author_avatar = ?
      WHERE author_id = ?
    `).run(nextName, nextUsername, nextAvatar, user.id);

    const updated = mapUser(db.prepare("SELECT * FROM users WHERE id = ?").get(user.id));
    return sendJson(res, 200, { user: updated });
  }

  // Follow toggle
  if (method === "POST" && pathname === "/api/follows/toggle") {
    const body = await readJsonBody(req);
    const targetUserId = String(body.userId || "");
    const user = getActiveUser(req);
    const followerId = user?.id || "user-maya";
    if (!targetUserId) return sendJson(res, 400, { error: "userId required" });

    const existing = db
      .prepare("SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?")
      .get(followerId, targetUserId);
    let following = false;
    if (existing) {
      db.prepare("DELETE FROM follows WHERE follower_id = ? AND following_id = ?").run(followerId, targetUserId);
      following = false;
    } else {
      db.prepare("INSERT INTO follows (follower_id, following_id) VALUES (?, ?)").run(followerId, targetUserId);
      following = true;
    }
    const ids = db
      .prepare("SELECT following_id FROM follows WHERE follower_id = ?")
      .all(followerId)
      .map((r) => r.following_id);
    return sendJson(res, 200, { following, followingUserIds: ids });
  }

  // Create story
  if (method === "POST" && pathname === "/api/stories") {
    const body = await readJsonBody(req);
    const user = getActiveUser(req);
    const id = `story-${Date.now()}`;
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => (String(t).startsWith("#") ? String(t) : `#${t}`))
      : [];
    const images = Array.isArray(body.images) ? body.images : [];
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO stories (
        id, author_id, author_name, author_username, author_avatar, is_verified,
        category, title, body, images_json, tags_json, likes_count, liked_by_me,
        saved_by_me, comments_count, shares_count, created_at, time_ago,
        is_draft, status, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 0, 0, 0, ?, 'Just now', 0, 'published', 0)
    `).run(
      id,
      user?.id || "user-maya",
      user?.name || "Maya Chen",
      user?.username || "mayawrites",
      user?.avatar || DEFAULT_AVATAR,
      user?.isVerified ? 1 : 0,
      String(body.category || "PERSONAL EXPERIENCE").toUpperCase(),
      String(body.title || "Untitled Story"),
      String(body.body || ""),
      JSON.stringify(images),
      JSON.stringify(tags),
      createdAt
    );

    if (user) {
      db.prepare("UPDATE users SET stories_count = stories_count + 1 WHERE id = ?").run(user.id);
    }
    const created = mapStory(db.prepare("SELECT * FROM stories WHERE id = ?").get(id));
    return sendJson(res, 201, { story: created });
  }

  // Story actions by id
  const storyMatch = pathname.match(/^\/api\/stories\/([^/]+)(?:\/(like|save|comments))?$/);
  if (storyMatch) {
    const storyId = decodeURIComponent(storyMatch[1]);
    const subAction = storyMatch[2];
    const storyRow = db.prepare("SELECT * FROM stories WHERE id = ?").get(storyId);
    if (!storyRow) return sendJson(res, 404, { error: "Story not found" });

    if (method === "PATCH" && !subAction) {
      const body = await readJsonBody(req);
      const nextTitle = body.title ?? storyRow.title;
      const nextBody = body.body ?? storyRow.body;
      const nextCategory = body.category ? String(body.category).toUpperCase() : storyRow.category;
      const nextTags = body.tags ? JSON.stringify(body.tags) : storyRow.tags_json;
      const nextImages = body.images ? JSON.stringify(body.images) : storyRow.images_json;
      db.prepare(`
        UPDATE stories SET title = ?, body = ?, category = ?, tags_json = ?, images_json = ?
        WHERE id = ?
      `).run(nextTitle, nextBody, nextCategory, nextTags, nextImages, storyId);
      return sendJson(res, 200, { story: mapStory(db.prepare("SELECT * FROM stories WHERE id = ?").get(storyId)) });
    }

    if (method === "DELETE" && !subAction) {
      db.prepare("DELETE FROM comments WHERE story_id = ?").run(storyId);
      db.prepare("DELETE FROM stories WHERE id = ?").run(storyId);
      db.prepare("UPDATE users SET stories_count = MAX(0, stories_count - 1) WHERE id = ?").run(storyRow.author_id);
      appendLog("Deleted story", storyRow.title, "Tellora", "danger");
      const sb = getSupabaseClient();
      if (sb) void sb.from("stories").delete().eq("id", storyId).then(() => mirrorToSupabase());
      return sendJson(res, 200, { ok: true });
    }

    if (method === "POST" && subAction === "like") {
      const nextLiked = storyRow.liked_by_me ? 0 : 1;
      const nextLikes = nextLiked ? storyRow.likes_count + 1 : Math.max(0, storyRow.likes_count - 1);
      db.prepare("UPDATE stories SET liked_by_me = ?, likes_count = ? WHERE id = ?").run(
        nextLiked,
        nextLikes,
        storyId
      );
      return sendJson(res, 200, { story: mapStory(db.prepare("SELECT * FROM stories WHERE id = ?").get(storyId)) });
    }

    if (method === "POST" && subAction === "save") {
      const nextSaved = storyRow.saved_by_me ? 0 : 1;
      db.prepare("UPDATE stories SET saved_by_me = ? WHERE id = ?").run(nextSaved, storyId);
      return sendJson(res, 200, { story: mapStory(db.prepare("SELECT * FROM stories WHERE id = ?").get(storyId)) });
    }

    if (method === "POST" && subAction === "comments") {
      const body = await readJsonBody(req);
      const content = String(body.content || "").trim();
      if (!content) return sendJson(res, 400, { error: "Comment content required" });
      const user = getActiveUser(req);
      const comment = {
        id: `comment-${Date.now()}`,
        storyId,
        userId: user?.id || "user-maya",
        userName: user?.name || "Maya Chen",
        userUsername: user?.username || "mayawrites",
        userAvatar: user?.avatar || DEFAULT_AVATAR,
        content,
        createdAt: "Just now",
        likesCount: 0,
      };
      db.prepare(`
        INSERT INTO comments (id, story_id, user_id, user_name, user_username, user_avatar, content, created_at, likes_count)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
      `).run(
        comment.id,
        comment.storyId,
        comment.userId,
        comment.userName,
        comment.userUsername,
        comment.userAvatar,
        comment.content,
        comment.createdAt
      );
      db.prepare("UPDATE stories SET comments_count = comments_count + 1 WHERE id = ?").run(storyId);
      return sendJson(res, 201, { comment });
    }
  }

  // Drafts
  if (method === "POST" && pathname === "/api/drafts") {
    const body = await readJsonBody(req);
    const user = getActiveUser(req);
    const draftId = body.id || `draft-${Date.now()}`;
    const existing = db.prepare("SELECT id FROM stories WHERE id = ?").get(draftId);
    const tagsJson = JSON.stringify(Array.isArray(body.tags) ? body.tags : []);
    const imagesJson = JSON.stringify(Array.isArray(body.images) ? body.images : []);
    if (existing) {
      db.prepare(`
        UPDATE stories SET title = ?, body = ?, category = ?, tags_json = ?, images_json = ?
        WHERE id = ?
      `).run(
        body.title || "Untitled Draft",
        body.body || "",
        String(body.category || "DAILY LIFE").toUpperCase(),
        tagsJson,
        imagesJson,
        draftId
      );
    } else {
      db.prepare(`
        INSERT INTO stories (
          id, author_id, author_name, author_username, author_avatar, is_verified,
          category, title, body, images_json, tags_json, likes_count, liked_by_me,
          saved_by_me, comments_count, shares_count, created_at, time_ago,
          is_draft, status, is_featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, 0, ?, 'Draft', 1, 'published', 0)
      `).run(
        draftId,
        user?.id || "user-maya",
        user?.name || "Maya Chen",
        user?.username || "mayawrites",
        user?.avatar || DEFAULT_AVATAR,
        user?.isVerified ? 1 : 0,
        String(body.category || "DAILY LIFE").toUpperCase(),
        body.title || "Untitled Draft",
        body.body || "",
        imagesJson,
        tagsJson,
        new Date().toISOString()
      );
    }
    return sendJson(res, 200, { draft: mapStory(db.prepare("SELECT * FROM stories WHERE id = ?").get(draftId)) });
  }

  const draftMatch = pathname.match(/^\/api\/drafts\/([^/]+)(?:\/(publish))?$/);
  if (draftMatch) {
    const draftId = decodeURIComponent(draftMatch[1]);
    const action = draftMatch[2];
    if (method === "DELETE" && !action) {
      db.prepare("DELETE FROM stories WHERE id = ? AND is_draft = 1").run(draftId);
      const sb = getSupabaseClient();
      if (sb) void sb.from("stories").delete().eq("id", draftId);
      return sendJson(res, 200, { ok: true });
    }
    if (method === "POST" && action === "publish") {
      db.prepare(`
        UPDATE stories SET is_draft = 0, time_ago = 'Just now', created_at = ?, likes_count = 1, liked_by_me = 1
        WHERE id = ?
      `).run(new Date().toISOString(), draftId);
      const published = db.prepare("SELECT * FROM stories WHERE id = ?").get(draftId);
      if (published) {
        db.prepare("UPDATE users SET stories_count = stories_count + 1 WHERE id = ?").run(published.author_id);
      }
      return sendJson(res, 200, { story: published ? mapStory(published) : null });
    }
  }

  // Messages & Conversations
  if (method === "POST" && pathname === "/api/conversations/start") {
    const body = await readJsonBody(req);
    const target = body.user;
    if (!target?.id) return sendJson(res, 400, { error: "user required" });
    const existing = db.prepare("SELECT * FROM conversations WHERE participant_id = ?").get(target.id);
    if (existing) return sendJson(res, 200, { conversationId: existing.id });

    const convId = `conv-${target.username || Date.now()}`;
    db.prepare(`
      INSERT INTO conversations (id, participant_id, participant_name, participant_username, participant_avatar, participant_online, last_message, last_message_time, unread_count)
      VALUES (?, ?, ?, ?, ?, 1, 'Conversation started', 'Just now', 0)
    `).run(convId, target.id, target.name || "Storyteller", target.username || "writer", target.avatar || DEFAULT_AVATAR);

    const maxSeq = db.prepare("SELECT COALESCE(MAX(seq), 0) as m FROM messages").get().m;
    db.prepare(`
      INSERT INTO messages (id, conversation_id, sender_id, text, timestamp, is_read, edited, seq)
      VALUES (?, ?, ?, ?, 'Just now', 1, 0, ?)
    `).run(`init-${Date.now()}`, convId, target.id, `Hi! I'm glad we connected on Tellora.`, maxSeq + 1);
    return sendJson(res, 201, { conversationId: convId });
  }

  const convMatch = pathname.match(/^\/api\/conversations\/([^/]+)\/(messages|unread)$/);
  if (convMatch && method === "POST") {
    const convId = decodeURIComponent(convMatch[1]);
    const action = convMatch[2];
    if (action === "unread") {
      db.prepare("UPDATE conversations SET unread_count = MAX(1, unread_count + 1) WHERE id = ?").run(convId);
      return sendJson(res, 200, { ok: true });
    }
    const body = await readJsonBody(req);
    const text = String(body.text || "").trim();
    const senderId = String(body.senderId || "current-user");
    const msgId = String(body.id || `msg-${Date.now()}`);
    if (!text) return sendJson(res, 400, { error: "Message text required" });
    const maxSeq = db.prepare("SELECT COALESCE(MAX(seq), 0) as m FROM messages").get().m;
    db.prepare(`
      INSERT INTO messages (id, conversation_id, sender_id, text, timestamp, is_read, edited, seq)
      VALUES (?, ?, ?, ?, 'Just now', 1, 0, ?)
    `).run(msgId, convId, senderId, text, maxSeq + 1);
    db.prepare("UPDATE conversations SET last_message = ?, last_message_time = 'Just now' WHERE id = ?").run(
      text,
      convId
    );
    return sendJson(res, 201, { ok: true, id: msgId });
  }

  const msgMatch = pathname.match(/^\/api\/messages\/([^/]+)$/);
  if (msgMatch) {
    const msgId = decodeURIComponent(msgMatch[1]);
    if (method === "PATCH") {
      const body = await readJsonBody(req);
      db.prepare("UPDATE messages SET text = ?, edited = 1 WHERE id = ?").run(String(body.text || ""), msgId);
      return sendJson(res, 200, { ok: true });
    }
    if (method === "DELETE") {
      db.prepare("DELETE FROM messages WHERE id = ?").run(msgId);
      return sendJson(res, 200, { ok: true });
    }
  }

  // Notifications
  if (method === "POST" && pathname === "/api/notifications/read-all") {
    db.prepare("UPDATE notifications SET is_read = 1").run();
    return sendJson(res, 200, { ok: true });
  }
  const notifMatch = pathname.match(/^\/api\/notifications\/([^/]+)\/read$/);
  if (notifMatch && method === "POST") {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ?").run(decodeURIComponent(notifMatch[1]));
    return sendJson(res, 200, { ok: true });
  }

  // Reports (Public submit + Admin resolve)
  if (method === "POST" && pathname === "/api/reports") {
    const body = await readJsonBody(req);
    const id = `rep-${Date.now()}`;
    db.prepare(`
      INSERT INTO reports (id, story_id, story_title, author_name, reported_by, reason, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', 'Just now')
    `).run(
      id,
      String(body.storyId || ""),
      String(body.storyTitle || "Story"),
      String(body.authorName || "Author"),
      String(body.reportedBy || "@visitor"),
      String(body.reason || "Community guidelines review requested")
    );
    appendLog("New story report submitted", String(body.storyTitle || "Story"), "Moderation", "warning");
    return sendJson(res, 201, {
      report: {
        id,
        storyId: String(body.storyId || ""),
        storyTitle: String(body.storyTitle || "Story"),
        authorName: String(body.authorName || "Author"),
        reportedBy: String(body.reportedBy || "@visitor"),
        reason: String(body.reason || "Community guidelines review requested"),
        status: "pending",
        createdAt: "Just now",
      },
    });
  }

  // ADMIN ENDPOINTS
  const adminStoryMatch = pathname.match(/^\/api\/admin\/stories\/([^/]+)\/(feature|visibility)$/);
  if (adminStoryMatch && method === "POST") {
    const storyId = decodeURIComponent(adminStoryMatch[1]);
    const action = adminStoryMatch[2];
    const story = db.prepare("SELECT * FROM stories WHERE id = ?").get(storyId);
    if (!story) return sendJson(res, 404, { error: "Story not found" });

    if (action === "feature") {
      const next = story.is_featured ? 0 : 1;
      db.prepare("UPDATE stories SET is_featured = ? WHERE id = ?").run(next, storyId);
      appendLog(next ? "Featured story" : "Unfeatured story", story.title, "Admin Console", next ? "success" : "info");
    } else {
      const nextStatus = story.status === "hidden" ? "published" : "hidden";
      db.prepare("UPDATE stories SET status = ? WHERE id = ?").run(nextStatus, storyId);
      appendLog(
        nextStatus === "hidden" ? "Hid story from feed" : "Restored story to feed",
        story.title,
        "Admin Console",
        nextStatus === "hidden" ? "warning" : "success"
      );
    }
    return sendJson(res, 200, { story: mapStory(db.prepare("SELECT * FROM stories WHERE id = ?").get(storyId)) });
  }

  if (method === "POST" && pathname === "/api/admin/users") {
    const body = await readJsonBody(req);
    const name = String(body.name || "").trim();
    const username = String(body.username || "").trim().replace(/^@/, "");
    const email = String(body.email || "").trim().toLowerCase();
    const role = ["admin", "moderator", "creator"].includes(body.role) ? body.role : "creator";
    if (!name || !username || !email) return sendJson(res, 400, { error: "name, username, email required" });

    const existing = db
      .prepare("SELECT id FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?")
      .get(username.toLowerCase(), email);
    if (existing) return sendJson(res, 409, { error: "User already exists" });

    const id = `user-${Date.now()}`;
    db.prepare(`
      INSERT INTO users (
        id, name, username, email, password_hash, avatar, bio, cover_quote,
        followers_count, following_count, stories_count, likes_count,
        is_verified, joined_date, role, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, ?, 'Today', ?, 'active')
    `).run(
      id,
      name,
      username,
      email,
      hashPassword(String(body.password || crypto.randomBytes(12).toString("hex"))),
      DEFAULT_AVATAR,
      String(body.bio || "Storyteller on Tellora."),
      "“Every person has a story. Every story matters.”",
      role !== "creator" ? 1 : 0,
      role
    );
    appendLog("Created new user", `@${username} (${role})`, "Admin Console", "success");
    return sendJson(res, 201, { user: mapUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
  }

  const adminUserMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/(verify|suspend|role)$/);
  if (adminUserMatch) {
    const userId = decodeURIComponent(adminUserMatch[1]);
    const action = adminUserMatch[2];
    const target = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    if (!target) return sendJson(res, 404, { error: "User not found" });

    if (action === "verify" && method === "POST") {
      const next = target.is_verified ? 0 : 1;
      db.prepare("UPDATE users SET is_verified = ? WHERE id = ?").run(next, userId);
      db.prepare("UPDATE stories SET is_verified = ? WHERE author_id = ?").run(next, userId);
      appendLog(next ? "Verified creator" : "Removed verification", `@${target.username}`, "Admin Console", "success");
    } else if (action === "suspend" && method === "POST") {
      const nextStatus = target.status === "suspended" ? "active" : "suspended";
      db.prepare("UPDATE users SET status = ? WHERE id = ?").run(nextStatus, userId);
      appendLog(
        nextStatus === "suspended" ? "Suspended user" : "Restored user",
        `@${target.username}`,
        "Admin Console",
        nextStatus === "suspended" ? "danger" : "success"
      );
    } else if (action === "role" && method === "PATCH") {
      const body = await readJsonBody(req);
      const role = ["admin", "moderator", "creator"].includes(body.role) ? body.role : target.role;
      db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, userId);
      appendLog(`Changed role to ${role}`, `@${target.username}`, "Admin Console", "info");
    }
    return sendJson(res, 200, { user: mapUser(db.prepare("SELECT * FROM users WHERE id = ?").get(userId)) });
  }

  const adminReportMatch = pathname.match(/^\/api\/admin\/reports\/([^/]+)$/);
  if (adminReportMatch && method === "PATCH") {
    const reportId = decodeURIComponent(adminReportMatch[1]);
    const body = await readJsonBody(req);
    const report = db.prepare("SELECT * FROM reports WHERE id = ?").get(reportId);
    if (!report) return sendJson(res, 404, { error: "Report not found" });
    const resolution = body.resolution === "dismissed" ? "dismissed" : "resolved";
    db.prepare("UPDATE reports SET status = ? WHERE id = ?").run(resolution, reportId);

    if (body.action === "hide") {
      db.prepare("UPDATE stories SET status = 'hidden' WHERE id = ?").run(report.story_id);
      appendLog("Hid reported story", report.story_title, "Admin Console", "warning");
    } else if (body.action === "delete") {
      db.prepare("DELETE FROM comments WHERE story_id = ?").run(report.story_id);
      db.prepare("DELETE FROM stories WHERE id = ?").run(report.story_id);
      appendLog("Deleted reported story", report.story_title, "Admin Console", "danger");
      const sb = getSupabaseClient();
      if (sb) void sb.from("stories").delete().eq("id", report.story_id).then(() => mirrorToSupabase());
    } else {
      appendLog(
        resolution === "resolved" ? "Resolved report" : "Dismissed report",
        report.story_title,
        "Admin Console",
        "info"
      );
    }
    return sendJson(res, 200, { ok: true });
  }

  if (method === "PATCH" && pathname === "/api/admin/site-config") {
    const body = await readJsonBody(req);
    const current = getSiteConfig();
    const next = { ...current, ...body };
    db.prepare(`
      UPDATE site_config SET
        site_name = ?, tagline = ?, maintenance_mode = ?, maintenance_message = ?,
        allow_signups = ?, enable_splash_intro = ?, announcement_enabled = ?,
        announcement_text = ?, announcement_tone = ?
      WHERE id = 1
    `).run(
      next.siteName,
      next.tagline,
      next.maintenanceMode ? 1 : 0,
      next.maintenanceMessage,
      next.allowSignups ? 1 : 0,
      next.enableSplashIntro ? 1 : 0,
      next.announcementEnabled ? 1 : 0,
      next.announcementText,
      next.announcementTone
    );
    appendLog("Updated site settings", Object.keys(body).join(", ") || "Configuration", "Admin Console", "info");
    return sendJson(res, 200, { siteConfig: getSiteConfig() });
  }

  if (method === "POST" && pathname === "/api/admin/trending-tags") {
    const body = await readJsonBody(req);
    const raw = String(body.tag || "").trim();
    if (!raw) return sendJson(res, 400, { error: "tag required" });
    const tag = raw.startsWith("#") ? raw : `#${raw}`;
    const count = String(body.count || "Trending now").trim();
    db.prepare("INSERT OR REPLACE INTO trending_tags (tag, count_label, sort_order) VALUES (?, ?, 0)").run(
      tag,
      count
    );
    appendLog("Added trending hashtag", tag, "Admin Console", "success");
    return sendJson(res, 201, { tag, count });
  }

  const tagMatch = pathname.match(/^\/api\/admin\/trending-tags\/(.+)$/);
  if (tagMatch && method === "DELETE") {
    const tag = decodeURIComponent(tagMatch[1]);
    db.prepare("DELETE FROM trending_tags WHERE tag = ?").run(tag);
    appendLog("Removed trending hashtag", tag, "Admin Console", "info");
    const sb = getSupabaseClient();
    if (sb) void sb.from("trending_tags").delete().eq("tag", tag).then(() => mirrorToSupabase());
    return sendJson(res, 200, { ok: true });
  }

  if (method === "POST" && pathname === "/api/admin/reset") {
    resetDatabase();
    mirrorToSupabase();
    return sendJson(res, 200, getBootstrapData(""));
  }

  // Supabase Setup & Sync Endpoints
  if (method === "GET" && pathname === "/api/admin/database/supabase") {
    const cfg = getSupabaseConfig();
    const check = cfg.configured
      ? await testSupabaseConnection()
      : { ok: false, schemaReady: false, error: "Not configured yet" };
    return sendJson(res, 200, {
      configured: cfg.configured,
      url: cfg.url,
      hasServiceRole: cfg.hasServiceRole,
      connection: check,
      schemaSql: getSchemaSql(),
    });
  }

  if (method === "POST" && pathname === "/api/admin/database/supabase/connect") {
    const body = await readJsonBody(req);
    const url = String(body.url || "").trim();
    const serviceRoleKey = String(body.serviceRoleKey || "").trim();
    const anonKey = String(body.anonKey || "").trim();
    const keyToTest = serviceRoleKey || anonKey;
    if (!url || !keyToTest) {
      return sendJson(res, 400, { error: "Supabase URL and API key are required." });
    }

    const check = await testSupabaseConnection(url, keyToTest);
    if (!check.ok) {
      return sendJson(res, 400, { error: check.error || "Could not connect to Supabase." });
    }

    saveSupabaseEnv({
      url,
      serviceRoleKey: serviceRoleKey || undefined,
      anonKey: anonKey || undefined,
    });

    let syncedCounts = null;
    if (check.schemaReady) {
      try {
        syncedCounts = await syncLocalSqliteToSupabase();
        appendLog("Connected & synced Supabase DB", url, "Admin Console", "success");
      } catch (err) {
        return sendJson(res, 200, {
          ok: true,
          schemaReady: true,
          syncWarning: err?.message,
          url,
        });
      }
    } else {
      appendLog("Saved Supabase credentials (awaiting schema)", url, "Admin Console", "warning");
    }

    return sendJson(res, 200, {
      ok: true,
      schemaReady: check.schemaReady,
      message: check.schemaReady
        ? "Connected to Supabase and synced initial Tellora data!"
        : check.error,
      syncedCounts,
      url,
    });
  }

  if (method === "POST" && pathname === "/api/admin/database/supabase/sync") {
    const cfg = getSupabaseConfig();
    if (!cfg.configured) {
      return sendJson(res, 400, { error: "Configure Supabase credentials first." });
    }
    const check = await testSupabaseConnection();
    if (!check.ok || !check.schemaReady) {
      return sendJson(res, 400, {
        error: check.error || "Run supabase/schema.sql in Supabase SQL Editor first.",
      });
    }
    const syncedCounts = await syncLocalSqliteToSupabase();
    appendLog("Synced local database to Supabase", `${Object.keys(syncedCounts).length} tables`, "Admin Console", "success");
    return sendJson(res, 200, { ok: true, syncedCounts });
  }

  if (method === "POST" && pathname === "/api/admin/database/supabase/disconnect") {
    saveSupabaseEnv({ url: "", serviceRoleKey: "", anonKey: "" });
    appendLog("Switched back to local SQLite", "tellora.db", "Admin Console", "info");
    return sendJson(res, 200, { ok: true });
  }

  // Database Inspector & Backup Endpoints
  if (method === "GET" && pathname === "/api/admin/database") {
    const cfg = getSupabaseConfig();
    if (cfg.configured) {
      const check = await testSupabaseConnection();
      if (check.ok && check.schemaReady) {
        const sbTables = await getSupabaseTablesOverview();
        return sendJson(res, 200, {
          engine: "Supabase PostgreSQL",
          dbPath: cfg.url,
          fileSizeBytes: 0,
          tables: sbTables || [],
          supabase: {
            configured: true,
            url: cfg.url,
            hasServiceRole: cfg.hasServiceRole,
            schemaReady: true,
          },
        });
      }
    }

    const tableRows = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC")
      .all();

    const tables = tableRows.map(({ name }) => {
      const safeName = name.replace(/"/g, '""');
      const count = db.prepare(`SELECT COUNT(*) as cnt FROM "${safeName}"`).get().cnt;
      const cols = db
        .prepare(`PRAGMA table_info("${safeName}")`)
        .all()
        .map((c) => c.name);
      return { name, rowCount: count, columns: cols };
    });

    let fileSizeBytes = 0;
    for (const suffix of ["", "-wal", "-shm"]) {
      const p = DB_PATH + suffix;
      if (fs.existsSync(p)) {
        fileSizeBytes += fs.statSync(p).size;
      }
    }

    return sendJson(res, 200, {
      engine: "SQLite 3 (node:sqlite)",
      dbPath: DB_PATH,
      fileSizeBytes,
      tables,
      supabase: {
        configured: cfg.configured,
        url: cfg.url,
        hasServiceRole: cfg.hasServiceRole,
        schemaReady: false,
      },
    });
  }

  const dbTableMatch = pathname.match(/^\/api\/admin\/database\/table\/([^/]+)$/);
  if (dbTableMatch && method === "GET") {
    const requested = decodeURIComponent(dbTableMatch[1]);
    const cfg = getSupabaseConfig();
    if (cfg.configured) {
      const check = await testSupabaseConnection();
      if (check.ok && check.schemaReady) {
        const sbTable = await getSupabaseTableRows(requested);
        if (sbTable) return sendJson(res, 200, sbTable);
      }
    }
    const validTables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .all()
      .map((t) => t.name);

    if (!validTables.includes(requested)) {
      return sendJson(res, 404, { error: "Table not found" });
    }

    const safeName = requested.replace(/"/g, '""');
    const rawRows = db.prepare(`SELECT * FROM "${safeName}" LIMIT 100`).all();
    const rows = rawRows.map((row) => {
      const clean = { ...row };
      if ("password_hash" in clean) clean.password_hash = "[redacted]";
      if ("token" in clean) clean.token = `${String(clean.token).slice(0, 8)}...`;
      return clean;
    });
    const columns = db
      .prepare(`PRAGMA table_info("${safeName}")`)
      .all()
      .map((c) => c.name);

    return sendJson(res, 200, { table: requested, columns, rows });
  }

  if (method === "GET" && pathname === "/api/admin/database/export") {
    const validTables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC")
      .all()
      .map((t) => t.name);

    const dump = {
      exportedAt: new Date().toISOString(),
      engine: "SQLite 3 (node:sqlite)",
      tables: {},
    };

    for (const table of validTables) {
      if (table === "sessions") continue;
      const safeName = table.replace(/"/g, '""');
      dump.tables[table] = db
        .prepare(`SELECT * FROM "${safeName}"`)
        .all()
        .map((row) => {
          const clean = { ...row };
          if ("password_hash" in clean) clean.password_hash = "[redacted]";
          return clean;
        });
    }

    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="tellora-db-backup.json"',
      "Access-Control-Allow-Origin": "*",
    });
    res.end(JSON.stringify(dump, null, 2));
    return;
  }

  return sendJson(res, 404, { error: `API route not found: ${method} ${pathname}` });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Tellora-Session",
    });
    res.end();
    return;
  }

  try {
    if (pathname.startsWith("/api/")) {
      await handleApi(req, res, pathname, url);
      if (
        req.method !== "GET" &&
        !pathname.startsWith("/api/admin/database/supabase") &&
        !pathname.startsWith("/api/auth/") &&
        getSupabaseConfig().configured
      ) {
        void syncLocalSqliteToSupabase().catch(() => {});
      }
      return;
    }

    if (SERVE_DIST) {
      serveStatic(req, res, pathname);
      return;
    }

    sendJson(res, 200, {
      service: "Tellora Backend API",
      status: "running",
      endpoints: ["/api/health", "/api/bootstrap", "/api/stories", "/api/admin/site-config"],
    });
  } catch (err) {
    console.error("API error:", err);
    sendJson(res, 500, { error: err?.message || "Internal server error" });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Tellora Backend API listening on http://localhost:${PORT} (SQLite: ${DB_PATH})`);
});
