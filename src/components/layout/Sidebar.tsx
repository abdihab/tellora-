import React from "react";
import { Page, IconName } from "../../types";
import { useTellora } from "../../context/TelloraContext";
import { Logo } from "../common/Logo";
import { Icon } from "../common/Icon";
import { DEFAULT_AVATAR } from "../../data/mockData";

const navItems: { id: Page; label: string; icon: IconName }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "explore", label: "Explore", icon: "explore" },
  { id: "create", label: "Create Story", icon: "create" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
  { id: "messages", label: "Messages", icon: "messages" },
  { id: "profile", label: "Profile", icon: "profile" },
];

export function Sidebar({
  page,
  onNavigate,
  onOpenCreate,
}: {
  page: Page;
  onNavigate: (page: Page) => void;
  onOpenCreate?: () => void;
}) {
  const { currentUser, unreadNotificationsCount, unreadMessagesCount, logout } = useTellora();

  return (
    <aside className="sidebar">
      <div className="flex items-center justify-between mb-2">
        <Logo size="md" onClick={() => onNavigate("home")} />
      </div>

      <nav className="main-nav" aria-label="Main navigation">
        {navItems.map((item) => {
          const isNotif = item.id === "notifications" && unreadNotificationsCount > 0;
          const isMsg = item.id === "messages" && unreadMessagesCount > 0;

          return (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => {
                if (item.id === "create" && onOpenCreate) {
                  onOpenCreate();
                } else {
                  onNavigate(item.id);
                }
              }}
            >
              <span className="nav-icon relative">
                <Icon name={item.icon} />
                {isNotif && <i className="notice-dot" />}
                {isMsg && (
                  <span className="absolute -top-1 -right-2 px-1.5 py-0.2 bg-[#6e7dff] text-white text-[10px] font-bold rounded-full">
                    {unreadMessagesCount}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          className={`nav-item ${page === "settings" ? "active" : ""}`}
          onClick={() => onNavigate("settings")}
        >
          <span className="nav-icon">
            <Icon name="settings" />
          </span>
          <span>Settings</span>
        </button>

        {currentUser ? (
          <div className="flex items-center justify-between p-2 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[var(--line)]">
            <button
              className="flex items-center gap-2.5 flex-1 text-left overflow-hidden cursor-pointer"
              onClick={() => onNavigate("profile")}
            >
              <img
                src={currentUser?.avatar || DEFAULT_AVATAR}
                alt={currentUser?.name || "User"}
                className="w-9 h-9 rounded-full object-cover flex-shrink-0 ring-1 ring-[var(--line-bright)]"
              />
              <span className="overflow-hidden">
                <strong className="block text-xs font-semibold text-white truncate">
                  {currentUser?.name || "User"}
                </strong>
                <small className="block text-[11px] text-[var(--muted)] truncate">
                  @{currentUser?.username || "user"}
                </small>
              </span>
            </button>
            <button
              className="text-[var(--muted)] hover:text-red-400 p-1.5 transition-colors cursor-pointer"
              onClick={logout}
              title="Log out"
            >
              <Icon name="arrow" size={15} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 w-full">
            <button
              className="secondary-button w-full justify-center !text-xs !py-2.5 cursor-pointer"
              onClick={() => onNavigate("signin")}
            >
              Sign In
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
