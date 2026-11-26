import React, { useState } from "react";
import { User } from "../../types";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function EditProfileModal({
  user,
  isOpen,
  onClose,
}: {
  user: User;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { updateProfile } = useTellora();

  const [name, setName] = useState(user?.name || "Maya Chen");
  const [username, setUsername] = useState(user?.username || "mayawrites");
  const [bio, setBio] = useState(user?.bio || "");
  const [coverQuote, setCoverQuote] = useState(user?.coverQuote || "");
  const [avatar, setAvatar] = useState(user?.avatar || DEFAULT_AVATAR);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      username,
      bio,
      coverQuote,
      avatar,
    });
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
        className="settings-dialog glass !max-w-[520px] !w-[94%] p-6 sm:p-8"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="dialog-close" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>

        <span className="eyebrow block mb-1">PROFILE STUDIO</span>
        <h2 className="text-2xl font-serif font-bold text-white mb-5">Edit Profile</h2>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Avatar row */}
          <div className="flex items-center gap-4 p-3 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[var(--line)]">
            <img src={avatar} alt={name} className="w-16 h-16 rounded-full object-cover ring-2 ring-[var(--violet)]" />
            <div className="flex-1 space-y-2">
              <span className="text-xs text-[var(--muted)] block">Choose photo or upload custom:</span>
              <div className="flex items-center gap-2">
                <label className="secondary-button !py-1 !px-3 !text-xs cursor-pointer">
                  Upload
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                <div className="flex gap-1.5 overflow-x-auto">
                  {avatarPresets.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setAvatar(img)}
                      className="w-7 h-7 rounded-full overflow-hidden hover:opacity-100 opacity-60 transition-opacity"
                    >
                      <img src={img} alt="Preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <label className="block text-left">
            <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
              Full Name
            </span>
            <input
              className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="block text-left">
            <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
              Username
            </span>
            <div className="flex items-center bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--muted)] focus-within:border-[var(--blue)]">
              <span>@</span>
              <input
                className="w-full bg-transparent border-none text-white focus:outline-none pl-1"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </label>

          <label className="block text-left">
            <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
              Bio
            </span>
            <textarea
              rows={3}
              className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none resize-none"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </label>

          <label className="block text-left">
            <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider block mb-1">
              Cover Quote (Featured banner)
            </span>
            <input
              className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-[var(--blue)] focus:outline-none"
              value={coverQuote}
              onChange={(e) => setCoverQuote(e.target.value)}
              placeholder="e.g. “I write to remember who I was becoming.”"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--line)]">
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
