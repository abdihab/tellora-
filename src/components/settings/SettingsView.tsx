import React, { useState } from "react";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { Page } from "../../types";
import { DEFAULT_AVATAR } from "../../data/mockData";

type SettingsSection =
  | "account"
  | "privacy"
  | "notifications"
  | "appearance"
  | "security"
  | "premium"
  | "help";

const settingsSections: { id: SettingsSection; label: string; description: string }[] = [
  { id: "account", label: "Personal", description: "Profile and personal details" },
  { id: "privacy", label: "Privacy", description: "Visibility and messaging" },
  { id: "notifications", label: "Notifications", description: "Choose what reaches you" },
  { id: "appearance", label: "Appearance", description: "Theme and reading comfort" },
  { id: "security", label: "Security", description: "Password and active sessions" },
  { id: "premium", label: "Tellora Premium", description: "Verification and benefits" },
  { id: "help", label: "Help & Support", description: "Answers and assistance" },
];

function Toggle({
  enabled,
  onChange,
  label,
}: {
  enabled: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      className={`toggle ${enabled ? "enabled" : ""}`}
      onClick={onChange}
      role="switch"
      aria-checked={enabled}
      aria-label={label}
    >
      <span />
    </button>
  );
}

function SettingsTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="settings-title">
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function SettingRow({
  title,
  description,
  control,
}: {
  title: string;
  description: string;
  control: React.ReactNode;
}) {
  return (
    <div className="setting-row">
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      {control}
    </div>
  );
}

