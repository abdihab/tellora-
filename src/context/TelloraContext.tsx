import React, { createContext, useContext, useState, useEffect } from "react";
import {
  User,
  Story,
  Comment,
  Conversation,
  AppNotification,
  Message,
  SiteConfig,
  ContentReport,
  TrendingTag,
  AdminLogEntry,
} from "../types";
import {
  initialCurrentUser,
  initialStories,
  initialDrafts,
  initialConversations,
  initialNotifications,
  sampleUsers,
  DEFAULT_AVATAR,
  trendingHashtags,
  initialSiteConfig,
  initialReports,
  initialAdminLogs,
} from "../data/mockData";
import { apiRequest, setSessionToken } from "../api/client";

interface ToastMessage {
  id: string;
  text: string;
  type?: "success" | "info";
}

interface TelloraContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (usernameOrEmail: string, pass: string) => Promise<{ ok: boolean; error?: string }>;
  signup: (userData: {
    name: string;
    username: string;
    email: string;
    password?: string;
    avatar?: string;
    bio?: string;
  }) => void;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;

  stories: Story[];
  createStory: (story: { title: string; body: string; category: string; tags: string[]; images: string[] }) => Story;
  updateStory: (id: string, updates: Partial<Story>) => void;
  deleteStory: (id: string) => void;
  toggleLike: (id: string) => void;
  toggleSave: (id: string) => void;

  comments: Record<string, Comment[]>;
  addComment: (storyId: string, content: string) => void;

  drafts: Story[];
  saveDraft: (draft: { id?: string; title: string; body: string; category: string; tags: string[]; images: string[] }) => void;
  deleteDraft: (id: string) => void;
  publishDraft: (draftId: string) => void;

  conversations: Conversation[];
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  sendMessage: (conversationId: string, text: string) => void;
  editMessage: (conversationId: string, messageId: string, newText: string) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  markConversationUnread: (conversationId: string) => void;
  startConversationWith: (user: User) => string;

  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  followingUserIds: string[];
  toggleFollow: (userId: string) => void;
  isFollowing: (userId: string) => boolean;

  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedTag: string | null;
  setSelectedTag: (tag: string | null) => void;
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;

  unreadMessagesCount: number;
  unreadNotificationsCount: number;

  toasts: ToastMessage[];
  showToast: (text: string, type?: "success" | "info") => void;

  // Backend & Admin Management
  backendConnected: boolean;
  refreshFromBackend: () => Promise<void>;
  managedUsers: User[];
  siteConfig: SiteConfig;
  reports: ContentReport[];
  trendingTags: TrendingTag[];
  adminLogs: AdminLogEntry[];
  updateSiteConfig: (updates: Partial<SiteConfig>) => void;
  toggleStoryFeatured: (storyId: string) => void;
  toggleStoryVisibility: (storyId: string) => void;
  toggleUserVerified: (userId: string) => void;
  toggleUserSuspended: (userId: string) => void;
  updateUserRole: (userId: string, role: "admin" | "moderator" | "creator") => void;
  adminAddUser: (user: {
    name: string;
    username: string;
    email: string;
    role: "admin" | "moderator" | "creator";
    bio?: string;
  }) => void;
  submitReport: (story: Story, reason?: string) => void;
  resolveReport: (
    reportId: string,
    resolution: "resolved" | "dismissed",
    action?: "hide" | "delete"
  ) => void;
  addTrendingTag: (tag: string, count?: string) => void;
  removeTrendingTag: (tag: string) => void;
}

const TelloraContext = createContext<TelloraContextType | undefined>(undefined);

