import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Page, Story } from "./types";
import { TelloraProvider, useTellora } from "./context/TelloraContext";
import { Sidebar } from "./components/layout/Sidebar";
import { MobileHeader, MobileNav } from "./components/layout/MobileHeader";
import { HomeFeedView } from "./components/feed/HomeFeedView";
import { ExploreView } from "./components/explore/ExploreView";
import { CreateStoryView } from "./components/create/CreateStoryView";
import { NotificationsView } from "./components/notifications/NotificationsView";
import { MessagesView } from "./components/messages/MessagesView";
import { ProfileView } from "./components/profile/ProfileView";
import { SettingsView } from "./components/settings/SettingsView";
import { LandingPage } from "./components/landing/LandingPage";
import { SignInPage } from "./components/auth/SignInPage";
import { SignUpPage } from "./components/auth/SignUpPage";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { LogoMark } from "./components/common/Logo";
import { Icon } from "./components/common/Icon";
import { ToastContainer } from "./components/common/Toast";
import { Global3DCanvas, CursorSpotlight } from "./components/common/Global3DCanvas";

function isAdminRouteActive(): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return (
    path === "/admin" ||
    path.startsWith("/admin/") ||
    hash === "#admin" ||
    hash === "#/admin" ||
    params.get("admin") === "1"
  );
}

