import React from "react";
import { Page } from "../../types";
import { useTellora } from "../../context/TelloraContext";
import { Logo } from "../common/Logo";
import { Icon } from "../common/Icon";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function MobileHeader({
  onNavigate,
}: {
  onNavigate: (page: Page) => void;
}) {
  const { currentUser } = useTellora();

  return (
    <header className="mobile-header">
      <Logo size="sm" onClick={() => onNavigate("home")} />
      <div className="flex items-center gap-1.5">
        <button
          className="icon-button"
          onClick={() => onNavigate("explore")}
          aria-label="Search"
        >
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
          <img
            src={currentUser?.avatar || DEFAULT_AVATAR}
            alt="Your profile"
          />
        </button>
      </div>
    </header>
  );
}

export function MobileNav({
  page,
  onNavigate,
}: {
  page: Page;
  onNavigate: (page: Page) => void;
}) {
  const { unreadNotificationsCount, unreadMessagesCount } = useTellora();

  const mobileItems: { id: Page; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "explore", label: "Explore" },
    { id: "create", label: "Create" },
    { id: "notifications", label: "Notifications" },
    { id: "messages", label: "Messages" },
  ];

  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {mobileItems.map((item) => {
        const isNotif = item.id === "notifications" && unreadNotificationsCount > 0;
        const isMsg = item.id === "messages" && unreadMessagesCount > 0;

        return (
          <button
            key={item.id}
            className={`mobile-nav-item ${page === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="relative inline-flex items-center justify-center">
              <Icon name={item.id} size={20} />
              {isNotif && <i className="notice-dot" />}
              {isMsg && (
                <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-[#6e7dff] text-white text-[9px] font-bold rounded-full">
                  {unreadMessagesCount}
                </span>
              )}
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
