import React, { useState } from "react";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { Logo } from "../common/Logo";
import { Auth3DScene } from "./Auth3DScene";
import { Page } from "../../types";

export function SignUpPage({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const { signup, siteConfig } = useTellora();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [selectedAvatar, setSelectedAvatar] = useState(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160"
  );
  const [error, setError] = useState("");

  const avatarPresets = [
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=faces&fit=crop&w=160&h=160",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=faces&fit=crop&w=160&h=160",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=faces&fit=crop&w=160&h=160",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?crop=faces&fit=crop&w=160&h=160",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!siteConfig.allowSignups) {
      setError("New registrations are temporarily paused by Tellora administrators.");
      return;
    }

    if (!name.trim() || !username.trim() || !email.trim() || !password) {
      setError("Please fill in all required fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!agreeTerms) {
      setError("You must agree to the Terms and Conditions");
      return;
    }

    signup({
      name: name.trim(),
      username: username.trim().replace(/^@/, ""),
      email: email.trim(),
      password,
      avatar: selectedAvatar,
      bio: "New storyteller on Tellora.",
    });

    onNavigate("home");
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative overflow-hidden flex flex-col justify-between">
      {/* Background ambient lighting */}
      <div className="ambient ambient-one !opacity-20 pointer-events-none" />
      <div className="ambient ambient-two !opacity-15 pointer-events-none" />

      {/* Top Header Bar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-30">
        <Logo onClick={() => onNavigate("landing")} />
        <button
          onClick={() => onNavigate("landing")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--muted)] hover:text-white transition-colors cursor-pointer"
        >
          <Icon name="arrow" size={14} className="rotate-180" />
          <span>Back to Landing Page</span>
        </button>
      </header>

      {/* Main Split-Screen Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-20">
        {/* Left Form Column */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md glass rounded-3xl p-7 sm:p-9 border border-[rgba(255,255,255,0.14)] shadow-[0_25px_70px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
            <div className="mb-5">
              <span className="eyebrow block mb-1">JOIN OUR COMMUNITY</span>
              <h1 className="text-3xl font-serif text-white font-normal tracking-tight">
                Your Story Starts Here
              </h1>
              <p className="text-sm text-[var(--muted)] mt-1.5 leading-relaxed">
                Join a world where every voice matters.
              </p>
            </div>

            {!siteConfig.allowSignups && (
              <div className="mb-4 p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs text-center">
                New registrations are currently paused by Tellora.
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-[rgba(239,68,68,0.15)] border border-[rgba(239,68,68,0.3)] text-red-300 text-xs text-center animate-in fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Avatar Selector */}
              <div>
                <span className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider block mb-2">
                  Choose Profile Picture
                </span>
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {avatarPresets.map((img) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setSelectedAvatar(img)}
                      className={`relative rounded-full p-0.5 transition-all cursor-pointer ${
                        selectedAvatar === img
                          ? "ring-2 ring-[var(--violet)] scale-110 shadow-[0_0_15px_rgba(160,108,255,0.5)]"
                          : "opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt="Avatar preset"
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Username Inputs (Grid) */}
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-left">
                  <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none"
                    placeholder="Maya Chen"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>

                <label className="block text-left">
                  <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                    Username
                  </span>
                  <div className="flex items-center bg-[rgba(255,255,255,0.04)] border border-[var(--line)] rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] focus-within:border-[var(--blue)]">
                    <span>@</span>
                    <input
                      type="text"
                      required
                      className="w-full bg-transparent border-none text-white focus:outline-none pl-1"
                      placeholder="mayawrites"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                </label>
              </div>

              {/* Email Field */}
              <label className="block text-left">
                <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                  Email Address
                </span>
                <input
                  type="email"
                  required
                  className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              {/* Password Field */}
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-left">
                  <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                    Password
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>

                <label className="block text-left">
                  <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
                    Confirm Password
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="w-full bg-[rgba(255,255,255,0.04)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </label>
              </div>

              {/* Show Password Toggle */}
              <div className="flex items-center justify-between text-xs text-[var(--muted)] pt-0.5">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Icon name={showPassword ? "eye-off" : "eye"} size={14} />
                  <span>{showPassword ? "Hide passwords" : "Show passwords"}</span>
                </button>
              </div>

              {/* Terms and Conditions */}
              <div className="pt-1">
                <label className="flex items-start gap-2 cursor-pointer text-xs text-[var(--muted)] hover:text-white select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-[var(--line)] bg-[rgba(255,255,255,0.05)] text-[var(--violet)] focus:ring-0 focus:outline-none"
                  />
                  <span>
                    I agree to Tellora's{" "}
                    <span className="text-[#a06cff] underline">Terms of Service</span> and{" "}
                    <span className="text-[#a06cff] underline">Privacy Policy</span>.
                  </span>
                </label>
              </div>

              {/* Create Account Button */}
              <button
                type="submit"
                className="primary-button w-full justify-center !py-3.5 !text-sm mt-3 shadow-[0_0_30px_rgba(160,108,255,0.35)] cursor-pointer"
              >
                <Icon name="spark" size={16} />
                <span>Create Your Account</span>
              </button>
            </form>

            {/* Switch to Sign In */}
            <div className="text-center mt-5 pt-4 border-t border-[var(--line)] text-xs text-[var(--muted)]">
              Already have an account?{" "}
              <button
                onClick={() => onNavigate("signin")}
                className="text-[#a06cff] font-semibold hover:text-white transition-colors ml-1 cursor-pointer"
              >
                Sign In →
              </button>
            </div>
          </div>
        </div>

        {/* Right 3D Visual Column */}
        <div className="hidden lg:flex lg:col-span-6 h-[600px] items-center justify-center">
          <Auth3DScene mode="signup" />
        </div>
      </div>

      {/* Footer Info */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 text-center text-xs text-[var(--muted)] z-20">
        © {new Date().getFullYear()} Tellora. Every Story Deserves to Be Heard.
      </footer>
    </div>
  );
}
