import React from "react";
import { useTellora } from "../../context/TelloraContext";
import { Icon } from "./Icon";

export function ToastContainer() {
  const { toasts } = useTellora();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[rgba(17,20,31,0.92)] border border-[rgba(134,122,255,0.35)] shadow-[0_12px_36px_rgba(0,0,0,0.5)] backdrop-blur-xl text-white text-sm animate-in fade-in slide-in-from-bottom-2 duration-200 pointer-events-auto"
        >
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[rgba(110,125,255,0.2)] text-[#a06cff]">
            <Icon name={toast.type === "info" ? "spark" : "check"} size={14} />
          </span>
          <span className="font-medium">{toast.text}</span>
        </div>
      ))}
    </div>
  );
}
