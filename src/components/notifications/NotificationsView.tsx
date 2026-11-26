import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { Page, NotificationType } from "../../types";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function NotificationsView({
  onNavigate,
  onOpenAuthor,
}: {
  onNavigate: (page: Page) => void;
  onOpenAuthor?: (authorId: string) => void;
}) {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useTellora();
  const [filter, setFilter] = useState<"all" | NotificationType>("all");

  const filtered = notifications.filter((n) => {
    if (filter === "all") return true;
    return n.type === filter;
  });

  const getIconForType = (type: NotificationType) => {
    switch (type) {
      case "like":
        return "heart";
      case "comment":
        return "comment";
      case "follow":
        return "profile";
      case "message":
        return "messages";
      case "milestone":
        return "spark";
      default:
        return "spark";
    }
  };

  const handleClick = (notif: (typeof notifications)[0]) => {
    markNotificationRead(notif.id);
    if (notif.actorId && onOpenAuthor && notif.type === "follow") {
      onOpenAuthor(notif.actorId);
    } else if (notif.targetPage) {
      onNavigate(notif.targetPage);
    }
  };

  return (
    <main className="standard-page">
      <header className="page-header split">
        <div>
          <span className="eyebrow">STAY CONNECTED</span>
          <h1>Notifications</h1>
        </div>
        <button
          className="text-button cursor-pointer hover:text-white transition-colors"
          onClick={markAllNotificationsRead}
        >
          Mark all as read
        </button>
      </header>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
        {(["all", "like", "comment", "follow"] as const).map((type) => (
          <button
            key={type}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
              filter === type
                ? "bg-[rgba(110,125,255,0.2)] text-white border border-[rgba(134,122,255,0.4)] shadow-[0_0_15px_rgba(110,125,255,0.3)]"
                : "text-[var(--muted)] hover:text-white bg-[rgba(255,255,255,0.03)] border border-[var(--line)]"
            }`}
            onClick={() => setFilter(type)}
          >
            {type === "all" ? "All Activity" : `${type}s`}
          </button>
        ))}
      </div>

      <h4 className="day-label">ACTIVITY FEED</h4>
      <section className="notification-list glass overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-[var(--muted)]">
            <Icon name="notifications" size={32} className="mx-auto mb-2 opacity-40 text-[#a06cff]" />
            <p className="text-sm">No notifications here.</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filtered.map((item, idx) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className={`notification-row ${!item.isRead ? "unread" : ""} transition-all duration-200 hover:bg-[rgba(255,255,255,0.04)] hover:translate-x-1 cursor-pointer`}
                onClick={() => handleClick(item)}
              >
                <div className="notification-avatar">
                  <img src={item.actorAvatar || DEFAULT_AVATAR} alt="" />
                  <span>
                    <Icon name={getIconForType(item.type)} size={12} />
                  </span>
                </div>
                <p className="text-left">
                  <strong>{item.actorName}</strong> {item.text}{" "}
                  {item.storyTitle && <b>“{item.storyTitle}”</b>}
                  <small>{item.time}</small>
                </p>
                <Icon name="arrow" size={17} className="text-[var(--muted)]" />
              </motion.button>
            ))}
          </AnimatePresence>
        )}
      </section>
    </main>
  );
}
