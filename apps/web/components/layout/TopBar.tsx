"use client";
import Link from "next/link";
import { useState } from "react";
import Image from "next/image";
import { useStore } from "@/lib/store";
import { menuItems } from "@/lib/mockData";

interface Props {
  tableId: string;
  title?: string;
  showCamera?: boolean;
  onCameraOpen?: () => void;
  onChatOpen?: () => void;
}

export default function TopBar({ tableId, title, showCamera = false, onCameraOpen, onChatOpen }: Props) {
  const liked        = useStore((s) => s.liked);
  const saved        = useStore((s) => s.saved);
  const chatUnread   = useStore((s) => s.chatUnread);
  const activityCount = liked.size + saved.size;

  const [sheet, setSheet] = useState(false);

  const likedItems = menuItems.filter((m) => liked.has(m.id));
  const savedItems = menuItems.filter((m) => saved.has(m.id));

  return (
    <>
      <header style={{
        flexShrink: 0,
        position: "sticky", top: 0, zIndex: 50,
        background: "#000", borderBottom: "1px solid #262626",
        display: "flex", alignItems: "center",
        padding: "0 16px", height: 44,
        paddingTop: "env(safe-area-inset-top)",
      }}>
        {/* Left: camera */}
        {showCamera ? (
          <button onClick={onCameraOpen} style={{ background: "none", border: "none", color: "#fff", display: "flex", marginRight: "auto", cursor: "pointer", padding: 0, touchAction: "manipulation" }}>
            <CameraIcon />
          </button>
        ) : (
          <div style={{ marginRight: "auto", width: 28 }} />
        )}

        {/* Center: wordmark */}
        <span style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", fontSize: 22, fontWeight: 900, letterSpacing: -1, background: "linear-gradient(135deg, #f97316, #ef4444)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontFamily: "'Georgia', serif" }}>
          {title ?? "MenuGram"}
        </span>

        {/* Right: heart + chat */}
        <div style={{ display: "flex", gap: 18, marginLeft: "auto", alignItems: "center" }}>
          {/* Heart — liked/saved */}
          <button onClick={() => setSheet(true)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", display: "flex", position: "relative", padding: 0, touchAction: "manipulation" }}>
            <HeartIcon filled={activityCount > 0} />
            {activityCount > 0 && (
              <div style={{ position: "absolute", top: -4, right: -6, background: "#e11d48", color: "#fff", borderRadius: "50%", width: 14, height: 14, fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {activityCount > 9 ? "9+" : activityCount}
              </div>
            )}
          </button>

          {/* Chat — chef conversation */}
          <button onClick={onChatOpen} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", display: "flex", position: "relative", padding: 0, touchAction: "manipulation" }}>
            <ChatIcon />
            {chatUnread > 0 && (
              <div style={{ position: "absolute", top: -4, right: -6, background: "#22c55e", color: "#fff", borderRadius: "50%", width: 14, height: 14, fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {chatUnread}
              </div>
            )}
          </button>
        </div>
      </header>

      {/* Liked & Saved sheet */}
      {sheet && (
        <>
          <div onClick={() => setSheet(false)} style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.7)" }} />
          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 201, background: "#111", borderRadius: "24px 24px 0 0", maxHeight: "75vh", overflowY: "auto", paddingBottom: 40 }}>
            <div style={{ width: 36, height: 4, borderRadius: 2, background: "#444", margin: "10px auto 16px" }} />
            <h3 style={{ fontWeight: 800, fontSize: 18, color: "#fff", padding: "0 16px 16px" }}>Liked & Saved</h3>
            {likedItems.length === 0 && savedItems.length === 0 && (
              <p style={{ color: "#555", fontSize: 14, textAlign: "center", padding: "24px 0" }}>Like or save dishes to see them here</p>
            )}
            {likedItems.length > 0 && (
              <>
                <div style={{ padding: "0 16px 8px", fontSize: 12, color: "#a8a8a8", fontWeight: 700, letterSpacing: 1 }}>LIKED</div>
                {likedItems.map((item) => (
                  <div key={item.id} style={{ display: "flex", gap: 12, padding: "10px 16px", alignItems: "center" }}>
                    <div style={{ position: "relative", width: 50, height: 50, borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>
                      <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} sizes="50px" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: "#a8a8a8" }}>₹{item.price} · ❤️ Liked</div>
                    </div>
                  </div>
                ))}
              </>
            )}
            {savedItems.length > 0 && (
              <>
                <div style={{ padding: "8px 16px 8px", fontSize: 12, color: "#a8a8a8", fontWeight: 700, letterSpacing: 1 }}>SAVED</div>
                {savedItems.map((item) => (
                  <div key={item.id} style={{ display: "flex", gap: 12, padding: "10px 16px", alignItems: "center" }}>
                    <div style={{ position: "relative", width: 50, height: 50, borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>
                      <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} sizes="50px" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: "#a8a8a8" }}>₹{item.price} · 🔖 Saved</div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}

function CameraIcon() {
  return (
    <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  );
}
function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill={filled ? "#e11d48" : "none"} stroke={filled ? "#e11d48" : "currentColor"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
    </svg>
  );
}
