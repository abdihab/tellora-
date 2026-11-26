-- Tellora Supabase PostgreSQL Schema
-- Run this script in your Supabase Dashboard -> SQL Editor

create table if not exists public.users (
  id text primary key,
  name text not null,
  username text unique not null,
  email text unique not null,
  password_hash text not null default '',
  avatar text not null default '',
  bio text not null default '',
  cover_quote text not null default '',
  followers_count integer not null default 0,
  following_count integer not null default 0,
  stories_count integer not null default 0,
  likes_count integer not null default 0,
  is_verified boolean not null default false,
  joined_date text not null default 'Today',
  role text not null default 'creator',
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  token text primary key,
  user_id text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id text primary key,
  author_id text not null,
  author_name text not null,
  author_username text not null,
  author_avatar text not null default '',
  is_verified boolean not null default false,
  category text not null,
  title text not null,
  body text not null,
  images_json text not null default '[]',
  tags_json text not null default '[]',
  likes_count integer not null default 0,
  liked_by_me boolean not null default false,
  saved_by_me boolean not null default false,
  comments_count integer not null default 0,
  shares_count integer not null default 0,
  created_at text not null,
  time_ago text not null default 'Just now',
  is_draft boolean not null default false,
  status text not null default 'published',
  is_featured boolean not null default false
);

create table if not exists public.comments (
  id text primary key,
  story_id text not null references public.stories(id) on delete cascade,
  user_id text not null,
  user_name text not null,
  user_username text not null,
  user_avatar text not null default '',
  content text not null,
  created_at text not null,
  likes_count integer not null default 0
);

create table if not exists public.conversations (
  id text primary key,
  participant_id text not null,
  participant_name text not null,
  participant_username text not null,
  participant_avatar text not null default '',
  participant_online boolean not null default true,
  last_message text not null default '',
  last_message_time text not null default 'Just now',
  unread_count integer not null default 0
);

create table if not exists public.messages (
  id text primary key,
  conversation_id text not null references public.conversations(id) on delete cascade,
  sender_id text not null,
  text text not null,
  timestamp text not null,
  is_read boolean not null default true,
  edited boolean not null default false,
  seq bigserial
);

create table if not exists public.notifications (
  id text primary key,
  type text not null,
  actor_id text,
  actor_name text not null,
  actor_avatar text not null default '',
  text text not null,
  story_title text,
  time text not null,
  is_read boolean not null default false,
  target_page text
);

create table if not exists public.follows (
  follower_id text not null,
  following_id text not null,
  primary key (follower_id, following_id)
);

create table if not exists public.reports (
  id text primary key,
  story_id text not null,
  story_title text not null,
  author_name text not null,
  reported_by text not null,
  reason text not null,
  status text not null default 'pending',
  created_at text not null
);

create table if not exists public.trending_tags (
  tag text primary key,
  count_label text not null,
  sort_order integer not null default 0
);

create table if not exists public.site_config (
  id integer primary key check (id = 1),
  site_name text not null,
  tagline text not null,
  maintenance_mode boolean not null default false,
  maintenance_message text not null,
  allow_signups boolean not null default true,
  enable_splash_intro boolean not null default true,
  announcement_enabled boolean not null default false,
  announcement_text text not null,
  announcement_tone text not null default 'spark'
);

create table if not exists public.admin_logs (
  id text primary key,
  action text not null,
  target text not null,
  actor text not null,
  timestamp text not null,
  tone text not null default 'info',
  seq bigserial
);