export function SettingsView({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const { currentUser, updateProfile, logout, showToast } = useTellora();

  const [section, setSection] = useState<SettingsSection>("account");
  const [saved, setSaved] = useState(false);
  const [resetPassword, setResetPassword] = useState(false);
  const [dialog, setDialog] = useState<"add-account" | "logout" | null>(null);
  const [supportSent, setSupportSent] = useState(false);

  // Form states
  const [fullName, setFullName] = useState(currentUser?.name || "Maya Chen");
  const [username, setUsername] = useState(currentUser?.username || "mayawrites");
  const [email, setEmail] = useState(currentUser?.email || "maya.chen@example.com");
  const [bio, setBio] = useState(
    currentUser?.bio ||
      "Collecting small moments, family recipes, and the sentences I wish I'd said sooner."
  );

  const [preferences, setPreferences] = useState({
    privateProfile: false,
    activityStatus: true,
    storyLikes: true,
    comments: true,
    follows: true,
    messages: true,
    weeklyDigest: false,
    reducedMotion: false,
  });

  const setPreference = (key: keyof typeof preferences) =>
    setPreferences((current) => ({ ...current, [key]: !current[key] }));

  const handleSaveChanges = () => {
    updateProfile({
      name: fullName,
      username,
      email,
      bio,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <main className="settings-page">
      <header className="page-header split settings-heading">
        <div>
          <span className="eyebrow">YOUR SPACE, YOUR RULES</span>
          <h1>Settings</h1>
          <p>Manage your Tellora experience and account preferences.</p>
        </div>
        <button className="primary-button" onClick={handleSaveChanges}>
          <Icon name={saved ? "check" : "spark"} size={16} />
          {saved ? "Changes saved" : "Save changes"}
        </button>
      </header>

      <div className="settings-layout">
        <aside className="settings-nav glass">
          {settingsSections.map((item) => (
            <button
              key={item.id}
              className={section === item.id ? "active" : ""}
              onClick={() => setSection(item.id)}
            >
              <span className="settings-nav-icon">
                <Icon
                  name={
                    item.id === "account"
                      ? "profile"
                      : item.id === "notifications"
                      ? "notifications"
                      : item.id === "appearance"
                      ? "spark"
                      : item.id === "premium"
                      ? "check"
                      : item.id === "help"
                      ? "messages"
                      : "settings"
                  }
                  size={18}
                />
              </span>
              <span>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
              <Icon name="arrow" size={15} />
            </button>
          ))}

          <div className="settings-account-actions">
            <button onClick={() => setDialog("add-account")}>
              <span className="account-action-icon">+</span>
              <span>
                <strong>Add account</strong>
                <small>Use another Tellora profile</small>
              </span>
            </button>
            <button className="logout-action" onClick={() => setDialog("logout")}>
              <span className="account-action-icon">
                <Icon name="arrow" size={15} />
              </span>
              <span>
                <strong>Log out</strong>
                <small>@{currentUser?.username || "user"}</small>
              </span>
            </button>
          </div>
        </aside>

        <section className="settings-content glass">
          {section === "account" && (
            <>
              <SettingsTitle
                title="Personal information"
                description="Update the details people see across Tellora."
              />
              <div className="profile-photo-setting">
                <img
                  src={currentUser?.avatar || DEFAULT_AVATAR}
                  alt={fullName}
                />
                <div>
                  <strong>Profile photo</strong>
                  <span>JPG or PNG. Maximum size 5 MB.</span>
                </div>
                <button
                  className="secondary-button"
                  onClick={() =>
                    updateProfile({
                      avatar:
                        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=faces&fit=crop&w=160&h=160",
                    })
                  }
                >
                  Change photo
                </button>
              </div>

              <div className="settings-form">
                <label>
                  <span>Full name</span>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </label>
                <label>
                  <span>Username</span>
                  <div className="prefix-input">
                    <i>@</i>
                    <input value={username} onChange={(e) => setUsername(e.target.value)} />
                  </div>
                </label>
                <label className="full-field">
                  <span>Email address</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label className="full-field">
                  <span>Bio</span>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                  />
                  <small>{bio.length} / 160 characters</small>
                </label>
              </div>
            </>
          )}

          {section === "privacy" && (
            <>
              <SettingsTitle
                title="Privacy and visibility"
                description="Decide how people can find and connect with you."
              />
              <SettingRow
                title="Private profile"
                description="Only approved followers can see your stories."
                control={
                  <Toggle
                    enabled={preferences.privateProfile}
                    onChange={() => setPreference("privateProfile")}
                    label="Private profile"
                  />
                }
              />
              <SettingRow
                title="Show activity status"
                description="Let people you message know when you're active."
                control={
                  <Toggle
                    enabled={preferences.activityStatus}
                    onChange={() => setPreference("activityStatus")}
                    label="Show activity status"
                  />
                }
              />
              <SettingRow
                title="Who can message you"
                description="Control who can start a private conversation."
                control={
                  <select defaultValue="Everyone">
                    <option>Everyone</option>
                    <option>People I follow</option>
                    <option>No one</option>
                  </select>
                }
              />
              <button
                className="blocked-button"
                onClick={() => showToast("You currently have 0 blocked users.", "info")}
              >
                <span>
                  <strong>Blocked accounts</strong>
                  <small>Review blocked accounts</small>
                </span>
                <Icon name="arrow" size={17} />
              </button>
            </>
          )}

          {section === "notifications" && (
            <>
              <SettingsTitle
                title="Notification preferences"
                description="Choose the activity you want to hear about."
              />
              {[
                ["storyLikes", "Story likes", "When someone appreciates one of your stories"],
                ["comments", "Comments and replies", "When someone joins your conversation"],
                ["follows", "New followers", "When someone starts following your stories"],
                ["messages", "Direct messages", "When a new private message arrives"],
                [
                  "weeklyDigest",
                  "Weekly story digest",
                  "A thoughtful roundup delivered every Sunday",
                ],
              ].map(([key, title, description]) => (
                <SettingRow
                  key={key}
                  title={title}
                  description={description}
                  control={
                    <Toggle
                      enabled={preferences[key as keyof typeof preferences]}
                      onChange={() => setPreference(key as keyof typeof preferences)}
                      label={title}
                    />
                  }
                />
              ))}
            </>
          )}

          {section === "appearance" && (
            <>
              <SettingsTitle
                title="Appearance"
                description="Make Tellora feel comfortable and familiar."
              />
              <div className="theme-options">
                <button className="theme-card active">
                  <span className="theme-preview dark-preview">
                    <i />
                    <b />
                    <b />
                  </span>
                  <strong>Tellora dark</strong>
                  <small>Signature focused experience</small>
                  <em>
                    <Icon name="check" size={12} />
                  </em>
                </button>
                <button
                  className="theme-card"
                  onClick={() => showToast("Soft light theme is in preview.", "info")}
                >
                  <span className="theme-preview light-preview">
                    <i />
                    <b />
                    <b />
                  </span>
                  <strong>Soft light</strong>
                  <small>Bright and gentle for daytime</small>
                </button>
                <button
                  className="theme-card"
                  onClick={() => showToast("System theme applied.", "info")}
                >
                  <span className="theme-preview system-preview">
                    <i />
                    <b />
                    <b />
                  </span>
                  <strong>Use system</strong>
                  <small>Match device automatically</small>
                </button>
              </div>

              <SettingRow
                title="Reduce motion"
                description="Minimize animation and depth effects across Tellora."
                control={
                  <Toggle
                    enabled={preferences.reducedMotion}
                    onChange={() => setPreference("reducedMotion")}
                    label="Reduce motion"
                  />
                }
              />
              <SettingRow
                title="Reading size"
                description="Adjust the size of story text."
                control={
                  <select defaultValue="Comfortable">
                    <option>Compact</option>
                    <option>Comfortable</option>
                    <option>Large</option>
                  </select>
                }
              />
            </>
          )}

          {section === "security" && (
            <>
              <SettingsTitle
                title="Security"
                description="Protect your stories and conversations."
              />
              <button
                className="security-action"
                onClick={() => setResetPassword(!resetPassword)}
              >
                <span className="security-icon">
                  <Icon name="settings" size={18} />
                </span>
                <span>
                  <strong>Reset password</strong>
                  <small>Secure your account with a fresh password</small>
                </span>
                <Icon name="arrow" size={17} />
              </button>

              {resetPassword && (
                <div className="reset-password-panel">
                  <label>
                    <span>Current password</span>
                    <input type="password" placeholder="Enter current password" />
                  </label>
                  <label>
                    <span>New password</span>
                    <input type="password" placeholder="At least 8 characters" />
                  </label>
                  <label>
                    <span>Confirm new password</span>
                    <input type="password" placeholder="Repeat new password" />
                  </label>
                  <div>
                    <button
                      className="back-link"
                      onClick={() => setResetPassword(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className="primary-button"
                      onClick={() => {
                        setResetPassword(false);
                        showToast("Password updated successfully!");
                      }}
                    >
                      Update password
                    </button>
                  </div>
                </div>
              )}

              <button
                className="security-action"
                onClick={() => showToast("Two-step verification setup initiated.", "info")}
              >
                <span className="security-icon">
                  <Icon name="check" size={18} />
                </span>
                <span>
                  <strong>Two-step verification</strong>
                  <small>Add an extra layer of protection</small>
                </span>
                <b>Set up</b>
              </button>

              <button className="security-action">
                <span className="security-icon">
                  <Icon name="profile" size={18} />
                </span>
                <span>
                  <strong>Active sessions</strong>
                  <small>Current device: Chrome on Windows</small>
                </span>
                <Icon name="arrow" size={17} />
              </button>

              <div className="danger-zone">
                <span>
                  <strong>Delete your account</strong>
                  <small>Permanently remove your stories, profile, and messages.</small>
                </span>
                <button
                  onClick={() => {
                    if (
                      confirm("Are you sure? This will delete all your local data.")
                    ) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                >
                  Delete account
                </button>
              </div>
            </>
          )}

          {section === "premium" && (
            <>
              <SettingsTitle
                title="Tellora Premium"
                description="Stand out as an authentic voice and unlock more ways to tell your story."
              />
              <div className="premium-hero">
                <span className="premium-symbol">
                  <Icon name="check" size={24} />
                </span>
                <div>
                  <span className="eyebrow">PREMIUM VERIFICATION</span>
                  <h3>Get verified. Tell your story with confidence.</h3>
                  <p>
                    A verified badge helps readers know that the stories and conversations come from
                    the real you.
                  </p>
                </div>
              </div>

              <div className="premium-benefits">
                {[
                  ["Verified profile badge", "Build trust across stories, comments, and messages."],
                  ["Story insights", "Understand how readers discover and engage with your work."],
                  ["Longer stories", "Share deeper stories with expanded writing and image limits."],
                  ["Priority support", "Get faster, dedicated help whenever you need it."],
                ].map(([title, desc]) => (
                  <div key={title}>
                    <span>
                      <Icon name="check" size={13} />
                    </span>
                    <p>
                      <strong>{title}</strong>
                      <small>{desc}</small>
                    </p>
                  </div>
                ))}
              </div>

              <div className="premium-plan">
                <span>
                  <small>MONTHLY PLAN</small>
                  <strong>
                    $7.99 <i>/ month</i>
                  </strong>
                </span>
                <button
                  className="primary-button"
                  onClick={() => {
                    updateProfile({ isVerified: true });
                    showToast("Verified Author status activated!");
                  }}
                >
                  <Icon name="spark" size={16} /> Get verified
                </button>
              </div>
            </>
          )}

          {section === "help" && (
            <>
              <SettingsTitle
                title="Help & Support"
                description="Find an answer or start a conversation with the Tellora team."
              />
              <label className="support-search">
                <Icon name="search" size={18} />
                <input placeholder="Search help articles..." />
              </label>

              <div className="help-grid">
                {[
                  ["Writing & publishing", "Drafts, images, hashtags, and story visibility"],
                  ["Your account", "Profiles, privacy, login, and account access"],
                  ["Messages & safety", "Conversations, reporting, blocking, and trust"],
                  ["Premium & billing", "Verification, plans, payments, and receipts"],
                ].map(([title, desc]) => (
                  <button
                    key={title}
                    onClick={() => showToast(`Opening article: ${title}`, "info")}
                  >
                    <span className="security-icon">
                      <Icon name={title.includes("Messages") ? "messages" : "spark"} size={17} />
                    </span>
                    <span>
                      <strong>{title}</strong>
                      <small>{desc}</small>
                    </span>
                    <Icon name="arrow" size={15} />
                  </button>
                ))}
              </div>

              <div className="contact-support">
                <span>
                  <strong>{supportSent ? "Request received" : "Still need help?"}</strong>
                  <small>
                    {supportSent
                      ? "Our support team will reply to your Tellora inbox."
                      : "Tell us what happened and our support team will get back to you."}
                  </small>
                </span>
                <button className="secondary-button" onClick={() => setSupportSent(true)}>
                  <Icon name={supportSent ? "check" : "messages"} size={16} />
                  {supportSent ? "Message sent" : "Contact support"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Account Dialogs */}
      {dialog && (
        <div className="settings-dialog-backdrop" onClick={() => setDialog(null)}>
          <div
            className="settings-dialog glass"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="dialog-close" onClick={() => setDialog(null)}>
              <Icon name="close" size={18} />
            </button>

            {dialog === "add-account" ? (
              <>
                <span className="dialog-icon">+</span>
                <h2>Add another account</h2>
                <p>
                  Sign in to another Tellora account. You can switch profiles without logging out.
                </p>
                <label>
                  <span>Email or username</span>
                  <input placeholder="you@example.com" />
                </label>
                <label>
                  <span>Password</span>
                  <input type="password" placeholder="Your password" />
                </label>
                <button
                  className="primary-button dialog-primary"
                  onClick={() => {
                    setDialog(null);
                    showToast("Account connected.");
                  }}
                >
                  Add account
                </button>
              </>
            ) : (
              <>
                <span className="dialog-icon logout-dialog-icon">
                  <Icon name="arrow" size={22} />
                </span>
                <h2>Log out of Tellora?</h2>
                <p>
                  You'll need to sign in again to access your stories, messages, and saved drafts.
                </p>
                <div className="dialog-actions">
                  <button className="secondary-button" onClick={() => setDialog(null)}>
                    Stay signed in
                  </button>
                  <button
                    className="logout-button"
                    onClick={() => {
                      setDialog(null);
                      logout();
                      onNavigate("landing");
                    }}
                  >
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
