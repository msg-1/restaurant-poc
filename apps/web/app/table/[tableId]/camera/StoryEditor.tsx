"use client";
import { useState, useRef } from "react";
import type { OverlayItem } from "@/lib/store";

const FOOD_EMOJIS = [
  "🍕","🍔","🌮","🍜","🍛","🍱","🍣","🍝","🥘","🍲",
  "🍗","🥩","🍖","🥗","🍰","🧁","🍩","🍦","🍹","🧃",
  "☕","🔥","⭐","❤️","😍","🤤","👨‍🍳","🙌","✨","💯",
  "😋","👅","🥵","🤩","💥","🎉","👑","🌶️","🧄","🫕",
];

const TEXT_COLORS = ["#ffffff","#000000","#f97316","#ef4444","#22c55e","#3b82f6","#a855f7","#fbbf24","#ec4899","#06b6d4"];

export default function StoryEditor({
  src,
  onShare,
  onDiscard,
}: {
  src: string;
  onShare: (overlays: OverlayItem[]) => void;
  onDiscard: () => void;
}) {
  const [overlays, setOverlays]     = useState<OverlayItem[]>([]);
  const [tool, setTool]             = useState<"none" | "text" | "emoji">("none");
  const [textInput, setTextInput]   = useState("");
  const [textColor, setTextColor]   = useState("#ffffff");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOff, setDragOff]       = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  function addText() {
    if (!textInput.trim()) return;
    setOverlays((prev) => [...prev, {
      id: `t-${Date.now()}`,
      type: "text",
      content: textInput.trim(),
      x: 50, y: 50,
      color: textColor,
      fontSize: 26,
    }]);
    setTextInput("");
    setTool("none");
  }

  function addEmoji(emoji: string) {
    setOverlays((prev) => [...prev, {
      id: `e-${Date.now()}`,
      type: "emoji",
      content: emoji,
      x: 30 + Math.random() * 40,
      y: 30 + Math.random() * 40,
      color: "#fff",
      fontSize: 52,
    }]);
    setTool("none");
  }

  function removeOverlay(id: string) {
    setOverlays((prev) => prev.filter((o) => o.id !== id));
  }

  function onDragStart(e: React.TouchEvent, id: string) {
    e.stopPropagation();
    const rect = containerRef.current!.getBoundingClientRect();
    const ov   = overlays.find((o) => o.id === id)!;
    const tx   = e.touches[0].clientX;
    const ty   = e.touches[0].clientY;
    // offset = touch point relative to overlay center in screen pixels
    const ovScreenX = rect.left + (ov.x / 100) * rect.width;
    const ovScreenY = rect.top  + (ov.y / 100) * rect.height;
    setDragOff({ x: tx - ovScreenX, y: ty - ovScreenY });
    setDraggingId(id);
  }

  function onContainerMove(e: React.TouchEvent) {
    if (!draggingId || !containerRef.current) return;
    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const nx   = ((e.touches[0].clientX - dragOff.x - rect.left) / rect.width)  * 100;
    const ny   = ((e.touches[0].clientY - dragOff.y - rect.top)  / rect.height) * 100;
    setOverlays((prev) => prev.map((o) =>
      o.id === draggingId ? { ...o, x: Math.max(5, Math.min(95, nx)), y: Math.max(5, Math.min(95, ny)) } : o
    ));
  }

  return (
    <div
      ref={containerRef}
      style={{ position: "fixed", inset: 0, zIndex: 60, background: "#000", touchAction: "none", userSelect: "none" }}
      onTouchMove={onContainerMove}
      onTouchEnd={() => setDraggingId(null)}
    >
      {/* Background image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="story" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />

      {/* Overlay items */}
      {overlays.map((o) => (
        <div
          key={o.id}
          onTouchStart={(e) => onDragStart(e, o.id)}
          onDoubleClick={() => removeOverlay(o.id)}
          style={{
            position: "absolute",
            left: `${o.x}%`, top: `${o.y}%`,
            transform: "translate(-50%, -50%)",
            fontSize: o.fontSize,
            color: o.color,
            fontWeight: 900,
            textShadow: o.type === "text" ? "0 1px 6px rgba(0,0,0,0.9)" : "none",
            cursor: "grab",
            zIndex: 10,
            touchAction: "none",
            WebkitUserSelect: "none",
            lineHeight: 1.1,
            whiteSpace: "nowrap",
          }}
        >
          {o.content}
        </div>
      ))}

      {/* ── Top toolbar ── */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, zIndex: 20,
        paddingTop: "calc(env(safe-area-inset-top,0px) + 12px)",
        padding: "12px 16px",
        display: "flex", alignItems: "center", gap: 10,
        background: "linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)",
      }}>
        <button
          onClick={onDiscard}
          style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", fontSize: 17, cursor: "pointer", touchAction: "manipulation", display: "flex", alignItems: "center", justifyContent: "center" }}
        >✕</button>

        <div style={{ flex: 1 }} />

        {/* Text tool */}
        <button
          onClick={() => setTool(tool === "text" ? "none" : "text")}
          style={{
            width: 42, height: 42, borderRadius: 11,
            background: tool === "text" ? "#fff" : "rgba(255,255,255,0.18)",
            border: "none", color: tool === "text" ? "#000" : "#fff",
            fontSize: 17, fontWeight: 900, cursor: "pointer", touchAction: "manipulation",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >Aa</button>

        {/* Emoji tool */}
        <button
          onClick={() => setTool(tool === "emoji" ? "none" : "emoji")}
          style={{
            width: 42, height: 42, borderRadius: 11,
            background: tool === "emoji" ? "#fff" : "rgba(255,255,255,0.18)",
            border: "none", fontSize: 22, cursor: "pointer", touchAction: "manipulation",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >😊</button>

        {/* Remove last */}
        {overlays.length > 0 && (
          <button
            onClick={() => setOverlays((p) => p.slice(0, -1))}
            style={{ width: 42, height: 42, borderRadius: 11, background: "rgba(255,255,255,0.18)", border: "none", color: "#fff", fontSize: 18, cursor: "pointer", touchAction: "manipulation", display: "flex", alignItems: "center", justifyContent: "center" }}
          >↩</button>
        )}
      </div>

      {/* ── Text input panel ── */}
      {tool === "text" && (
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 20, background: "rgba(0,0,0,0.88)", backdropFilter: "blur(14px)", padding: "14px 14px", paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 14px)" }}>
          {/* Color swatches */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12, overflowX: "auto", paddingBottom: 2, scrollbarWidth: "none" }}>
            {TEXT_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setTextColor(c)}
                style={{
                  width: 28, height: 28, borderRadius: "50%", background: c, flexShrink: 0,
                  border: textColor === c ? "3px solid #fff" : "2px solid rgba(255,255,255,0.25)",
                  cursor: "pointer", touchAction: "manipulation",
                }}
              />
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              autoFocus
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addText()}
              placeholder="Type something…"
              style={{ flex: 1, background: "#111", border: "1px solid #2a2a2a", borderRadius: 12, padding: "11px 14px", color: textColor, fontSize: 15, outline: "none" }}
            />
            <button
              onClick={addText}
              style={{ background: "linear-gradient(135deg,#f97316,#ef4444)", border: "none", color: "#fff", borderRadius: 12, padding: "11px 18px", fontWeight: 700, fontSize: 15, cursor: "pointer", touchAction: "manipulation" }}
            >Add</button>
          </div>
        </div>
      )}

      {/* ── Emoji picker panel ── */}
      {tool === "emoji" && (
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 20, background: "rgba(0,0,0,0.88)", backdropFilter: "blur(14px)", padding: "16px 14px", paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 16px)" }}>
          <p style={{ color: "#666", fontSize: 12, marginBottom: 12 }}>Tap to place · Double-tap on canvas to remove</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {FOOD_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => addEmoji(emoji)}
                style={{ fontSize: 34, background: "none", border: "none", cursor: "pointer", touchAction: "manipulation", padding: 2, lineHeight: 1 }}
              >{emoji}</button>
            ))}
          </div>
        </div>
      )}

      {/* ── Bottom action bar ── */}
      {tool === "none" && (
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 20,
          padding: "16px 16px",
          paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 16px)",
          background: "linear-gradient(to top, rgba(0,0,0,0.65), transparent)",
          display: "flex", gap: 10, alignItems: "flex-end",
        }}>
          <button
            onClick={onDiscard}
            style={{ flex: 1, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", borderRadius: 14, padding: 14, fontSize: 15, fontWeight: 600, cursor: "pointer", touchAction: "manipulation" }}
          >Discard</button>
          <button
            onClick={() => onShare(overlays)}
            style={{ flex: 2, background: "linear-gradient(135deg,#f97316,#ef4444)", border: "none", color: "#fff", borderRadius: 14, padding: 14, fontWeight: 800, fontSize: 15, cursor: "pointer", touchAction: "manipulation" }}
          >Share to Story →</button>
        </div>
      )}

      {/* Drag hint */}
      {overlays.length > 0 && tool === "none" && (
        <div style={{ position: "absolute", top: "50%", left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 5 }}>
          <span style={{ color: "rgba(255,255,255,0.25)", fontSize: 11, background: "rgba(0,0,0,0.3)", borderRadius: 8, padding: "4px 10px" }}>Drag stickers · Double-tap to remove</span>
        </div>
      )}
    </div>
  );
}
