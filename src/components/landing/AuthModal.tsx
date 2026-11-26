import React, { useState } from "react";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";

export function AuthModal({
  isOpen,
  onClose,
  initialMode = "login",
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "login" | "signup";
  onSuccess?: () => void;
}) {
  const { login, signup } = useTellora();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");

  // Signup fields
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160"
  );
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!emailOrUsername.trim() || !password) {
      setError("Please enter your email/username and password");
      return;
    }
    const result = await login(emailOrUsername, password);
    if (!result.ok) {
      setError(result.error || "Invalid credentials");
      return;
    }
    onSuccess?.();
    onClose();
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !email.trim()) {
      setError("Please fill in all required fields");
      return;
    }
    signup({
      name,
      username,
      email,
      bio,
      avatar: selectedAvatar,
    });
    onSuccess?.();
    onClose();
  };

  const avatarPresets = [
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=faces&fit=crop&w=160&h=160",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=faces&fit=crop&w=160&h=160",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?crop=faces&fit=crop&w=160&h=160",
  ];

  return (
    <div className="settings-dialog-backdrop" onClick={onClose}>
      <div
        className="settings-dialog glass !max-w-[480px] !w-[94%] p-6 sm:p-8"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="dialog-close" onClick={onClose} aria-label="Close modal">
          <Icon name="close" size={18} />
        </button>

        <div className="flex items-center justify-center gap-2 mb-6">
          <button
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              mode === "login"
                ? "bg-[rgba(110,125,255,0.2)] text-white border border-[rgba(134,122,255,0.4)]"
                : "text-[var(--muted)] hover:text-white"
            }`}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Sign In
          </button>
          <button
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              mode === "signup"
                ? "bg-[rgba(110,125,255,0.2)] text-white border border-[rgba(134,122,255,0.4)]"
                : "text-[var(--muted)] hover:text-white"
            }`}
            onClick={() => {
              setMode("signup");
              setError("");
            }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[rgba(239,68,68,0.15)] border border-[rgba(239,68,68,0.3)] text-red-300 text-xs text-center">
            {error}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <span className="eyebrow block mb-1">WELCOME BACK</span>
              <h2 className="text-2xl font-bold font-serif text-white">Sign in to Tellora</h2>
              <p className="text-sm text-[var(--muted)] mt-1">
                Enter your credentials to continue to Tellora.
              </p>
            </div>

            <label className="block text-left">
              <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                Email or Username
              </span>
              <input
                className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-4 py-3 text-white text-sm focus:border-[var(--blue)] focus:outline-none transition-colors"
                placeholder="mayawrites or maya@tellora.com"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
              />
            </label>

            <label className="block text-left">
              <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                Password
              </span>
              <input
                type="password"
                className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-4 py-3 text-white text-sm focus:border-[var(--blue)] focus:outline-none transition-colors"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <button type="submit" className="primary-button w-full justify-center !py-3 !text-sm mt-2">
              Sign In to Tellora <Icon name="arrow" size={16} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} className="space-y-3.5">
            <div>
              <span className="eyebrow block mb-1">JOIN OUR COMMUNITY</span>
              <h2 className="text-2xl font-bold font-serif text-white">Create your Story Profile</h2>
              <p className="text-sm text-[var(--muted)] mt-1">
                Every person has a story. Every story matters.
              </p>
            </div>

            <div>
              <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-2">
                Choose an Avatar
              </span>
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {avatarPresets.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setSelectedAvatar(img)}
                    className={`relative rounded-full p-0.5 transition-transform ${
                      selectedAvatar === img
                        ? "ring-2 ring-[var(--violet)] scale-110"
                        : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="preset" className="w-10 h-10 rounded-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-left">
                <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                  Full Name
                </span>
                <input
                  className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none"
                  placeholder="e.g. Maya Chen"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className="block text-left">
                <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                  Username
                </span>
                <div className="flex items-center bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] focus-within:border-[var(--blue)]">
                  <span>@</span>
                  <input
                    className="w-full bg-transparent border-none text-white focus:outline-none pl-1"
                    placeholder="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </label>
            </div>

            <label className="block text-left">
              <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                Email Address
              </span>
              <input
                type="email"
                className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="block text-left">
              <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                Your Bio / What inspires you
              </span>
              <textarea
                rows={2}
                className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3 py-2 text-white text-sm focus:border-[var(--blue)] focus:outline-none resize-none"
                placeholder="Share a short line about who you are..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </label>

            <button type="submit" className="primary-button w-full justify-center !py-3 !text-sm mt-3">
              <Icon name="spark" size={16} /> Begin Your Journey
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