function AppContent() {
  const { siteConfig } = useTellora();

  // FLOW: /admin opens the separate Admin Portal; otherwise starts on 3s splash -> signin -> dashboard
  const [page, setPage] = useState<Page>(() => {
    if (isAdminRouteActive()) return "admin";
    return siteConfig.enableSplashIntro ? "landing" : "signin";
  });
  const [viewingUserId, setViewingUserId] = useState<string | undefined>(undefined);
  const [editingStory, setEditingStory] = useState<Story | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const syncRoute = () => {
      if (isAdminRouteActive()) {
        setPage("admin");
      }
    };
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  const handleNavigate = (targetPage: Page) => {
    setViewingUserId(undefined);
    setPage(targetPage);
    try {
      if (targetPage === "admin" && !isAdminRouteActive()) {
        window.history.pushState({}, "", "/admin");
      } else if (targetPage !== "admin" && isAdminRouteActive()) {
        window.history.pushState({}, "", "/");
      }
    } catch {
      // Ignore history errors in sandboxed iframes
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenAuthor = (authorId: string) => {
    setViewingUserId(authorId);
    setPage("profile");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEditStory = (story: Story) => {
    setEditingStory(story);
    setPage("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchFromLanding = (query: string) => {
    setSearchQuery(query);
    handleNavigate("signin");
  };

  // SEPARATE ADMIN WEBSITE PORTAL (/admin)
  if (page === "admin") {
    return (
      <>
        <AdminDashboard onExitToSite={(target) => handleNavigate(target || "home")} />
        <ToastContainer />
      </>
    );
  }

  // MAINTENANCE MODE GATE (Managed live from Admin Portal)
  if (siteConfig.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#07090f] text-white flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
        <Global3DCanvas />
        <div className="glass rounded-3xl p-8 sm:p-10 max-w-md w-full relative z-10 border border-[rgba(160,108,255,0.28)]">
          <div className="flex justify-center mb-4">
            <LogoMark size={48} />
          </div>
          <span className="eyebrow">SCHEDULED MAINTENANCE</span>
          <h1 className="text-3xl font-serif text-white mb-3">{siteConfig.siteName} is updating</h1>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            {siteConfig.maintenanceMessage}
          </p>
        </div>
        <ToastContainer />
      </div>
    );
  }

  // 3D LANDING SCREEN — Displays the Tellora badge + wordmark for 3 seconds then goes to Login
  if (page === "landing") {
    return (
      <div className="relative min-h-screen bg-[#07080c] overflow-hidden">
        <LandingPage
          onEnterApp={(target) => {
            handleNavigate(target || "signin");
          }}
          onSearch={handleSearchFromLanding}
        />
        <ToastContainer />
      </div>
    );
  }

  // Sign In Page (if user chooses to sign in or switch account)
  if (page === "signin") {
    return (
      <div className="relative min-h-screen bg-[var(--bg)] overflow-hidden">
        <Global3DCanvas />
        <CursorSpotlight />
        <SignInPage onNavigate={handleNavigate} searchQuery={searchQuery} />
        <ToastContainer />
      </div>
    );
  }

  // Sign Up Page
  if (page === "signup") {
    return (
      <div className="relative min-h-screen bg-[var(--bg)] overflow-hidden">
        <Global3DCanvas />
        <CursorSpotlight />
        <SignUpPage onNavigate={handleNavigate} />
        <ToastContainer />
      </div>
    );
  }

  // PRIMARY TELLORA 3D DASHBOARD EXPERIENCE — Opens directly on website load
  return (
    <div className="app-shell relative">
      {/* Global 3D Interactive WebGL Starfield & Orbiting Rings */}
      <Global3DCanvas />

      {/* Dynamic Cursor Spotlight Effect */}
      <CursorSpotlight />

      {/* Ambient gradient glows */}
      <div className="ambient ambient-one pointer-events-none" />
      <div className="ambient ambient-two pointer-events-none" />

      {/* Desktop Navigation Sidebar with Tellora [Knot Badge] tellora */}
      <Sidebar
        page={page}
        onNavigate={handleNavigate}
        onOpenCreate={() => {
          setEditingStory(undefined);
          handleNavigate("create");
        }}
      />

      {/* Mobile Top Header */}
      <MobileHeader onNavigate={handleNavigate} />

      {/* Live Site-Wide Announcement Banner (Controlled from Admin Portal) */}
      {siteConfig.announcementEnabled && siteConfig.announcementText && (
        <div
          className={`lg:ml-[250px] relative z-20 px-4 py-2.5 text-xs font-medium flex items-center justify-center gap-2 border-b ${
            siteConfig.announcementTone === "warning"
              ? "bg-amber-500/15 border-amber-400/30 text-amber-200"
              : siteConfig.announcementTone === "info"
              ? "bg-[rgba(107,216,230,0.14)] border-[rgba(107,216,230,0.3)] text-[#c3f6fc]"
              : "bg-gradient-to-r from-[rgba(110,125,255,0.22)] via-[rgba(160,108,255,0.22)] to-[rgba(107,216,230,0.18)] border-[rgba(160,108,255,0.32)] text-white"
          }`}
        >
          <Icon name="spark" size={14} className="shrink-0 text-[#c8a8ff]" />
          <span className="truncate">{siteConfig.announcementText}</span>
        </div>
      )}

      {/* Main Content Shell with Smooth 3D Spatial Page Transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={page + (viewingUserId || "")}
          initial={{ opacity: 0, y: 12, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.99 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={`content-shell page-${page} relative z-10`}
        >
          {page === "home" && (
            <HomeFeedView
              onNavigate={handleNavigate}
              onOpenAuthor={handleOpenAuthor}
              onEditStory={handleEditStory}
            />
          )}

          {page === "explore" && (
            <ExploreView
              onNavigate={handleNavigate}
              onOpenAuthor={handleOpenAuthor}
            />
          )}

          {page === "create" && (
            <CreateStoryView
              storyToEdit={editingStory}
              onDone={() => {
                setEditingStory(undefined);
                handleNavigate("home");
              }}
            />
          )}

          {page === "notifications" && (
            <NotificationsView
              onNavigate={handleNavigate}
              onOpenAuthor={handleOpenAuthor}
            />
          )}

          {page === "messages" && (
            <MessagesView
              onOpenProfile={handleOpenAuthor}
              onOpenUser={handleOpenAuthor}
              onNavigate={handleNavigate}
            />
          )}

          {page === "profile" && (
            <ProfileView
              userId={viewingUserId}
              onOpenCreate={() => {
                setEditingStory(undefined);
                handleNavigate("create");
              }}
              onEditStory={handleEditStory}
              onOpenAuthor={handleOpenAuthor}
              onBack={() => handleNavigate("home")}
            />
          )}

          {page === "settings" && (
            <SettingsView
              onNavigate={handleNavigate}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar */}
      <MobileNav page={page} onNavigate={handleNavigate} />

      {/* Interactive Notification Toasts */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <TelloraProvider>
      <AppContent />
    </TelloraProvider>
  );
}
