export type Page =
  | "landing"
  | "signin"
  | "signup"
  | "home"
  | "explore"
  | "create"
  | "notifications"
  | "messages"
  | "profile"
  | "settings"
  | "admin";

export type IconName =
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
  | "settings"
  | "lock"
  | "globe"
  | "users"
  | "trash"
  | "edit"
  | "plus"
  | "eye"
  | "eye-off"
  | "shield"
  | "bar-chart"
  | "flag"
  | "sliders"
  | "external"
  | "refresh"
  | "database";

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  coverQuote?: string;
  followersCount: number;
  followingCount: number;
  storiesCount: number;
  likesCount: number;
  isVerified?: boolean;
  joinedDate?: string;
  role?: "admin" | "moderator" | "creator";
  status?: "active" | "suspended";
}

export interface Story {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  isVerified?: boolean;
  category: string;
  title: string;
  body: string;
  images: string[];
  tags: string[];
  likesCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
  commentsCount: number;
  sharesCount: number;
  createdAt: string;
  timeAgo: string;
  isDraft?: boolean;
  status?: "published" | "hidden";
  isFeatured?: boolean;
}

export interface Comment {
  id: string;
  storyId: string;
  userId: string;
  userName: string;
  userUsername: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  likesCount: number;
  likedByMe?: boolean;
}

export type NotificationType = "like" | "comment" | "follow" | "message" | "milestone";

export interface AppNotification {
  id: string;
  type: NotificationType;
  actorId?: string;
  actorName: string;
  actorAvatar: string;
  text: string;
  storyTitle?: string;
  time: string;
  isRead: boolean;
  targetPage?: Page;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  edited?: boolean;
}

export interface Conversation {
  id: string;
  participant: {
    id: string;
    name: string;
    username: string;
    avatar: string;
    isOnline: boolean;
  };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: Message[];
}

export interface TrendingTag {
  tag: string;
  count: string;
}

export interface ContentReport {
  id: string;
  storyId: string;
  storyTitle: string;
  authorName: string;
  reportedBy: string;
  reason: string;
  status: "pending" | "resolved" | "dismissed";
  createdAt: string;
}

export interface SiteConfig {
  siteName: string;
  tagline: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  allowSignups: boolean;
  enableSplashIntro: boolean;
  announcementEnabled: boolean;
  announcementText: string;
  announcementTone: "info" | "spark" | "warning";
}

export interface AdminLogEntry {
  id: string;
  action: string;
  target: string;
  actor: string;
  timestamp: string;
  tone: "info" | "success" | "warning" | "danger";
}
