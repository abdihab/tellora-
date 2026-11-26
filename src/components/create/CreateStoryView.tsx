import React, { useState } from "react";
import confetti from "canvas-confetti";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "../common/Icon";
import { Story } from "../../types";
import { useCardTilt3D } from "../../hooks/useCardTilt3D";
import { DEFAULT_AVATAR } from "../../data/mockData";

export function CreateStoryView({
  onDone,
  initialDraft,
  storyToEdit,
}: {
  onDone: () => void;
  initialDraft?: Story;
  storyToEdit?: Story;
}) {
  const activeStory = storyToEdit || initialDraft;
  const { createStory, updateStory, saveDraft, showToast, currentUser } = useTellora();

  const [title, setTitle] = useState(activeStory?.title || "");
  const [body, setBody] = useState(activeStory?.body || "");
  const [category, setCategory] = useState(activeStory?.category || "Personal Experience");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(
    activeStory?.tags || ["#DailyLife", "#Memories"]
  );
  const [images, setImages] = useState<string[]>(activeStory?.images || []);
  const [published, setPublished] = useState(false);
  const [show3DPreview, setShow3DPreview] = useState(false);

  // 3D Card Tilt for live preview
  const { cardProps, glarePosition } = useCardTilt3D({ maxTilt: 10, scale: 1.02 });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setImages((prev) => [...prev, reader.result as string].slice(0, 6));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddPresetImage = (url: string) => {
    if (images.length < 6) {
      setImages((prev) => [...prev, url]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const formatted = tagInput.trim().startsWith("#") ? tagInput.trim() : `#${tagInput.trim()}`;
      if (!tags.includes(formatted)) {
        setTags([...tags, formatted]);
      }
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSaveDraft = () => {
    if (!title.trim() && !body.trim()) {
      showToast("Cannot save empty draft", "info");
      return;
    }
    saveDraft({
      id: activeStory?.id,
      title: title.trim() || "Untitled Draft",
      body: body.trim(),
      category,
      tags,
      images,
    });
    onDone();
  };

  const handlePublish = () => {
    if (!title.trim() || !body.trim()) return;

    if (storyToEdit) {
      updateStory(storyToEdit.id, {
        title: title.trim(),
        body: body.trim(),
        category,
        tags,
        images,
      });
      showToast("Story updated successfully!");
    } else {
      createStory({
        title: title.trim(),
        body: body.trim(),
        category,
        tags,
        images,
      });
    }

    // Celebratory Confetti Burst
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#6e7dff", "#a06cff", "#6bd8e6", "#ff6e96", "#ffffff"],
      disableForReducedMotion: true,
    });

    setPublished(true);
  };

  if (published) {
    return (
      <main className="center-page">
        <div className="success-card glass animate-in zoom-in-95 fade-in duration-300">
          <span className="success-icon animate-bounce">
            <Icon name="check" size={32} />
          </span>
          <span className="eyebrow">STORY PUBLISHED</span>
          <h1 className="font-serif">Your story is now live on Tellora.</h1>
          <p>Every story shared makes someone feel a little less alone.</p>
          <button className="primary-button cursor-pointer" onClick={onDone}>
            <span>View in home feed</span>
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </main>
    );
  }

  const presetImages = [
    "https://images.unsplash.com/photo-1631285007201-315592ada85c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000",
    "https://images.unsplash.com/photo-1510280735181-e2708469ac80?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000",
    "https://images.unsplash.com/photo-1556910103-1c02745aae4d?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000",
    "https://images.unsplash.com/photo-1477959858617-67f30bc75b82?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000",
  ];

  return (
    <main className="editor-page">
      <header className="editor-header">
        <button className="back-link cursor-pointer" onClick={onDone}>
          Cancel
        </button>
        <div>
          <span className="eyebrow">STORY STUDIO</span>
          <h1>{storyToEdit ? "Edit story" : "Create a story"}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={`secondary-button cursor-pointer ${show3DPreview ? "!bg-[rgba(160,108,255,0.25)] !border-[#a06cff]" : ""}`}
            onClick={() => setShow3DPreview(!show3DPreview)}
            title="Toggle 3D Live Perspective Preview"
          >
            <Icon name="spark" size={16} />
            <span>{show3DPreview ? "Hide 3D Preview" : "3D Preview"}</span>
          </button>
          <button className="secondary-button cursor-pointer" onClick={handleSaveDraft}>
            Save draft
          </button>
        </div>
      </header>

      {/* 3D Interactive Live Preview Drawer */}
      {show3DPreview && (
        <div className="mb-6 p-6 rounded-3xl glass border border-[rgba(160,108,255,0.4)] shadow-[0_20px_50px_rgba(0,0,0,0.6)] animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#c8a8ff]">
              <Icon name="spark" size={14} />
              <span>3D INTERACTIVE HOLOGRAM PREVIEW (MOVE CURSOR TO TILT)</span>
            </div>
            <button
              onClick={() => setShow3DPreview(false)}
              className="text-xs text-[var(--muted)] hover:text-white cursor-pointer"
            >
              Close Preview ✕
            </button>
          </div>

          <div className="flex justify-center p-4 perspective-1000">
            <article
              {...cardProps}
              className="w-full max-w-xl glass rounded-2xl p-6 border border-[rgba(255,255,255,0.18)] shadow-2xl relative overflow-hidden transition-all"
            >
              {/* Dynamic 3D Glare */}
              <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-10"
                style={{
                  background: `radial-gradient(circle 350px at ${glarePosition.x}% ${glarePosition.y}%, rgba(255,255,255,0.18), transparent 70%)`,
                  opacity: glarePosition.opacity,
                }}
              />

              <div className="flex items-center gap-3 mb-4">
                <img
                  src={currentUser?.avatar || DEFAULT_AVATAR}
                  alt={currentUser?.name || "Maya Chen"}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-[var(--violet)]"
                />
                <div>
                  <strong className="text-sm text-white block">
                    {currentUser?.name || "Maya Chen"}
                  </strong>
                  <span className="text-[11px] text-[var(--muted)]">
                    @{currentUser?.username || "mayawrites"} · Just now
                  </span>
                </div>
                <span className="ml-auto px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[rgba(160,108,255,0.15)] text-[#c8a8ff] border border-[rgba(160,108,255,0.3)]">
                  {category}
                </span>
              </div>

              <h2 className="text-xl font-serif text-white mb-2">
                {title.trim() || "Untitled Story Title"}
              </h2>

              <p className="text-sm text-[var(--muted)] whitespace-pre-line leading-relaxed mb-4">
                {body.trim() || "Write your story body on the left to see the live 3D preview render here..."}
              </p>

              {images.length > 0 && (
                <div className="rounded-xl overflow-hidden aspect-[16/10] mb-4">
                  <img src={images[0]} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--line)]">
                {tags.map((t) => (
                  <span key={t} className="text-xs text-[#a06cff]">
                    {t}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </div>
      )}

      <div className="editor-layout">
        <section className="editor-card glass">
          <label className="field-label">STORY TITLE</label>
          <input
            className="title-input focus:ring-1 focus:ring-[var(--violet)] transition-all"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your story a meaningful title..."
            maxLength={110}
          />

          <div className="editor-rule" />

          <label className="field-label">YOUR STORY</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Take your time. Tell it the way you remember it..."
            rows={12}
            className="focus:ring-1 focus:ring-[var(--violet)] transition-all"
          />

          <div className="editor-toolbar">
            <span>{body.length} characters</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBody((prev) => `${prev} **bold text**`)}
                title="Add bold"
                className="cursor-pointer"
              >
                <strong>B</strong>
              </button>
              <button
                type="button"
                onClick={() => setBody((prev) => `${prev} *italic text*`)}
                title="Add italic"
                className="cursor-pointer"
              >
                <em>I</em>
              </button>
              <label className="cursor-pointer flex items-center justify-center" title="Upload image">
                <Icon name="image" size={18} />
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </section>

        <aside className="editor-options">
          {/* Image Upload Option Card */}
          <section className="option-card glass">
            <h3>Add images</h3>
            <p>Bring your story to life. Up to 6 images ({images.length} / 6 added).</p>

            {/* Thumbnail previews */}
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {images.map((imgUrl, i) => (
                  <div key={i} className="relative aspect-square rounded-lg overflow-hidden group">
                    <img src={imgUrl} alt="Upload" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[rgba(0,0,0,0.7)] text-white flex items-center justify-center text-xs opacity-80 hover:opacity-100 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="upload-zone cursor-pointer block text-center transition-all hover:border-[var(--violet)]">
              <Icon name="image" size={27} className="mx-auto mb-1" />
              <strong>Choose from computer</strong>
              <span>JPG or PNG, up to 10 MB</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {/* Quick preset photography inspiration */}
            <div className="mt-3 pt-3 border-t border-[var(--line)]">
              <span className="text-[11px] text-[var(--muted)] block mb-1.5">Or pick curated photography:</span>
              <div className="grid grid-cols-4 gap-1.5">
                {presetImages.map((pImg, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAddPresetImage(pImg)}
                    className="aspect-square rounded-md overflow-hidden hover:opacity-80 hover:scale-105 transition-all ring-1 ring-[var(--line)] cursor-pointer"
                  >
                    <img src={pImg} alt="Preset" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Category & Tags Card */}
          <section className="option-card glass">
            <label className="field-label">CATEGORY</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3 py-2 text-white text-sm focus:border-[var(--violet)] transition-colors cursor-pointer"
            >
              <option>Personal Experience</option>
              <option>Daily Life</option>
              <option>Memories</option>
              <option>Funny Moments</option>
              <option>Inspiration</option>
              <option>Travel & Places</option>
              <option>Relationships</option>
            </select>

            <label className="field-label mt-4">HASHTAGS</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[rgba(110,125,255,0.15)] border border-[rgba(110,125,255,0.3)] text-xs text-[#c8a8ff]"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-white cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <input
              placeholder="Add hashtag & press Enter..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="w-full bg-[rgba(255,255,255,0.05)] border border-[var(--line)] rounded-xl px-3 py-2 text-white text-sm focus:border-[var(--violet)] transition-colors"
            />
          </section>

          <button
            className="primary-button publish w-full justify-center shadow-[0_0_25px_rgba(110,125,255,0.35)] hover:shadow-[0_0_40px_rgba(160,108,255,0.5)] transition-all cursor-pointer"
            disabled={!title.trim() || !body.trim()}
            onClick={handlePublish}
          >
            <Icon name="spark" size={18} />
            <span>{storyToEdit ? "Update story" : "Publish story"}</span>
          </button>
        </aside>
      </div>
    </main>
  );
}