export function TelloraProvider({ children }: { children: React.ReactNode }) {
  // Local storage helpers
  const load = <T,>(key: string, fallback: T): T => {
    try {
      const data = localStorage.getItem(`tellora_${key}`);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  };

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const loaded = load("current_user", initialCurrentUser);
    if (!loaded || typeof loaded !== "object") return initialCurrentUser;
    return {
      ...initialCurrentUser,
      ...loaded,
      avatar: loaded.avatar || DEFAULT_AVATAR,
    };
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => true);
  const [stories, setStories] = useState<Story[]>(() => load("stories", initialStories));
  const [drafts, setDrafts] = useState<Story[]>(() => load("drafts", initialDrafts));
  const [conversations, setConversations] = useState<Conversation[]>(() => load("conversations", initialConversations));
  const [activeConversationId, setActiveConversationId] = useState<string | null>("conv-aisha");
  const [notifications, setNotifications] = useState<AppNotification[]>(() => load("notifications", initialNotifications));
  const [followingUserIds, setFollowingUserIds] = useState<string[]>(() =>
    load("following_ids", ["user-aisha", "user-theo"])
  );
  const [comments, setComments] = useState<Record<string, Comment[]>>(() =>
    load("comments", {
      "story-1": [
        {
          id: "c-1",
          storyId: "story-1",
          userId: "user-theo",
          userName: "Theo Martin",
          userUsername: "theonotes",
          userAvatar: sampleUsers.theo?.avatar || DEFAULT_AVATAR,
          content: "The photograph captures that exact feeling of dawn when your legs are burning.",
          createdAt: "1h ago",
          likesCount: 14,
        },
        {
          id: "c-2",
          storyId: "story-1",
          userId: "user-maya",
          userName: "Maya Chen",
          userUsername: "mayawrites",
          userAvatar: initialCurrentUser?.avatar || DEFAULT_AVATAR,
          content: "So glad you kept climbing Aisha! Beautiful prose.",
          createdAt: "45m ago",
          likesCount: 8,
        },
      ],
      "story-2": [
        {
          id: "c-3",
          storyId: "story-2",
          userId: "user-aisha",
          userName: "Aisha Jordan",
          userUsername: "aishaj",
          userAvatar: sampleUsers.aisha?.avatar || DEFAULT_AVATAR,
          content: "I think about this every time I make tea. Rushing ruins the aroma.",
          createdAt: "2h ago",
          likesCount: 19,
        },
      ],
    })
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const defaultManagedUsers: User[] = Object.values(sampleUsers).map((u) => ({
    ...u,
    role: u.id === "user-maya" ? "admin" : u.id === "user-aisha" ? "moderator" : "creator",
    status: "active",
  }));

  const [managedUsers, setManagedUsers] = useState<User[]>(() =>
    load("managed_users", defaultManagedUsers)
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() =>
    load("site_config", initialSiteConfig)
  );
  const [reports, setReports] = useState<ContentReport[]>(() =>
    load("reports", initialReports)
  );
  const [trendingTags, setTrendingTags] = useState<TrendingTag[]>(() =>
    load("trending_tags", trendingHashtags)
  );
  const [adminLogs, setAdminLogs] = useState<AdminLogEntry[]>(() =>
    load("admin_logs", initialAdminLogs)
  );
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  const applyBootstrap = (data: {
    currentUser?: User | null;
    stories?: Story[];
    drafts?: Story[];
    comments?: Record<string, Comment[]>;
    conversations?: Conversation[];
    notifications?: AppNotification[];
    followingUserIds?: string[];
    managedUsers?: User[];
    siteConfig?: SiteConfig;
    reports?: ContentReport[];
    trendingTags?: TrendingTag[];
    adminLogs?: AdminLogEntry[];
  }) => {
    if (data.currentUser !== undefined) setCurrentUser(data.currentUser);
    if (data.stories) setStories(data.stories);
    if (data.drafts) setDrafts(data.drafts);
    if (data.comments) setComments(data.comments);
    if (data.conversations) setConversations(data.conversations);
    if (data.notifications) setNotifications(data.notifications);
    if (data.followingUserIds) setFollowingUserIds(data.followingUserIds);
    if (data.managedUsers) setManagedUsers(data.managedUsers);
    if (data.siteConfig) setSiteConfig(data.siteConfig);
    if (data.reports) setReports(data.reports);
    if (data.trendingTags) setTrendingTags(data.trendingTags);
    if (data.adminLogs) setAdminLogs(data.adminLogs);
  };

  const refreshFromBackend = async () => {
    try {
      const data = await apiRequest<Parameters<typeof applyBootstrap>[0]>("/api/bootstrap");
      applyBootstrap(data);
      setBackendConnected(true);
    } catch {
      setBackendConnected(false);
    }
  };

  useEffect(() => {
    void refreshFromBackend();
    const handleFocus = () => {
      void refreshFromBackend();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  // Persist state updates
  useEffect(() => {
    try {
      localStorage.setItem("tellora_current_user", JSON.stringify(currentUser));
      localStorage.setItem("tellora_stories", JSON.stringify(stories));
      localStorage.setItem("tellora_drafts", JSON.stringify(drafts));
      localStorage.setItem("tellora_conversations", JSON.stringify(conversations));
      localStorage.setItem("tellora_notifications", JSON.stringify(notifications));
      localStorage.setItem("tellora_following_ids", JSON.stringify(followingUserIds));
      localStorage.setItem("tellora_comments", JSON.stringify(comments));
      localStorage.setItem("tellora_managed_users", JSON.stringify(managedUsers));
      localStorage.setItem("tellora_site_config", JSON.stringify(siteConfig));
      localStorage.setItem("tellora_reports", JSON.stringify(reports));
      localStorage.setItem("tellora_trending_tags", JSON.stringify(trendingTags));
      localStorage.setItem("tellora_admin_logs", JSON.stringify(adminLogs));
    } catch (e) {
      console.warn("Could not save to localStorage", e);
    }
  }, [
    currentUser,
    stories,
    drafts,
    conversations,
    notifications,
    followingUserIds,
    comments,
    managedUsers,
    siteConfig,
    reports,
    trendingTags,
    adminLogs,
  ]);

  // Cross-tab live synchronization between separate Admin tab and main Tellora website
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (e.key === "tellora_stories") setStories(parsed);
        if (e.key === "tellora_managed_users") setManagedUsers(parsed);
        if (e.key === "tellora_site_config") setSiteConfig(parsed);
        if (e.key === "tellora_reports") setReports(parsed);
        if (e.key === "tellora_trending_tags") setTrendingTags(parsed);
        if (e.key === "tellora_admin_logs") setAdminLogs(parsed);
        if (e.key === "tellora_current_user") setCurrentUser(parsed);
      } catch {
        // Ignore malformed storage events
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const showToast = (text: string, type: "success" | "info" = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Auth
  const login = async (
    usernameOrEmail: string,
    pass: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanHandle = usernameOrEmail.trim().replace(/^@/, "").toLowerCase();
    if (!cleanHandle || !pass) {
      return { ok: false, error: "Username/email and password are required." };
    }

    try {
      const res = await apiRequest<{ token: string; user: User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ usernameOrEmail, password: pass }),
      });
      if (res.token) setSessionToken(res.token);
      if (res.user) setCurrentUser(res.user);
      setIsAuthenticated(true);
      setBackendConnected(true);
      showToast(`Welcome back, ${res.user?.name || cleanHandle}!`);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid username/email or password.";
      if (backendConnected) {
        return { ok: false, error: msg };
      }
      // Fallback when backend server is offline: match against known accounts
      const matched = managedUsers.find(
        (u) => u.username.toLowerCase() === cleanHandle || u.email.toLowerCase() === cleanHandle
      );
      if (!matched) {
        return { ok: false, error: "Invalid username/email or password." };
      }
      setCurrentUser(matched);
      setIsAuthenticated(true);
      showToast(`Welcome back, ${matched.name}!`);
      return { ok: true };
    }
  };

  const signup = (userData: {
    name: string;
    username: string;
    email: string;
    password?: string;
    avatar?: string;
    bio?: string;
  }) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: userData.name,
      username: userData.username.replace(/^@/, ""),
      email: userData.email,
      avatar:
        userData.avatar ||
        DEFAULT_AVATAR,
      bio: userData.bio || "Storyteller on Tellora.",
      coverQuote: "“Every person has a story. Every story matters.”",
      followersCount: 0,
      followingCount: 2,
      storiesCount: 0,
      likesCount: 0,
      isVerified: false,
      joinedDate: "Today",
    };
    setCurrentUser(newUser);
    setManagedUsers((prev) => [{ ...newUser, role: "creator", status: "active" }, ...prev]);
    setIsAuthenticated(true);
    showToast(`Welcome to Tellora, ${newUser.name}!`);
    void apiRequest<{ token: string; user: User }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(userData),
    })
      .then((res) => {
        if (res.token) setSessionToken(res.token);
        if (res.user) {
          setCurrentUser(res.user);
          setManagedUsers((prev) => [
            res.user,
            ...prev.filter((u) => u.id !== newUser.id && u.id !== res.user.id),
          ]);
        }
        setBackendConnected(true);
      })
      .catch(() => {});
  };

  const logout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    setSessionToken("");
    showToast("You have been logged out.", "info");
    void apiRequest("/api/auth/logout", { method: "POST" }).catch(() => {});
  };

  const updateProfile = (data: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...data };
    setCurrentUser(updated);
    setManagedUsers((prev) =>
      prev.map((u) => (u.id === updated.id ? { ...u, ...data } : u))
    );
    showToast("Profile updated successfully!");
    void apiRequest<{ user: User }>("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    }).catch(() => {});
  };

  // Stories
  const createStory = (storyData: {
    title: string;
    body: string;
    category: string;
    tags: string[];
    images: string[];
  }) => {
    const newStory: Story = {
      id: `story-${Date.now()}`,
      authorId: currentUser?.id || "user-guest",
      authorName: currentUser?.name || "Maya Chen",
      authorUsername: currentUser?.username || "mayawrites",
      authorAvatar: currentUser?.avatar || DEFAULT_AVATAR,
      isVerified: currentUser?.isVerified,
      category: storyData.category.toUpperCase(),
      title: storyData.title,
      body: storyData.body,
      images: storyData.images,
      tags: storyData.tags.map((t) => (t.startsWith("#") ? t : `#${t}`)),
      likesCount: 1,
      likedByMe: true,
      savedByMe: false,
      commentsCount: 0,
      sharesCount: 0,
      createdAt: new Date().toISOString(),
      timeAgo: "Just now",
    };

    setStories((prev) => [newStory, ...prev]);
    if (currentUser) {
      setCurrentUser((prev) => (prev ? { ...prev, storiesCount: prev.storiesCount + 1 } : null));
    }
    showToast("Story published to Tellora!");
    void apiRequest<{ story: Story }>("/api/stories", {
      method: "POST",
      body: JSON.stringify(storyData),
    })
      .then((res) => {
        if (res.story) {
          setStories((prev) => [
            res.story,
            ...prev.filter((s) => s.id !== newStory.id && s.id !== res.story.id),
          ]);
        }
      })
      .catch(() => {});
    return newStory;
  };

  const updateStory = (id: string, updates: Partial<Story>) => {
    setStories((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    showToast("Story updated!");
    void apiRequest(`/api/stories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }).catch(() => {});
  };

  const deleteStory = (id: string) => {
    setStories((prev) => prev.filter((s) => s.id !== id));
    if (currentUser) {
      setCurrentUser((prev) => (prev ? { ...prev, storiesCount: Math.max(0, prev.storiesCount - 1) } : null));
    }
    showToast("Story deleted.", "info");
    void apiRequest(`/api/stories/${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
  };

  const toggleLike = (id: string) => {
    setStories((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const nextLiked = !s.likedByMe;
          return {
            ...s,
            likedByMe: nextLiked,
            likesCount: nextLiked ? s.likesCount + 1 : Math.max(0, s.likesCount - 1),
          };
        }
        return s;
      })
    );
    void apiRequest(`/api/stories/${encodeURIComponent(id)}/like`, { method: "POST" }).catch(() => {});
  };

  const toggleSave = (id: string) => {
    setStories((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const nextSaved = !s.savedByMe;
          showToast(nextSaved ? "Saved to your bookmarks" : "Removed from bookmarks", "info");
          return {
            ...s,
            savedByMe: nextSaved,
          };
        }
        return s;
      })
    );
    void apiRequest(`/api/stories/${encodeURIComponent(id)}/save`, { method: "POST" }).catch(() => {});
  };

  // Comments
  const addComment = (storyId: string, content: string) => {
    if (!content.trim()) return;
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      storyId,
      userId: currentUser?.id || "user-guest",
      userName: currentUser?.name || "Maya Chen",
      userUsername: currentUser?.username || "mayawrites",
      userAvatar: currentUser?.avatar || DEFAULT_AVATAR,
      content: content.trim(),
      createdAt: "Just now",
      likesCount: 0,
    };

    setComments((prev) => ({
      ...prev,
      [storyId]: [...(prev[storyId] || []), newComment],
    }));

    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, commentsCount: s.commentsCount + 1 } : s))
    );
    showToast("Comment posted!");
    void apiRequest(`/api/stories/${encodeURIComponent(storyId)}/comments`, {
      method: "POST",
      body: JSON.stringify({ content: content.trim() }),
    }).catch(() => {});
  };

  // Drafts
  const saveDraft = (draft: {
    id?: string;
    title: string;
    body: string;
    category: string;
    tags: string[];
    images: string[];
  }) => {
    const draftId = draft.id || `draft-${Date.now()}`;
    const draftItem: Story = {
      id: draftId,
      authorId: currentUser?.id || "user-guest",
      authorName: currentUser?.name || "Maya Chen",
      authorUsername: currentUser?.username || "mayawrites",
      authorAvatar: currentUser?.avatar || DEFAULT_AVATAR,
      isVerified: currentUser?.isVerified,
      category: draft.category.toUpperCase(),
      title: draft.title || "Untitled Draft",
      body: draft.body,
      images: draft.images,
      tags: draft.tags,
      likesCount: 0,
      likedByMe: false,
      savedByMe: false,
      commentsCount: 0,
      sharesCount: 0,
      createdAt: new Date().toISOString(),
      timeAgo: "Draft",
      isDraft: true,
    };

    setDrafts((prev) => {
      const exists = prev.some((d) => d.id === draftId);
      if (exists) {
        return prev.map((d) => (d.id === draftId ? draftItem : d));
      }
      return [draftItem, ...prev];
    });
    showToast("Draft saved.");
    void apiRequest("/api/drafts", {
      method: "POST",
      body: JSON.stringify({ ...draft, id: draftId }),
    }).catch(() => {});
  };

  const deleteDraft = (draftId: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
    showToast("Draft discarded.", "info");
    void apiRequest(`/api/drafts/${encodeURIComponent(draftId)}`, { method: "DELETE" }).catch(() => {});
  };

  const publishDraft = (draftId: string) => {
    const draft = drafts.find((d) => d.id === draftId);
    if (!draft) return;
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
    createStory({
      title: draft.title,
      body: draft.body,
      category: draft.category,
      tags: draft.tags,
      images: draft.images,
    });
    void apiRequest(`/api/drafts/${encodeURIComponent(draftId)}`, { method: "DELETE" }).catch(() => {});
  };

  // Messaging
  const sendMessage = (conversationId: string, text: string) => {
    if (!text.trim()) return;
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: "current-user",
      text: text.trim(),
      timestamp: "Just now",
      isRead: true,
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === conversationId) {
          return {
            ...c,
            lastMessage: text.trim(),
            lastMessageTime: "Just now",
            messages: [...c.messages, newMsg],
          };
        }
        return c;
      })
    );
    void apiRequest(`/api/conversations/${encodeURIComponent(conversationId)}/messages`, {
      method: "POST",
      body: JSON.stringify({ id: newMsg.id, text: newMsg.text, senderId: "current-user" }),
    }).catch(() => {});

    // Simulate smart auto-reply after 1.8 seconds
    const conv = conversations.find((c) => c.id === conversationId);
    if (conv) {
      setTimeout(() => {
        const replies = [
          "I really appreciate you sharing that with me.",
          "That perspective is so unique. Tell me more about it!",
          "I was thinking the exact same thing when reading your story.",
          "Let's definitely catch up more about this soon!",
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        const replyMsg: Message = {
          id: `reply-${Date.now()}`,
          conversationId,
          senderId: conv.participant.id,
          text: randomReply,
          timestamp: "Just now",
          isRead: false,
        };

        setConversations((latest) =>
          latest.map((item) => {
            if (item.id === conversationId) {
              return {
                ...item,
                lastMessage: randomReply,
                lastMessageTime: "Just now",
                unreadCount: item.id === activeConversationId ? item.unreadCount : item.unreadCount + 1,
                messages: [...item.messages, replyMsg],
              };
            }
            return item;
          })
        );
        void apiRequest(`/api/conversations/${encodeURIComponent(conversationId)}/messages`, {
          method: "POST",
          body: JSON.stringify({
            id: replyMsg.id,
            text: randomReply,
            senderId: conv.participant.id,
          }),
        }).catch(() => {});
      }, 1800);
    }
  };

  const editMessage = (conversationId: string, messageId: string, newText: string) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === conversationId) {
          return {
            ...c,
            messages: c.messages.map((m) => (m.id === messageId ? { ...m, text: newText, edited: true } : m)),
          };
        }
        return c;
      })
    );
    showToast("Message updated");
    void apiRequest(`/api/messages/${encodeURIComponent(messageId)}`, {
      method: "PATCH",
      body: JSON.stringify({ text: newText }),
    }).catch(() => {});
  };

  const deleteMessage = (conversationId: string, messageId: string) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === conversationId) {
          return {
            ...c,
            messages: c.messages.filter((m) => m.id !== messageId),
          };
        }
        return c;
      })
    );
    showToast("Message deleted", "info");
    void apiRequest(`/api/messages/${encodeURIComponent(messageId)}`, { method: "DELETE" }).catch(() => {});
  };

  const markConversationUnread = (conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: Math.max(1, c.unreadCount + 1) } : c))
    );
    showToast("Marked as unread", "info");
    void apiRequest(`/api/conversations/${encodeURIComponent(conversationId)}/unread`, {
      method: "POST",
    }).catch(() => {});
  };

  const startConversationWith = (targetUser: User): string => {
    if (!targetUser) return "conv-aisha";
    const existing = conversations.find((c) => c.participant?.id === targetUser.id);
    if (existing) {
      setActiveConversationId(existing.id);
      return existing.id;
    }

    const newConvId = `conv-${targetUser.username || Date.now()}`;
    const newConv: Conversation = {
      id: newConvId,
      participant: {
        id: targetUser.id || `user-${Date.now()}`,
        name: targetUser.name || "Storyteller",
        username: targetUser.username || "writer",
        avatar: targetUser.avatar || DEFAULT_AVATAR,
        isOnline: true,
      },
      lastMessage: "Conversation started",
      lastMessageTime: "Just now",
      unreadCount: 0,
      messages: [
        {
          id: `init-${Date.now()}`,
          conversationId: newConvId,
          senderId: targetUser.id || "user-guest",
          text: `Hi ${currentUser?.name || "there"}! I'm glad we connected on Tellora.`,
          timestamp: "Just now",
          isRead: true,
        },
      ],
    };

    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newConvId);
    void apiRequest("/api/conversations/start", {
      method: "POST",
      body: JSON.stringify({ user: targetUser }),
    }).catch(() => {});
    return newConvId;
  };

  // Notifications
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    void apiRequest(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "POST" }).catch(() => {});
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast("All notifications marked as read");
    void apiRequest("/api/notifications/read-all", { method: "POST" }).catch(() => {});
  };

  // Follows
  const toggleFollow = (userId: string) => {
    setFollowingUserIds((prev) => {
      const isFollowed = prev.includes(userId);
      if (isFollowed) {
        showToast("Unfollowed user", "info");
        return prev.filter((id) => id !== userId);
      } else {
        showToast("Following user!");
        return [...prev, userId];
      }
    });
    void apiRequest("/api/follows/toggle", {
      method: "POST",
      body: JSON.stringify({ userId }),
    }).catch(() => {});
  };

  const isFollowing = (userId: string) => followingUserIds.includes(userId);

  const unreadMessagesCount = conversations.reduce((acc, c) => acc + c.unreadCount, 0);
  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  // Admin & Website Management Helpers
  const appendAdminLog = (
    action: string,
    target: string,
    tone: AdminLogEntry["tone"] = "info"
  ) => {
    const entry: AdminLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      target,
      actor: currentUser?.name ? `${currentUser.name} (Admin)` : "Admin Console",
      timestamp: "Just now",
      tone,
    };
    setAdminLogs((prev) => [entry, ...prev].slice(0, 25));
  };

  const updateSiteConfig = (updates: Partial<SiteConfig>) => {
    setSiteConfig((prev) => ({ ...prev, ...updates }));
    const changedKeys = Object.keys(updates).join(", ");
    appendAdminLog("Updated site settings", changedKeys || "Configuration", "info");
    showToast("Website configuration saved");
    void apiRequest("/api/admin/site-config", {
      method: "PATCH",
      body: JSON.stringify(updates),
    }).catch(() => {});
  };

  const toggleStoryFeatured = (storyId: string) => {
    const target = stories.find((s) => s.id === storyId);
    const nextFeatured = !target?.isFeatured;
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, isFeatured: nextFeatured } : s))
    );
    if (target) {
      appendAdminLog(
        nextFeatured ? "Featured story" : "Unfeatured story",
        target.title,
        nextFeatured ? "success" : "info"
      );
    }
    showToast(nextFeatured ? "Story pinned as featured" : "Story removed from featured", "info");
    void apiRequest(`/api/admin/stories/${encodeURIComponent(storyId)}/feature`, {
      method: "POST",
    }).catch(() => {});
  };

  const toggleStoryVisibility = (storyId: string) => {
    const target = stories.find((s) => s.id === storyId);
    const nextStatus = target?.status === "hidden" ? "published" : "hidden";
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, status: nextStatus } : s))
    );
    if (target) {
      appendAdminLog(
        nextStatus === "hidden" ? "Hid story from feed" : "Restored story to feed",
        target.title,
        nextStatus === "hidden" ? "warning" : "success"
      );
    }
    showToast(
      nextStatus === "hidden" ? "Story hidden from public website" : "Story is live again",
      "info"
    );
    void apiRequest(`/api/admin/stories/${encodeURIComponent(storyId)}/visibility`, {
      method: "POST",
    }).catch(() => {});
  };

  const toggleUserVerified = (userId: string) => {
    const target = managedUsers.find((u) => u.id === userId);
    const nextVerified = !target?.isVerified;
    setManagedUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isVerified: nextVerified } : u))
    );
    setStories((prev) =>
      prev.map((s) => (s.authorId === userId ? { ...s, isVerified: nextVerified } : s))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, isVerified: nextVerified } : null));
    }
    if (target) {
      appendAdminLog(
        nextVerified ? "Verified creator" : "Removed verification",
        `@${target.username}`,
        "success"
      );
    }
    showToast(nextVerified ? "Creator verified" : "Verification removed", "info");
    void apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/verify`, {
      method: "POST",
    }).catch(() => {});
  };

  const toggleUserSuspended = (userId: string) => {
    const target = managedUsers.find((u) => u.id === userId);
    const nextStatus = target?.status === "suspended" ? "active" : "suspended";
    setManagedUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
    );
    if (target) {
      appendAdminLog(
        nextStatus === "suspended" ? "Suspended user" : "Restored user",
        `@${target.username}`,
        nextStatus === "suspended" ? "danger" : "success"
      );
    }
    showToast(
      nextStatus === "suspended" ? "User account suspended" : "User account restored",
      "info"
    );
    void apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/suspend`, {
      method: "POST",
    }).catch(() => {});
  };

  const updateUserRole = (userId: string, role: "admin" | "moderator" | "creator") => {
    const target = managedUsers.find((u) => u.id === userId);
    setManagedUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    if (target) {
      appendAdminLog(`Changed role to ${role}`, `@${target.username}`, "info");
    }
    showToast(`Role updated to ${role}`);
    void apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }).catch(() => {});
  };

  const adminAddUser = (userData: {
    name: string;
    username: string;
    email: string;
    role: "admin" | "moderator" | "creator";
    bio?: string;
  }) => {
    const cleanHandle = userData.username.replace(/^@/, "");
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: userData.name.trim(),
      username: cleanHandle,
      email: userData.email.trim(),
      avatar: DEFAULT_AVATAR,
      bio: userData.bio?.trim() || "Storyteller on Tellora.",
      coverQuote: "“Every person has a story. Every story matters.”",
      followersCount: 0,
      followingCount: 0,
      storiesCount: 0,
      likesCount: 0,
      isVerified: userData.role !== "creator",
      joinedDate: "Today",
      role: userData.role,
      status: "active",
    };
    setManagedUsers((prev) => [newUser, ...prev]);
    appendAdminLog("Created new user", `@${cleanHandle} (${userData.role})`, "success");
    showToast(`Added @${cleanHandle} to Tellora`);
    void apiRequest<{ user: User }>("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(userData),
    })
      .then((res) => {
        if (res.user) {
          setManagedUsers((prev) => [
            res.user,
            ...prev.filter((u) => u.id !== newUser.id && u.id !== res.user.id),
          ]);
        }
      })
      .catch(() => {});
  };

  const submitReport = (story: Story, reason = "Community guidelines review requested") => {
    const reportedBy = currentUser?.username ? `@${currentUser.username}` : "@visitor";
    const newReport: ContentReport = {
      id: `rep-${Date.now()}`,
      storyId: story.id,
      storyTitle: story.title,
      authorName: story.authorName,
      reportedBy,
      reason,
      status: "pending",
      createdAt: "Just now",
    };
    setReports((prev) => [newReport, ...prev]);
    appendAdminLog("New story report submitted", story.title, "warning");
    showToast("Report submitted to Tellora moderation.", "info");
    void apiRequest<{ report: ContentReport }>("/api/reports", {
      method: "POST",
      body: JSON.stringify({
        storyId: story.id,
        storyTitle: story.title,
        authorName: story.authorName,
        reportedBy,
        reason,
      }),
    }).catch(() => {});
  };

  const resolveReport = (
    reportId: string,
    resolution: "resolved" | "dismissed",
    action?: "hide" | "delete"
  ) => {
    const report = reports.find((r) => r.id === reportId);
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: resolution } : r))
    );
    if (report && action === "hide") {
      setStories((prev) =>
        prev.map((s) => (s.id === report.storyId ? { ...s, status: "hidden" } : s))
      );
      appendAdminLog("Hid reported story", report.storyTitle, "warning");
    } else if (report && action === "delete") {
      setStories((prev) => prev.filter((s) => s.id !== report.storyId));
      appendAdminLog("Deleted reported story", report.storyTitle, "danger");
    } else if (report) {
      appendAdminLog(
        resolution === "resolved" ? "Resolved report" : "Dismissed report",
        report.storyTitle,
        "info"
      );
    }
    showToast(
      resolution === "resolved" ? "Moderation report resolved" : "Report dismissed",
      "info"
    );
    void apiRequest(`/api/admin/reports/${encodeURIComponent(reportId)}`, {
      method: "PATCH",
      body: JSON.stringify({ resolution, action }),
    }).catch(() => {});
  };

  const addTrendingTag = (rawTag: string, count = "New topic") => {
    const formatted = rawTag.trim().startsWith("#") ? rawTag.trim() : `#${rawTag.trim()}`;
    if (formatted.length < 2) return;
    setTrendingTags((prev) => {
      if (prev.some((t) => t.tag.toLowerCase() === formatted.toLowerCase())) return prev;
      return [{ tag: formatted, count: count.trim() || "Trending" }, ...prev];
    });
    appendAdminLog("Added trending hashtag", formatted, "success");
    showToast(`Added ${formatted} to Trending`);
    void apiRequest("/api/admin/trending-tags", {
      method: "POST",
      body: JSON.stringify({ tag: formatted, count }),
    }).catch(() => {});
  };

  const removeTrendingTag = (tag: string) => {
    setTrendingTags((prev) => prev.filter((t) => t.tag !== tag));
    appendAdminLog("Removed trending hashtag", tag, "info");
    showToast(`Removed ${tag}`, "info");
    void apiRequest(`/api/admin/trending-tags/${encodeURIComponent(tag)}`, {
      method: "DELETE",
    }).catch(() => {});
  };

  return (
    <TelloraContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        login,
        signup,
        logout,
        updateProfile,

        stories,
        createStory,
        updateStory,
        deleteStory,
        toggleLike,
        toggleSave,

        comments,
        addComment,

        drafts,
        saveDraft,
        deleteDraft,
        publishDraft,

        conversations,
        activeConversationId,
        setActiveConversationId,
        sendMessage,
        editMessage,
        deleteMessage,
        markConversationUnread,
        startConversationWith,

        notifications,
        markNotificationRead,
        markAllNotificationsRead,

        followingUserIds,
        toggleFollow,
        isFollowing,

        searchQuery,
        setSearchQuery,
        selectedTag,
        setSelectedTag,
        selectedCategory,
        setSelectedCategory,

        unreadMessagesCount,
        unreadNotificationsCount,

        toasts,
        showToast,

        backendConnected,
        refreshFromBackend,
        managedUsers,
        siteConfig,
        reports,
        trendingTags,
        adminLogs,
        updateSiteConfig,
        toggleStoryFeatured,
        toggleStoryVisibility,
        toggleUserVerified,
        toggleUserSuspended,
        updateUserRole,
        adminAddUser,
        submitReport,
        resolveReport,
        addTrendingTag,
        removeTrendingTag,
      }}
    >
      {children}
    </TelloraContext.Provider>
  );
}

export function useTellora() {
  const ctx = useContext(TelloraContext);
  if (!ctx) throw new Error("useTellora must be used within TelloraProvider");
  return ctx;
}
