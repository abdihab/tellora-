import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTellora } from "../../context/TelloraContext";
import { LogoMark } from "../common/Logo";
import { Icon } from "../common/Icon";
import { Page, Story } from "../../types";
import { DEFAULT_AVATAR } from "../../data/mockData";
import { apiRequest, setAdminToken } from "../../api/client";

type AdminTab = "overview" | "stories" | "users" | "moderation" | "website" | "database";

interface DbTableMeta {
  name: string;
  rowCount: number;
  columns: string[];
}

interface DbOverviewState {
  engine: string;
  dbPath: string;
  fileSizeBytes: number;
  tables: DbTableMeta[];
}

interface AdminDashboardProps {
  onExitToSite: (targetPage?: Page) => void;
}

const ADMIN_SESSION_KEY = "tellora_admin_unlocked";

export function AdminDashboard({ onExitToSite }: AdminDashboardProps) {
  const {
    stories,
    createStory,
    updateStory,
    deleteStory,
    toggleStoryFeatured,
    toggleStoryVisibility,
    managedUsers,
    toggleUserVerified,
    toggleUserSuspended,
    updateUserRole,
    adminAddUser,
    reports,
    resolveReport,
    siteConfig,
    updateSiteConfig,
    trendingTags,
    addTrendingTag,
    removeTrendingTag,
    adminLogs,
    showToast,
    backendConnected,
  } = useTellora();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPasscode, setAdminPasscode] = useState("");
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [storySearch, setStorySearch] = useState("");
  const [storyFilter, setStoryFilter] = useState<"all" | "published" | "featured" | "hidden">("all");

  const [userSearch, setUserSearch] = useState("");
  const [userFilter, setUserFilter] = useState<"all" | "verified" | "suspended" | "admin">("all");

  const [reportFilter, setReportFilter] = useState<"all" | "pending" | "resolved" | "dismissed">("all");

  // Modals
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editTags, setEditTags] = useState("");

  const [newStoryOpen, setNewStoryOpen] = useState(false);
  const [newStoryTitle, setNewStoryTitle] = useState("");
  const [newStoryCategory, setNewStoryCategory] = useState("EDITORIAL");
  const [newStoryBody, setNewStoryBody] = useState("");
  const [newStoryTags, setNewStoryTags] = useState("#Tellora #Community");

  const [newUserOpen, setNewUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserHandle, setNewUserHandle] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<"creator" | "moderator" | "admin">("creator");

  const [newTagInput, setNewTagInput] = useState("");
  const [newTagCount, setNewTagCount] = useState("");

  const [configDraft, setConfigDraft] = useState(siteConfig);

  // Database Explorer & Supabase state
  const [dbOverview, setDbOverview] = useState<DbOverviewState | null>(null);
  const [selectedDbTable, setSelectedDbTable] = useState<string>("stories");
  const [dbTableRows, setDbTableRows] = useState<{ columns: string[]; rows: Record<string, unknown>[] } | null>(null);
  const [dbLoading, setDbLoading] = useState(false);

  const [sbInfo, setSbInfo] = useState<{
    configured: boolean;
    url: string;
    hasServiceRole: boolean;
    connection?: { ok: boolean; schemaReady: boolean; error?: string };
    schemaSql?: string;
  } | null>(null);
  const [sbUrlInput, setSbUrlInput] = useState("");
  const [sbKeyInput, setSbKeyInput] = useState("");
  const [sbBusy, setSbBusy] = useState(false);
  const [showSchemaSql, setShowSchemaSql] = useState(false);

  const loadDatabaseInfo = React.useCallback(
    async (tableName?: string) => {
      setDbLoading(true);
      try {
        const [overview, sbStatus] = await Promise.all([
          apiRequest<DbOverviewState>("/api/admin/database"),
          apiRequest<NonNullable<typeof sbInfo>>("/api/admin/database/supabase"),
        ]);
        setDbOverview(overview);
        setSbInfo(sbStatus);
        if (sbStatus.url && !sbUrlInput) setSbUrlInput(sbStatus.url);

        const target =
          tableName ||
          (overview.tables.some((t) => t.name === selectedDbTable)
            ? selectedDbTable
            : overview.tables[0]?.name);
        if (target) {
          setSelectedDbTable(target);
          const tableData = await apiRequest<{
            table: string;
            columns: string[];
            rows: Record<string, unknown>[];
          }>(`/api/admin/database/table/${encodeURIComponent(target)}`);
          setDbTableRows({ columns: tableData.columns, rows: tableData.rows });
        }
      } catch {
        // Backend offline
      } finally {
        setDbLoading(false);
      }
    },
    [selectedDbTable, sbUrlInput]
  );

  const handleConnectSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sbUrlInput.trim() || !sbKeyInput.trim()) {
      showToast("Enter your Supabase URL and API key.", "info");
      return;
    }
    setSbBusy(true);
    try {
      const res = await apiRequest<{ ok: boolean; schemaReady: boolean; message?: string }>(
        "/api/admin/database/supabase/connect",
        {
          method: "POST",
          body: JSON.stringify({
            url: sbUrlInput.trim(),
            serviceRoleKey: sbKeyInput.trim(),
          }),
        }
      );
      showToast(res.message || "Supabase connected!");
      if (!res.schemaReady) setShowSchemaSql(true);
      setSbKeyInput("");
      await loadDatabaseInfo();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Supabase connection failed", "info");
    } finally {
      setSbBusy(false);
    }
  };

  const handleSyncSupabase = async () => {
    setSbBusy(true);
    try {
      await apiRequest("/api/admin/database/supabase/sync", { method: "POST" });
      showToast("Synced all Tellora tables to Supabase!");
      await loadDatabaseInfo();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Sync failed", "info");
    } finally {
      setSbBusy(false);
    }
  };

  const handleDisconnectSupabase = async () => {
    setSbBusy(true);
    try {
      await apiRequest("/api/admin/database/supabase/disconnect", { method: "POST" });
      showToast("Switched back to local SQLite", "info");
      await loadDatabaseInfo();
    } finally {
      setSbBusy(false);
    }
  };

  React.useEffect(() => {
    if (unlocked && activeTab === "database") {
      void loadDatabaseInfo();
    }
  }, [unlocked, activeTab, loadDatabaseInfo]);

  // Sync local configDraft when siteConfig updates externally
  React.useEffect(() => {
    setConfigDraft(siteConfig);
  }, [siteConfig]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmail.trim() || !adminPasscode.trim()) {
      setAuthError("Enter admin email and passcode.");
      return;
    }

    if (backendConnected) {
      try {
        const res = await apiRequest<{ ok: boolean; token?: string }>("/api/auth/admin-login", {
          method: "POST",
          body: JSON.stringify({ email: adminEmail.trim(), passcode: adminPasscode }),
        });
        if (res.token) setAdminToken(res.token);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : "Invalid administrator credentials.");
        return;
      }
    }

    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
    } catch {
      // ignore
    }
    setAuthError("");
    setUnlocked(true);
    showToast("Signed in to Tellora Admin Portal");
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setUnlocked(false);
    showToast("Admin console locked", "info");
  };

  // Derived metrics
  const stats = useMemo(() => {
    const publishedCount = stories.filter((s) => s.status !== "hidden").length;
    const hiddenCount = stories.filter((s) => s.status === "hidden").length;
    const featuredCount = stories.filter((s) => s.isFeatured).length;
    const totalLikes = stories.reduce((sum, s) => sum + s.likesCount, 0);
    const totalComments = stories.reduce((sum, s) => sum + s.commentsCount, 0);
    const pendingReports = reports.filter((r) => r.status === "pending").length;
    const activeUsers = managedUsers.filter((u) => u.status !== "suspended").length;

    const categoryMap: Record<string, number> = {};
    stories.forEach((s) => {
      const cat = s.category || "UNCATEGORIZED";
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    });
    const categories = Object.entries(categoryMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      publishedCount,
      hiddenCount,
      featuredCount,
      totalLikes,
      totalComments,
      pendingReports,
      activeUsers,
      categories,
    };
  }, [stories, reports, managedUsers]);

  const filteredStories = stories.filter((s) => {
    const matchesSearch =
      !storySearch.trim() ||
      s.title.toLowerCase().includes(storySearch.toLowerCase()) ||
      s.authorName.toLowerCase().includes(storySearch.toLowerCase()) ||
      s.category.toLowerCase().includes(storySearch.toLowerCase());

    if (!matchesSearch) return false;
    if (storyFilter === "published") return s.status !== "hidden";
    if (storyFilter === "hidden") return s.status === "hidden";
    if (storyFilter === "featured") return Boolean(s.isFeatured);
    return true;
  });

  const filteredUsers = managedUsers.filter((u) => {
    const matchesSearch =
      !userSearch.trim() ||
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase());

    if (!matchesSearch) return false;
    if (userFilter === "verified") return Boolean(u.isVerified);
    if (userFilter === "suspended") return u.status === "suspended";
    if (userFilter === "admin") return u.role === "admin" || u.role === "moderator";
    return true;
  });

  const filteredReports = reports.filter((r) => {
    if (reportFilter === "all") return true;
    return r.status === reportFilter;
  });

  const openEditStory = (story: Story) => {
    setEditingStory(story);
    setEditTitle(story.title);
    setEditCategory(story.category);
    setEditBody(story.body);
    setEditTags(story.tags.join(", "));
  };

  const handleSaveEditStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStory) return;
    const parsedTags = editTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : `#${t}`));

    updateStory(editingStory.id, {
      title: editTitle.trim() || editingStory.title,
      category: editCategory.trim().toUpperCase() || editingStory.category,
      body: editBody.trim() || editingStory.body,
      tags: parsedTags,
    });
    setEditingStory(null);
  };

  const handleCreateEditorialStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoryTitle.trim() || !newStoryBody.trim()) return;
    const parsedTags = newStoryTags
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    createStory({
      title: newStoryTitle.trim(),
      body: newStoryBody.trim(),
      category: newStoryCategory.trim() || "EDITORIAL",
      tags: parsedTags,
      images: [],
    });
    setNewStoryTitle("");
    setNewStoryBody("");
    setNewStoryOpen(false);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserHandle.trim() || !newUserEmail.trim()) return;
    adminAddUser({
      name: newUserName,
      username: newUserHandle,
      email: newUserEmail,
      role: newUserRole,
    });
    setNewUserName("");
    setNewUserHandle("");
    setNewUserEmail("");
    setNewUserOpen(false);
  };

  // Separate Admin Security Gate Screen
  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#06070d] text-[var(--text)] relative overflow-hidden flex flex-col justify-between px-4 py-8">
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(160, 108, 255, 0.14), transparent 45%), radial-gradient(circle at 80% 80%, rgba(107, 216, 230, 0.1), transparent 45%)",
          }}
        />

        <header className="max-w-6xl w-full mx-auto flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <LogoMark size={38} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl text-white tracking-tight">tellora</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest bg-[rgba(160,108,255,0.18)] text-[#d8c4ff] border border-[rgba(160,108,255,0.35)]">
                  Admin Portal
                </span>
              </div>
              <p className="text-[11px] text-[var(--muted)]">Standalone Site Control Plane</p>
            </div>
          </div>

          <button
            onClick={() => onExitToSite("home")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] border border-[var(--line)] text-white transition-all cursor-pointer"
          >
            <Icon name="external" size={14} />
            <span>Back to Tellora Website</span>
          </button>
        </header>

        <main className="max-w-md w-full mx-auto my-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="glass rounded-3xl p-8 border border-[rgba(160,108,255,0.28)] shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6e7dff] to-[#a06cff] flex items-center justify-center text-white mb-5 shadow-[0_10px_28px_rgba(110,125,255,0.35)]">
              <Icon name="shield" size={22} />
            </div>

            <span className="eyebrow">SEPARATE ADMIN CONSOLE</span>
            <h1 className="text-3xl font-serif text-white mb-2">Tellora Control Center</h1>
            <p className="text-xs text-[var(--muted)] leading-relaxed mb-6">
              Manage stories, creator verification, moderation reports, live announcements, and
              site-wide configuration for the Tellora website.
            </p>

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-[rgba(239,68,68,0.14)] border border-[rgba(239,68,68,0.3)] text-red-300 text-xs">
                {authError}
              </div>
            )}

            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-1.5">
                  Administrator Email
                </label>
                <input
                  type="email"
                  placeholder="admin@tellora.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white focus:outline-none focus:border-[#a06cff]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider mb-1.5">
                  Console Passcode
                </label>
                <input
                  type="password"
                  placeholder="Enter administrator passcode"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white focus:outline-none focus:border-[#a06cff]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#6e7dff] to-[#a06cff] text-white text-sm font-bold shadow-[0_12px_30px_rgba(110,125,255,0.35)] hover:opacity-95 transition-all cursor-pointer"
              >
                Enter Admin Console
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-[var(--line)] flex items-center justify-between text-[11px] text-[var(--muted)]">
              <span>Administrator authentication required</span>
              <span className="text-[#6bd8e6]">Route: /admin</span>
            </div>
          </motion.div>
        </main>

        <footer className="max-w-6xl w-full mx-auto text-center text-[11px] text-[var(--muted)] relative z-10">
          Tellora Admin Portal · Real-time state synchronized with {siteConfig.siteName}
        </footer>
      </div>
    );
  }

  const navTabs: { id: AdminTab; label: string; icon: Parameters<typeof Icon>[0]["name"]; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: "bar-chart" },
    { id: "stories", label: "Stories", icon: "create", badge: stories.length },
    { id: "users", label: "Users & Creators", icon: "users", badge: managedUsers.length },
    {
      id: "moderation",
      label: "Moderation",
      icon: "flag",
      badge: stats.pendingReports > 0 ? stats.pendingReports : undefined,
    },
    { id: "website", label: "Site Controls", icon: "sliders" },
    { id: "database", label: "Database", icon: "database", badge: dbOverview?.tables.length },
  ];

  return (
    <div className="min-h-screen bg-[#06070d] text-[var(--text)] flex flex-col lg:flex-row relative">
      {/* Subtle Admin Aura */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(circle at 15% 10%, rgba(110, 125, 255, 0.1), transparent 38%), radial-gradient(circle at 85% 90%, rgba(160, 108, 255, 0.09), transparent 40%)",
        }}
      />

      {/* Separate Admin Sidebar */}
      <aside className="lg:w-[270px] lg:fixed lg:inset-y-0 lg:left-0 bg-[rgba(9,11,18,0.92)] border-b lg:border-b-0 lg:border-r border-[var(--line)] backdrop-blur-2xl z-30 flex flex-col p-5">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <LogoMark size={36} />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif text-xl text-white">tellora</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider bg-[rgba(160,108,255,0.2)] text-[#d8c4ff] border border-[rgba(160,108,255,0.35)]">
                  Admin
                </span>
              </div>
              <span className="text-[10px] text-[var(--muted)] block">Website Management</span>
            </div>
          </div>
        </div>

        {/* Live Website Status Indicator */}
        <div className="mb-5 p-3 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                siteConfig.maintenanceMode
                  ? "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.7)]"
                  : "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]"
              }`}
            />
            <div>
              <strong className="text-xs text-white block">
                {siteConfig.maintenanceMode ? "Maintenance Mode" : "Website Live"}
              </strong>
              <small className="text-[10px] text-[var(--muted)]">
                {backendConnected ? "SQLite Backend Active" : siteConfig.siteName}
              </small>
            </div>
          </div>
          <button
            onClick={() => updateSiteConfig({ maintenanceMode: !siteConfig.maintenanceMode })}
            className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.12)] text-white transition-colors cursor-pointer"
          >
            {siteConfig.maintenanceMode ? "Go Live" : "Pause"}
          </button>
        </div>

        {/* Admin Navigation */}
        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-[rgba(110,125,255,0.22)] to-[rgba(160,108,255,0.08)] text-white border border-[rgba(134,122,255,0.35)] shadow-[0_8px_20px_rgba(0,0,0,0.25)]"
                    : "text-[var(--muted)] hover:text-white hover:bg-[rgba(255,255,255,0.04)] border border-transparent"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon name={tab.icon} size={17} className={isActive ? "text-[#a06cff]" : ""} />
                  <span>{tab.label}</span>
                </span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      tab.id === "moderation" && stats.pendingReports > 0
                        ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                        : "bg-[rgba(255,255,255,0.07)] text-[var(--muted)]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Site Launch & Lock */}
        <div className="mt-4 lg:mt-auto pt-4 border-t border-[var(--line)] space-y-2">
          <button
            onClick={() => onExitToSite("home")}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[rgba(107,216,230,0.12)] hover:bg-[rgba(107,216,230,0.2)] border border-[rgba(107,216,230,0.3)] text-[#9beaf4] text-xs font-bold transition-all cursor-pointer"
          >
            <Icon name="globe" size={15} />
            <span>View Live Website</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.08)] border border-[var(--line)] text-[11px] font-semibold text-[var(--muted)] hover:text-white transition-all"
            >
              <Icon name="external" size={13} />
              <span>New Tab</span>
            </a>
            <button
              onClick={handleLock}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[rgba(255,255,255,0.04)] hover:bg-red-500/15 border border-[var(--line)] hover:border-red-400/30 text-[11px] font-semibold text-[var(--muted)] hover:text-red-300 transition-all cursor-pointer"
            >
              <Icon name="lock" size={13} />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 lg:ml-[270px] relative z-10 p-5 sm:p-8 max-w-[1320px] w-full mx-auto">
        {/* Top Admin Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 pb-5 border-b border-[var(--line)]">
          <div>
            <span className="eyebrow">TELLORA SEPARATE ADMIN WEBSITE · CONTROL PLANE</span>
            <h1 className="text-3xl font-serif text-white">
              {activeTab === "overview" && "Platform Overview"}
              {activeTab === "stories" && "Stories & Editorial Manager"}
              {activeTab === "users" && "Users & Creator Directory"}
              {activeTab === "moderation" && "Moderation & Reports Queue"}
              {activeTab === "website" && "Website Settings & Discovery"}
              {activeTab === "database" && "SQLite Database Inspector"}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setNewStoryOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#6e7dff] to-[#a06cff] text-white text-xs font-bold shadow-[0_8px_24px_rgba(110,125,255,0.3)] hover:opacity-95 transition-all cursor-pointer"
            >
              <Icon name="plus" size={15} />
              <span>Publish Official Story</span>
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {/* 1. OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="glass rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-[var(--muted)] font-semibold">Published Stories</span>
                      <span className="w-8 h-8 rounded-xl bg-[rgba(110,125,255,0.16)] text-[#8c98ff] flex items-center justify-center">
                        <Icon name="create" size={16} />
                      </span>
                    </div>
                    <strong className="text-3xl font-serif text-white block">{stats.publishedCount}</strong>
                    <span className="text-[11px] text-[var(--muted)]">
                      {stats.featuredCount} featured · {stats.hiddenCount} hidden
                    </span>
                  </div>

                  <div className="glass rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-[var(--muted)] font-semibold">Community Users</span>
                      <span className="w-8 h-8 rounded-xl bg-[rgba(160,108,255,0.16)] text-[#c8a8ff] flex items-center justify-center">
                        <Icon name="users" size={16} />
                      </span>
                    </div>
                    <strong className="text-3xl font-serif text-white block">{managedUsers.length}</strong>
                    <span className="text-[11px] text-emerald-400">
                      {stats.activeUsers} active accounts
                    </span>
                  </div>

                  <div className="glass rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-[var(--muted)] font-semibold">Total Engagement</span>
                      <span className="w-8 h-8 rounded-xl bg-[rgba(107,216,230,0.16)] text-[#6bd8e6] flex items-center justify-center">
                        <Icon name="heart" size={16} />
                      </span>
                    </div>
                    <strong className="text-3xl font-serif text-white block">
                      {(stats.totalLikes + stats.totalComments).toLocaleString()}
                    </strong>
                    <span className="text-[11px] text-[var(--muted)]">
                      {stats.totalLikes.toLocaleString()} likes · {stats.totalComments} comments
                    </span>
                  </div>

                  <div className="glass rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-[var(--muted)] font-semibold">Moderation Queue</span>
                      <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center">
                        <Icon name="flag" size={16} />
                      </span>
                    </div>
                    <strong className="text-3xl font-serif text-white block">{stats.pendingReports}</strong>
                    <span className="text-[11px] text-[var(--muted)]">
                      {reports.length} total reports logged
                    </span>
                  </div>
                </div>

                {/* Middle Grid: Category Breakdown + Live Quick Controls */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <section className="lg:col-span-7 glass rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <span className="eyebrow">CONTENT ANALYTICS</span>
                        <h2 className="text-xl font-serif text-white">Stories by Category</h2>
                      </div>
                      <button
                        onClick={() => setActiveTab("stories")}
                        className="text-xs font-semibold text-[#a06cff] hover:text-white cursor-pointer"
                      >
                        Manage stories →
                      </button>
                    </div>

                    <div className="space-y-4">
                      {stats.categories.map(([cat, count]) => {
                        const pct = Math.max(12, Math.round((count / Math.max(1, stories.length)) * 100));
                        return (
                          <div key={cat}>
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-semibold text-white">{cat}</span>
                              <span className="text-[var(--muted)]">
                                {count} {count === 1 ? "story" : "stories"} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2.5 rounded-full bg-[rgba(255,255,255,0.06)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#6e7dff] via-[#a06cff] to-[#6bd8e6]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <section className="lg:col-span-5 glass rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <span className="eyebrow">REAL-TIME SWITCHES</span>
                      <h2 className="text-xl font-serif text-white mb-4">Live Website Controls</h2>

                      <div className="space-y-3">
                        <div className="p-3.5 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)] flex items-center justify-between gap-3">
                          <div>
                            <strong className="text-xs text-white block">Maintenance Mode</strong>
                            <small className="text-[11px] text-[var(--muted)]">
                              Pause public access to the main site
                            </small>
                          </div>
                          <button
                            onClick={() =>
                              updateSiteConfig({ maintenanceMode: !siteConfig.maintenanceMode })
                            }
                            className={`toggle ${siteConfig.maintenanceMode ? "enabled" : ""}`}
                            aria-label="Toggle maintenance mode"
                          >
                            <span />
                          </button>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)] flex items-center justify-between gap-3">
                          <div>
                            <strong className="text-xs text-white block">Site-Wide Announcement</strong>
                            <small className="text-[11px] text-[var(--muted)]">
                              Show top banner on Tellora pages
                            </small>
                          </div>
                          <button
                            onClick={() =>
                              updateSiteConfig({ announcementEnabled: !siteConfig.announcementEnabled })
                            }
                            className={`toggle ${siteConfig.announcementEnabled ? "enabled" : ""}`}
                            aria-label="Toggle announcement banner"
                          >
                            <span />
                          </button>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)] flex items-center justify-between gap-3">
                          <div>
                            <strong className="text-xs text-white block">Allow New Signups</strong>
                            <small className="text-[11px] text-[var(--muted)]">
                              Open public creator registration
                            </small>
                          </div>
                          <button
                            onClick={() =>
                              updateSiteConfig({ allowSignups: !siteConfig.allowSignups })
                            }
                            className={`toggle ${siteConfig.allowSignups ? "enabled" : ""}`}
                            aria-label="Toggle signups"
                          >
                            <span />
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab("website")}
                      className="mt-4 w-full py-2.5 rounded-xl bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.09)] border border-[var(--line)] text-xs font-semibold text-white transition-all cursor-pointer"
                    >
                      Configure Site Identity & Tags
                    </button>
                  </section>
                </div>

                {/* Activity Audit Log */}
                <section className="glass rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="eyebrow">AUDIT TRAIL</span>
                      <h2 className="text-xl font-serif text-white">Recent Admin Activity</h2>
                    </div>
                  </div>
                  <div className="divide-y divide-[var(--line)]">
                    {adminLogs.slice(0, 6).map((log) => (
                      <div key={log.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              log.tone === "success"
                                ? "bg-emerald-400"
                                : log.tone === "warning"
                                ? "bg-amber-400"
                                : log.tone === "danger"
                                ? "bg-red-400"
                                : "bg-[#6e7dff]"
                            }`}
                          />
                          <span className="text-white font-semibold truncate">{log.action}</span>
                          <span className="text-[#c8a8ff] truncate">{log.target}</span>
                        </div>
                        <div className="text-[11px] text-[var(--muted)] shrink-0">
                          {log.actor} · {log.timestamp}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* 2. STORIES MANAGEMENT */}
            {activeTab === "stories" && (
              <div className="space-y-5">
                <div className="glass rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <label className="search-box !m-0 flex-1 max-w-md">
                    <Icon name="search" size={16} />
                    <input
                      placeholder="Search stories by title, author, or category..."
                      value={storySearch}
                      onChange={(e) => setStorySearch(e.target.value)}
                    />
                  </label>

                  <div className="flex items-center gap-2 flex-wrap">
                    {(["all", "published", "featured", "hidden"] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setStoryFilter(f)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
                          storyFilter === f
                            ? "bg-[rgba(110,125,255,0.22)] text-white border border-[rgba(134,122,255,0.45)]"
                            : "bg-[rgba(255,255,255,0.03)] text-[var(--muted)] border border-[var(--line)] hover:text-white"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="glass rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--line)] text-[10px] uppercase tracking-widest text-[var(--muted)]">
                          <th className="py-3.5 px-5">Story</th>
                          <th className="py-3.5 px-4">Author</th>
                          <th className="py-3.5 px-4">Engagement</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)] text-xs">
                        {filteredStories.map((story) => (
                          <tr
                            key={story.id}
                            className="hover:bg-[rgba(255,255,255,0.025)] transition-colors"
                          >
                            <td className="py-4 px-5 max-w-xs">
                              <div className="flex items-center gap-3">
                                {story.images[0] ? (
                                  <img
                                    src={story.images[0]}
                                    alt=""
                                    className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[var(--line)]"
                                  />
                                ) : (
                                  <div className="w-11 h-11 rounded-xl bg-[rgba(160,108,255,0.14)] border border-[var(--line)] flex items-center justify-center text-[#c8a8ff] shrink-0">
                                    <Icon name="create" size={16} />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <strong className="text-white block truncate">{story.title}</strong>
                                  <span className="text-[10px] text-[#8d84ff] font-bold tracking-wider">
                                    {story.category}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <img
                                  src={story.authorAvatar || DEFAULT_AVATAR}
                                  alt=""
                                  className="w-6 h-6 rounded-full object-cover"
                                />
                                <div>
                                  <span className="text-white block">{story.authorName}</span>
                                  <small className="text-[10px] text-[var(--muted)]">
                                    @{story.authorUsername}
                                  </small>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap text-[var(--muted)]">
                              {story.likesCount.toLocaleString()} likes · {story.commentsCount} comments
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    story.status === "hidden"
                                      ? "bg-red-500/15 text-red-300 border border-red-400/25"
                                      : "bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
                                  }`}
                                >
                                  {story.status === "hidden" ? "Hidden" : "Published"}
                                </span>
                                {story.isFeatured && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[rgba(160,108,255,0.2)] text-[#d8c4ff] border border-[rgba(160,108,255,0.35)]">
                                    Featured
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => toggleStoryFeatured(story.id)}
                                  title={story.isFeatured ? "Unfeature story" : "Feature story"}
                                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                                    story.isFeatured
                                      ? "bg-[rgba(160,108,255,0.2)] border-[rgba(160,108,255,0.45)] text-white"
                                      : "bg-[rgba(255,255,255,0.04)] border-[var(--line)] text-[var(--muted)] hover:text-white"
                                  }`}
                                >
                                  {story.isFeatured ? "Featured" : "Feature"}
                                </button>
                                <button
                                  onClick={() => toggleStoryVisibility(story.id)}
                                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-[var(--muted)] hover:text-white transition-all cursor-pointer"
                                >
                                  {story.status === "hidden" ? "Publish" : "Hide"}
                                </button>
                                <button
                                  onClick={() => openEditStory(story)}
                                  title="Edit story"
                                  className="p-1.5 rounded-lg bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-[var(--muted)] hover:text-white cursor-pointer"
                                >
                                  <Icon name="edit" size={14} />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Delete "${story.title}" permanently?`)) {
                                      deleteStory(story.id);
                                    }
                                  }}
                                  title="Delete story"
                                  className="p-1.5 rounded-lg bg-red-500/10 border border-red-400/20 text-red-300 hover:bg-red-500/20 cursor-pointer"
                                >
                                  <Icon name="trash" size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 3. USERS MANAGEMENT */}
            {activeTab === "users" && (
              <div className="space-y-5">
                <div className="glass rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <label className="search-box !m-0 flex-1 max-w-md">
                      <Icon name="search" size={16} />
                      <input
                        placeholder="Search creators by name, @handle, or email..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                      />
                    </label>
                    <button
                      onClick={() => setNewUserOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-[rgba(110,125,255,0.18)] border border-[rgba(110,125,255,0.38)] text-xs font-bold text-white hover:bg-[rgba(110,125,255,0.28)] transition-all cursor-pointer whitespace-nowrap"
                    >
                      + Add User
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {(["all", "verified", "admin", "suspended"] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setUserFilter(f)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
                          userFilter === f
                            ? "bg-[rgba(110,125,255,0.22)] text-white border border-[rgba(134,122,255,0.45)]"
                            : "bg-[rgba(255,255,255,0.03)] text-[var(--muted)] border border-[var(--line)] hover:text-white"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredUsers.map((user) => (
                    <div
                      key={user.id}
                      className="glass rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={user.avatar || DEFAULT_AVATAR}
                            alt={user.name}
                            className="w-12 h-12 rounded-full object-cover ring-1 ring-[var(--line-bright)] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <strong className="text-sm text-white truncate">{user.name}</strong>
                              {user.isVerified && (
                                <span className="verified">
                                  <Icon name="check" size={10} />
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-[var(--muted)] block truncate">
                              @{user.username} · {user.email}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            user.status === "suspended"
                              ? "bg-red-500/15 text-red-300 border border-red-400/25"
                              : "bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
                          }`}
                        >
                          {user.status || "active"}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--muted)] line-clamp-2">{user.bio}</p>

                      <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
                        <select
                          aria-label={`Role for ${user.username}`}
                          value={user.role || "creator"}
                          onChange={(e) =>
                            updateUserRole(
                              user.id,
                              e.target.value as "admin" | "moderator" | "creator"
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[var(--line)] text-xs text-white focus:outline-none"
                        >
                          <option value="creator" className="bg-[#11141f]">
                            Creator
                          </option>
                          <option value="moderator" className="bg-[#11141f]">
                            Moderator
                          </option>
                          <option value="admin" className="bg-[#11141f]">
                            Admin
                          </option>
                        </select>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleUserVerified(user.id)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                              user.isVerified
                                ? "bg-[rgba(110,125,255,0.18)] border-[rgba(110,125,255,0.4)] text-white"
                                : "bg-[rgba(255,255,255,0.04)] border-[var(--line)] text-[var(--muted)] hover:text-white"
                            }`}
                          >
                            {user.isVerified ? "Verified" : "Verify"}
                          </button>

                          <button
                            onClick={() => toggleUserSuspended(user.id)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                              user.status === "suspended"
                                ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                                : "bg-red-500/10 border-red-400/25 text-red-300 hover:bg-red-500/20"
                            }`}
                          >
                            {user.status === "suspended" ? "Restore" : "Suspend"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. MODERATION QUEUE */}
            {activeTab === "moderation" && (
              <div className="space-y-5">
                <div className="flex items-center gap-2">
                  {(["all", "pending", "resolved", "dismissed"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setReportFilter(f)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
                        reportFilter === f
                          ? "bg-[rgba(110,125,255,0.22)] text-white border border-[rgba(134,122,255,0.45)]"
                          : "bg-[rgba(255,255,255,0.03)] text-[var(--muted)] border border-[var(--line)] hover:text-white"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {filteredReports.length === 0 ? (
                  <div className="glass rounded-2xl p-12 text-center text-[var(--muted)]">
                    <Icon name="check" size={30} className="mx-auto mb-2 text-emerald-400" />
                    <p className="text-sm text-white font-semibold">Moderation queue is clear</p>
                    <p className="text-xs mt-1">No reports match this filter.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredReports.map((report) => (
                      <div
                        key={report.id}
                        className="glass rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                report.status === "pending"
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                                  : report.status === "resolved"
                                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                                  : "bg-[rgba(255,255,255,0.07)] text-[var(--muted)]"
                              }`}
                            >
                              {report.status}
                            </span>
                            <span className="text-xs text-[var(--muted)]">
                              Reported by {report.reportedBy} · {report.createdAt}
                            </span>
                          </div>
                          <h3 className="text-base font-serif text-white">“{report.storyTitle}”</h3>
                          <p className="text-xs text-[var(--muted)]">
                            Author: <strong className="text-white">{report.authorName}</strong> ·
                            Reason: {report.reason}
                          </p>
                        </div>

                        {report.status === "pending" && (
                          <div className="flex items-center gap-2 flex-wrap shrink-0">
                            <button
                              onClick={() => resolveReport(report.id, "resolved", "hide")}
                              className="px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-semibold hover:bg-amber-500/25 cursor-pointer"
                            >
                              Hide Story & Resolve
                            </button>
                            <button
                              onClick={() => resolveReport(report.id, "resolved", "delete")}
                              className="px-3 py-2 rounded-xl bg-red-500/15 border border-red-400/30 text-red-300 text-xs font-semibold hover:bg-red-500/25 cursor-pointer"
                            >
                              Delete Story
                            </button>
                            <button
                              onClick={() => resolveReport(report.id, "dismissed")}
                              className="px-3 py-2 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[var(--line)] text-xs font-semibold text-[var(--muted)] hover:text-white cursor-pointer"
                            >
                              Dismiss
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. WEBSITE CONFIGURATION & DISCOVERY */}
            {activeTab === "website" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 glass rounded-2xl p-6 space-y-5">
                  <div>
                    <span className="eyebrow">SITE IDENTITY & ACCESS</span>
                    <h2 className="text-xl font-serif text-white">Live Tellora Configuration</h2>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
                        Website Name
                      </label>
                      <input
                        value={configDraft.siteName}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, siteName: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white focus:outline-none focus:border-[#a06cff]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
                        Platform Tagline
                      </label>
                      <input
                        value={configDraft.tagline}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, tagline: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white focus:outline-none focus:border-[#a06cff]"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)] space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">Announcement Banner</strong>
                          <small className="text-[11px] text-[var(--muted)]">
                            Displays at the top of the public Tellora app
                          </small>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setConfigDraft({
                              ...configDraft,
                              announcementEnabled: !configDraft.announcementEnabled,
                            })
                          }
                          className={`toggle ${configDraft.announcementEnabled ? "enabled" : ""}`}
                          aria-label="Toggle announcement"
                        >
                          <span />
                        </button>
                      </div>
                      <input
                        value={configDraft.announcementText}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, announcementText: e.target.value })
                        }
                        placeholder="Announcement message..."
                        className="w-full px-3.5 py-2 rounded-lg bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-xs text-white focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        {(["spark", "info", "warning"] as const).map((tone) => (
                          <button
                            key={tone}
                            type="button"
                            onClick={() => setConfigDraft({ ...configDraft, announcementTone: tone })}
                            className={`px-3 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                              configDraft.announcementTone === tone
                                ? "bg-[rgba(160,108,255,0.24)] text-white border border-[rgba(160,108,255,0.4)]"
                                : "bg-[rgba(255,255,255,0.04)] text-[var(--muted)] border border-[var(--line)]"
                            }`}
                          >
                            {tone}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)] space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <strong className="text-xs text-white block">Maintenance Mode</strong>
                          <small className="text-[11px] text-[var(--muted)]">
                            Shows maintenance notice to visitors on the main website
                          </small>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setConfigDraft({
                              ...configDraft,
                              maintenanceMode: !configDraft.maintenanceMode,
                            })
                          }
                          className={`toggle ${configDraft.maintenanceMode ? "enabled" : ""}`}
                          aria-label="Toggle maintenance"
                        >
                          <span />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={configDraft.maintenanceMessage}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, maintenanceMessage: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => updateSiteConfig(configDraft)}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6e7dff] to-[#a06cff] text-white text-xs font-bold shadow-[0_8px_20px_rgba(110,125,255,0.3)] cursor-pointer"
                      >
                        Save Site Configuration
                      </button>
                    </div>
                  </div>
                </section>

                {/* Trending Hashtags Manager */}
                <section className="lg:col-span-5 glass rounded-2xl p-6 space-y-5">
                  <div>
                    <span className="eyebrow">DISCOVERY RAIL</span>
                    <h2 className="text-xl font-serif text-white">Trending Hashtags</h2>
                    <p className="text-xs text-[var(--muted)] mt-1">
                      Controls the trending topics displayed in the Tellora right rail.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newTagInput.trim()) return;
                      addTrendingTag(newTagInput, newTagCount || "Trending now");
                      setNewTagInput("");
                      setNewTagCount("");
                    }}
                    className="flex flex-col sm:flex-row gap-2"
                  >
                    <input
                      placeholder="#NewTopic"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      className="flex-1 px-3.5 py-2 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-xs text-white focus:outline-none focus:border-[#a06cff]"
                    />
                    <input
                      placeholder="1.2K stories"
                      value={newTagCount}
                      onChange={(e) => setNewTagCount(e.target.value)}
                      className="sm:w-28 px-3 py-2 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-xs text-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[rgba(110,125,255,0.2)] border border-[rgba(110,125,255,0.4)] text-xs font-bold text-white cursor-pointer"
                    >
                      Add
                    </button>
                  </form>

                  <div className="space-y-2">
                    {trendingTags.map((item) => (
                      <div
                        key={item.tag}
                        className="flex items-center justify-between p-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)]"
                      >
                        <div>
                          <strong className="text-xs text-white block">{item.tag}</strong>
                          <small className="text-[11px] text-[var(--muted)]">{item.count}</small>
                        </div>
                        <button
                          onClick={() => removeTrendingTag(item.tag)}
                          className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                          title={`Remove ${item.tag}`}
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* 6. DATABASE INSPECTOR */}
            {activeTab === "database" && (
              <div className="space-y-6">
                {/* Engine Summary Bar */}
                <section className="glass rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="eyebrow !mb-0">PERSISTENT STORAGE</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          backendConnected && dbOverview
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
                            : "bg-amber-500/15 text-amber-300 border border-amber-400/25"
                        }`}
                      >
                        {backendConnected && dbOverview
                          ? dbOverview.engine.includes("Supabase")
                            ? "Supabase Online"
                            : "SQLite Online"
                          : "Offline"}
                      </span>
                    </div>
                    <h2 className="text-xl font-serif text-white">
                      {dbOverview?.engine || "SQLite 3 (node:sqlite)"}
                    </h2>
                    <p className="text-xs text-[var(--muted)] font-mono break-all">
                      {dbOverview?.dbPath || "server/tellora.db"}
                      {dbOverview
                        ? `${dbOverview.fileSizeBytes ? ` · ${(dbOverview.fileSizeBytes / 1024).toFixed(1)} KB` : ""} · ${dbOverview.tables.length} tables`
                        : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      onClick={() => void loadDatabaseInfo(selectedDbTable)}
                      disabled={dbLoading}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] border border-[var(--line)] text-xs font-semibold text-white cursor-pointer"
                    >
                      <Icon name="refresh" size={14} className={dbLoading ? "animate-spin" : ""} />
                      <span>Refresh Tables</span>
                    </button>
                    <a
                      href="/api/admin/database/export"
                      download="tellora-db-backup.json"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6e7dff] to-[#a06cff] text-white text-xs font-bold shadow-[0_8px_20px_rgba(110,125,255,0.28)]"
                    >
                      <Icon name="database" size={14} />
                      <span>Export JSON Backup</span>
                    </a>
                  </div>
                </section>

                {/* Supabase Cloud PostgreSQL Connection */}
                <section className="glass rounded-2xl p-6 space-y-4 border border-[rgba(107,216,230,0.22)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="eyebrow">CLOUD POSTGRESQL</span>
                      <h3 className="text-lg font-serif text-white flex items-center gap-2">
                        <span>Supabase Database Integration</span>
                        {sbInfo?.configured && sbInfo.connection?.schemaReady && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-sans font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                            Connected & Synced
                          </span>
                        )}
                        {sbInfo?.configured && !sbInfo.connection?.schemaReady && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-sans font-bold bg-amber-500/15 text-amber-300 border border-amber-400/25">
                            Schema Needed
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        Connect your Supabase project URL &amp; Service Role Key to persist Tellora
                        stories, users, messages, and admin state in Supabase Postgres.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowSchemaSql((prev) => !prev)}
                      className="px-3.5 py-2 rounded-xl bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] border border-[var(--line)] text-xs font-semibold text-white cursor-pointer shrink-0"
                    >
                      {showSchemaSql ? "Hide SQL Schema" : "View schema.sql"}
                    </button>
                  </div>

                  <form onSubmit={handleConnectSupabase} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <input
                      type="url"
                      placeholder="https://your-project.supabase.co"
                      value={sbUrlInput}
                      onChange={(e) => setSbUrlInput(e.target.value)}
                      className="md:col-span-5 px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-xs text-white focus:outline-none focus:border-[#6bd8e6]"
                    />
                    <input
                      type="password"
                      placeholder={
                        sbInfo?.configured
                          ? "Enter new Service Role / Anon Key to update..."
                          : "Supabase Service Role Key (recommended) or Anon Key"
                      }
                      value={sbKeyInput}
                      onChange={(e) => setSbKeyInput(e.target.value)}
                      className="md:col-span-5 px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-xs text-white focus:outline-none focus:border-[#6bd8e6]"
                    />
                    <button
                      type="submit"
                      disabled={sbBusy}
                      className="md:col-span-2 px-4 py-2.5 rounded-xl bg-[rgba(107,216,230,0.18)] hover:bg-[rgba(107,216,230,0.28)] border border-[rgba(107,216,230,0.38)] text-xs font-bold text-[#c3f6fc] cursor-pointer"
                    >
                      {sbBusy ? "Connecting..." : "Connect"}
                    </button>
                  </form>

                  {sbInfo?.configured && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--line)] text-xs">
                      <span className="text-[var(--muted)]">
                        Project: <strong className="text-white font-mono">{sbInfo.url}</strong>
                        {sbInfo.connection?.error && !sbInfo.connection?.schemaReady && (
                          <span className="text-amber-300 block mt-1">{sbInfo.connection.error}</span>
                        )}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSyncSupabase}
                          disabled={sbBusy}
                          className="px-3.5 py-1.5 rounded-lg bg-[rgba(110,125,255,0.2)] border border-[rgba(110,125,255,0.4)] text-white font-semibold cursor-pointer"
                        >
                          Sync Local Data → Supabase
                        </button>
                        <button
                          type="button"
                          onClick={handleDisconnectSupabase}
                          disabled={sbBusy}
                          className="px-3.5 py-1.5 rounded-lg bg-red-500/10 border border-red-400/25 text-red-300 font-semibold cursor-pointer"
                        >
                          Disconnect
                        </button>
                      </div>
                    </div>
                  )}

                  {showSchemaSql && sbInfo?.schemaSql && (
                    <div className="p-4 rounded-xl bg-[#07090f] border border-[var(--line)] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#6bd8e6]">
                          Paste this into Supabase Dashboard → SQL Editor → Run:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(sbInfo.schemaSql || "");
                            showToast("Copied supabase/schema.sql to clipboard");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[rgba(255,255,255,0.08)] text-[11px] font-semibold text-white cursor-pointer"
                        >
                          Copy SQL
                        </button>
                      </div>
                      <pre className="text-[11px] font-mono text-white/80 overflow-x-auto max-h-60 leading-relaxed">
                        {sbInfo.schemaSql}
                      </pre>
                    </div>
                  )}
                </section>

                {/* Tables List + Live Row Viewer */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <aside className="lg:col-span-4 glass rounded-2xl p-4 space-y-1.5">
                    <div className="px-2 pb-2 mb-2 border-b border-[var(--line)] flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                        SQLite Tables
                      </span>
                      <span className="text-[11px] text-[#6bd8e6]">
                        {dbOverview?.tables.reduce((sum, t) => sum + t.rowCount, 0) ?? 0} rows
                      </span>
                    </div>

                    {(dbOverview?.tables || []).map((t) => {
                      const active = selectedDbTable === t.name;
                      return (
                        <button
                          key={t.name}
                          onClick={() => void loadDatabaseInfo(t.name)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? "bg-[rgba(160,108,255,0.2)] text-white border border-[rgba(160,108,255,0.4)]"
                              : "text-[var(--muted)] hover:text-white hover:bg-[rgba(255,255,255,0.04)] border border-transparent"
                          }`}
                        >
                          <span className="font-mono">{t.name}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-[rgba(255,255,255,0.07)] text-white">
                            {t.rowCount}
                          </span>
                        </button>
                      );
                    })}
                  </aside>

                  <section className="lg:col-span-8 glass rounded-2xl overflow-hidden flex flex-col">
                    <div className="px-5 py-4 border-b border-[var(--line)] flex items-center justify-between">
                      <div>
                        <span className="eyebrow !mb-0">TABLE INSPECTOR</span>
                        <h3 className="text-lg font-serif text-white font-mono">{selectedDbTable}</h3>
                      </div>
                      <span className="text-xs text-[var(--muted)]">
                        Showing {dbTableRows?.rows.length ?? 0} rows
                      </span>
                    </div>

                    <div className="overflow-x-auto max-h-[500px]">
                      {!dbTableRows || dbTableRows.rows.length === 0 ? (
                        <div className="p-10 text-center text-xs text-[var(--muted)]">
                          {dbLoading ? "Loading table rows..." : "No rows in this table."}
                        </div>
                      ) : (
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-[var(--line)] bg-[rgba(255,255,255,0.02)] text-[10px] uppercase tracking-wider text-[var(--muted)]">
                              {dbTableRows.columns.map((col) => (
                                <th key={col} className="py-3 px-4 font-mono whitespace-nowrap">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--line)]">
                            {dbTableRows.rows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-[rgba(255,255,255,0.025)]">
                                {dbTableRows.columns.map((col) => {
                                  const raw = row[col];
                                  const display =
                                    raw === null || raw === undefined
                                      ? "null"
                                      : typeof raw === "object"
                                      ? JSON.stringify(raw)
                                      : String(raw);
                                  return (
                                    <td
                                      key={col}
                                      title={display}
                                      className="py-2.5 px-4 max-w-[220px] truncate font-mono text-[11px] text-white/90"
                                    >
                                      {display}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Edit Story Modal */}
      {editingStory && (
        <div className="settings-dialog-backdrop" onClick={() => setEditingStory(null)}>
          <div
            className="settings-dialog glass !max-w-lg !w-[94%] p-6"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="dialog-close" onClick={() => setEditingStory(null)}>
              <Icon name="close" size={18} />
            </button>
            <span className="eyebrow">ADMIN EDITOR</span>
            <h2 className="text-2xl font-serif text-white mb-4">Edit Story</h2>
            <form onSubmit={handleSaveEditStory} className="space-y-3.5">
              <div>
                <label className="text-xs text-[var(--muted)] block mb-1">Title</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--muted)] block mb-1">Category</label>
                <input
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--muted)] block mb-1">Body</label>
                <textarea
                  rows={4}
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--muted)] block mb-1">Tags (comma separated)</label>
                <input
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStory(null)}
                  className="secondary-button"
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Save Story
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Official Story Modal */}
      {newStoryOpen && (
        <div className="settings-dialog-backdrop" onClick={() => setNewStoryOpen(false)}>
          <div
            className="settings-dialog glass !max-w-lg !w-[94%] p-6"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="dialog-close" onClick={() => setNewStoryOpen(false)}>
              <Icon name="close" size={18} />
            </button>
            <span className="eyebrow">EDITORIAL DESK</span>
            <h2 className="text-2xl font-serif text-white mb-4">Publish Story to Tellora</h2>
            <form onSubmit={handleCreateEditorialStory} className="space-y-3.5">
              <input
                placeholder="Story headline..."
                value={newStoryTitle}
                onChange={(e) => setNewStoryTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
              />
              <input
                placeholder="Category (e.g. EDITORIAL, INSPIRATION)"
                value={newStoryCategory}
                onChange={(e) => setNewStoryCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
              />
              <textarea
                rows={4}
                placeholder="Write the story content..."
                value={newStoryBody}
                onChange={(e) => setNewStoryBody(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
              />
              <input
                placeholder="#Tag1 #Tag2"
                value={newStoryTags}
                onChange={(e) => setNewStoryTags(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewStoryOpen(false)}
                  className="secondary-button"
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Publish Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {newUserOpen && (
        <div className="settings-dialog-backdrop" onClick={() => setNewUserOpen(false)}>
          <div
            className="settings-dialog glass !max-w-md !w-[94%] p-6"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="dialog-close" onClick={() => setNewUserOpen(false)}>
              <Icon name="close" size={18} />
            </button>
            <span className="eyebrow">USER PROVISIONING</span>
            <h2 className="text-2xl font-serif text-white mb-4">Add Tellora Account</h2>
            <form onSubmit={handleCreateUser} className="space-y-3.5">
              <input
                placeholder="Full name"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
              />
              <input
                placeholder="Username (e.g. sarahwrites)"
                value={newUserHandle}
                onChange={(e) => setNewUserHandle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
              />
              <input
                type="email"
                placeholder="Email address"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
              />
              <select
                value={newUserRole}
                onChange={(e) =>
                  setNewUserRole(e.target.value as "creator" | "moderator" | "admin")
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)] text-sm text-white"
              >
                <option value="creator" className="bg-[#11141f]">
                  Creator
                </option>
                <option value="moderator" className="bg-[#11141f]">
                  Moderator
                </option>
                <option value="admin" className="bg-[#11141f]">
                  Admin
                </option>
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewUserOpen(false)}
                  className="secondary-button"
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
