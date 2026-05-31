import { useState, useCallback } from "react";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, toast: addToast, removeToast };
}

export function ToastContainer({ toasts, removeToast }) {
  const icons = {
    success: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    error: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    ),
    info: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
    warning: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  };

  const colors = {
    success: { border: "rgba(16,185,129,0.35)",  icon: "#10b981", bar: "#10b981" },
    error:   { border: "rgba(239,68,68,0.35)",   icon: "#ef4444", bar: "#ef4444" },
    info:    { border: "rgba(201,168,92,0.35)",  icon: "#C9A85C", bar: "#C9A85C" },
    warning: { border: "rgba(245,158,11,0.35)",  icon: "#f59e0b", bar: "#f59e0b" },
  };

  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10, maxWidth: 360, width: "calc(100vw - 40px)" }}>
      {toasts.map((t) => {
        const c = colors[t.type] || colors.info;
        return (
          <div key={t.id} className="toast-enter"
            style={{ background: "rgba(13,21,38,0.97)", border: `1px solid ${c.border}`, borderRadius: 14, padding: "14px 16px", backdropFilter: "blur(20px)", boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px ${c.border}`, display: "flex", alignItems: "flex-start", gap: 12, overflow: "hidden", position: "relative" }}>
            <div className="toast-bar" style={{ position: "absolute", bottom: 0, left: 0, height: 3, background: c.bar, borderRadius: "0 0 14px 14px" }} />
            <div style={{ color: c.icon, flexShrink: 0, marginTop: 1 }}>{icons[t.type]}</div>
            <p style={{ color: "#e2e8f0", fontSize: 13.5, lineHeight: 1.5, flex: 1, margin: 0 }}>{t.message}</p>
            <button onClick={() => removeToast(t.id)}
              style={{ color: "#64748b", background: "none", border: "none", cursor: "pointer", padding: 2, flexShrink: 0, lineHeight: 0 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}

// Toast CSS — import this string into any page's <style> tag
// or add it once globally in index.css
export const TOAST_CSS = `
  @keyframes toastEnter { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
  @keyframes shrinkBar  { from{width:100%} to{width:0%} }
  .toast-enter { animation: toastEnter .35s cubic-bezier(.2,.8,.4,1) forwards; }
  .toast-bar   { animation: shrinkBar 4.5s linear forwards; }
`;