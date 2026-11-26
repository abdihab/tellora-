import React, { useState } from "react";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { Logo } from "../common/Logo";
import { Auth3DScene } from "./Auth3DScene";
import { Page } from "../../types";

export interface SignInPageProps {
  onNavigate: (page: Page) => void;
  searchQuery?: string;
}

export function SignInPage({ onNavigate, searchQuery }: SignInPageProps) {
  const { login, showToast } = useTellora();

  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!emailOrUsername.trim()) {
      setError("Please enter your email or username");
      return;
    }
    if (!password) {
      setError("Please enter your password");
      return;
    }

    const result = await login(emailOrUsername.trim(), password);
    if (!result.ok) {
      setError(result.error || "Invalid credentials");
      return;
    }
    onNavigate("home");
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSent(true);
    showToast("Password reset link sent to your email!");
    setTimeout(() => {
      setForgotModalOpen(false);
      setForgotSent(false);
      setForgotEmail("");
    }, 2500);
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
          <span>Replay 3s Intro</span>
        </button>
      </header>

      {/* Main Split-Screen Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-20">
        {/* Left Form Column */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md glass rounded-3xl p-8 sm:p-10 border border-[rgba(255,255,255,0.14)] shadow-[0_25px_70px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
            <div className="mb-6">
              <span className="eyebrow block mb-1">WELCOME BACK</span>
              <h1 className="text-3xl font-serif text-white font-normal tracking-tight">
                Welcome Back to Tellora
              </h1>
              <p className="text-sm text-[var(--muted)] mt-1.5 leading-relaxed">
                Your stories and community are waiting for you.
              </p>
            </div>

            {/* If redirected from search on Landing Page */}
            {searchQuery && (
              <div className="mb-6 p-3.5 rounded-2xl bg-[rgba(160,108,255,0.12)] border border-[rgba(160,108,255,0.3)] flex items-center gap-3 text-xs text-[#d8c4ff] animate-in fade-in slide-in-from-top-2">
                <div className="w-8 h-8 rounded-xl bg-[rgba(160,108,255,0.25)] flex items-center justify-center shrink-0 text-[#c8a8ff]">
                  <Icon name="search" size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white truncate">
                    Searching for "{searchQuery}"
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">
                    Sign in to search and unlock stories, essays, and creators.
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-5 p-3 rounded-xl bg-[rgba(239,68,68,0.15)] border border-[rgba(239,68,68,0.3)] text-red-300 text-xs text-center animate-in fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email / Username Field */}
              <label className="block text-left">
                <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1.5">
                  Email Address or Username
                </span>
                <div className="flex items-center bg-[rgba(255,255,255,0.04)] border border-[var(--line)] rounded-xl px-4 py-3 text-white text-sm focus-within:border-[var(--blue)] focus-within:ring-1 focus-within:ring-[var(--blue)] transition-all">
                  <input
                    type="text"
                    required
                    className="w-full bg-transparent border-none text-white focus:outline-none placeholder-[var(--muted)]"
                    placeholder="name@example.com or @username"
                    value={emailOrUsername}
                    onChange={(e) => setEmailOrUsername(e.target.value)}
                  />
                </div>
              </label>

              {/* Password Field */}
              <label className="block text-left">
                <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1.5">
                  Password
                </span>
                <div className="flex items-center bg-[rgba(255,255,255,0.04)] border border-[var(--line)] rounded-xl px-4 py-3 text-white text-sm focus-within:border-[var(--blue)] focus-within:ring-1 focus-within:ring-[var(--blue)] transition-all">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="w-full bg-transparent border-none text-white focus:outline-none placeholder-[var(--muted)]"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[var(--muted)] hover:text-white transition-colors ml-2 focus:outline-none cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    <Icon name={showPassword ? "eye-off" : "eye"} size={17} />
                  </button>
                </div>
              </label>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-[var(--muted)] hover:text-white select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[var(--line)] bg-[rgba(255,255,255,0.05)] text-[var(--blue)] focus:ring-0 cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="text-[#a06cff] hover:text-white transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="primary-button w-full justify-center !py-3.5 !text-sm mt-2 shadow-[0_0_25px_rgba(110,125,255,0.4)] cursor-pointer"
              >
                <span>Sign In to Tellora</span>
                <Icon name="arrow" size={15} />
              </button>
            </form>

            {/* Sign Up Link */}
            <div className="mt-6 text-center text-xs text-[var(--muted)]">
              Don’t have an account?{" "}
              <button
                type="button"
                onClick={() => onNavigate("signup")}
                className="text-[#c8a8ff] hover:text-white font-semibold transition-colors cursor-pointer underline underline-offset-4"
              >
                Create an account
              </button>
            </div>
          </div>
        </div>

        {/* Right 3D Visual Experience Column */}
        <div className="lg:col-span-6 hidden lg:flex flex-col items-center justify-center relative min-h-[520px]">
          <Auth3DScene />
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-sm glass rounded-3xl p-6 border border-[rgba(255,255,255,0.15)] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-serif text-white">Reset Password</h3>
              <button
                onClick={() => setForgotModalOpen(false)}
                className="text-[var(--muted)] hover:text-white"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            {forgotSent ? (
              <div className="py-4 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-[rgba(16,185,129,0.2)] text-emerald-400 mx-auto flex items-center justify-center">
                  <Icon name="check" size={24} />
                </div>
                <h4 className="text-sm font-semibold text-white">Check your email</h4>
                <p className="text-xs text-[var(--muted)]">
                  We sent password reset instructions to <strong>{forgotEmail}</strong>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Enter the email address associated with your Tellora account, and we’ll send you a link to reset your password.
                </p>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-4 py-3 text-white text-xs focus:border-[var(--blue)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="primary-button w-full justify-center !py-3 !text-xs cursor-pointer"
                >
                  Send Reset Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer copyright */}
      <footer className="w-full text-center py-4 text-[11px] text-[var(--muted)] z-20">
        © {new Date().getFullYear()} Tellora. Authentic social storytelling network.
      </footer>
    </div>
  );
}
