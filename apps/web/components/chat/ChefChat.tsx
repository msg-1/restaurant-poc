"use client";
import { useState, useEffect, useRef } from "react";
import { useStore } from "@/lib/store";

export default function ChefChat({ onClose }: { onClose: () => void }) {
  const messages     = useStore((s) => s.chatMessages);
  const sendMessage  = useStore((s) => s.sendMessage);
  const markChatRead = useStore((s) => s.markChatRead);
  const waiterCalled = useStore((s) => s.waiterCalled);
  const callWaiter   = useStore((s) => s.callWaiter);

  const [text, setText]           = useState("");
  const [showWaiterTip, setShowWaiterTip] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { markChatRead(); }, [markChatRead]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // Show "not satisfied?" hint after 2 chef replies
  const chefReplyCount = messages.filter((m) => m.from === "chef").length;
  useEffect(() => {
    if (chefReplyCount >= 2 && !waiterCalled) setShowWaiterTip(true);
  }, [chefReplyCount, waiterCalled]);

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed) return;
    sendMessage(trimmed);
    setText("");
  }

  function handleCallWaiter() {
    callWaiter();
    setShowWaiterTip(false);
  }

  function fmt(ts: number) {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", flexDirection: "column", background: "#000" }}>

      {/* Header */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", paddingTop: "calc(env(safe-area-inset-top,0px) + 14px)", borderBottom: "1px solid #1a1a1a", background: "#000" }}>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#fff", fontSize: 20, cursor: "pointer", padding: 4, touchAction: "manipulation" }}>←</button>
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#f97316,#ef4444)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>👨‍🍳</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>Chef</div>
          <div style={{ fontSize: 12, color: "#22c55e" }}>● Online</div>
        </div>
        {/* Call Waiter shortcut in header */}
        {!waiterCalled && (
          <button
            onClick={handleCallWaiter}
            style={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 20, padding: "6px 12px", color: "#fbbf24", fontSize: 12, fontWeight: 700, cursor: "pointer", touchAction: "manipulation", display: "flex", alignItems: "center", gap: 5 }}
          >
            🔔 Waiter
          </button>
        )}
        {waiterCalled && (
          <div style={{ background: "#14532d", borderRadius: 20, padding: "6px 12px", color: "#22c55e", fontSize: 12, fontWeight: 700 }}>
            ✓ On the way
          </div>
        )}
      </div>

      {/* Waiter called banner */}
      {waiterCalled && (
        <div style={{ background: "linear-gradient(135deg,#14532d,#166534)", padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <span style={{ fontSize: 18 }}>🔔</span>
          <div>
            <div style={{ color: "#86efac", fontWeight: 700, fontSize: 13 }}>Staff notified</div>
            <div style={{ color: "rgba(134,239,172,0.7)", fontSize: 11 }}>A waiter will be with you at your table shortly</div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: msg.from === "customer" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "78%", padding: "10px 14px",
              borderRadius: msg.from === "customer" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              background: msg.from === "customer" ? "linear-gradient(135deg,#f97316,#ef4444)" : "#1a1a1a",
              color: "#fff", fontSize: 14, lineHeight: 1.5,
            }}>
              {msg.text}
            </div>
            <span style={{ fontSize: 10, color: "#555", marginTop: 3, paddingLeft: 4, paddingRight: 4 }}>{fmt(msg.time)}</span>
          </div>
        ))}

        {/* "Not getting the answer?" nudge — appears after 2 chef replies */}
        {showWaiterTip && !waiterCalled && (
          <div style={{ alignSelf: "center", background: "#111", border: "1px solid #2a2a2a", borderRadius: 14, padding: "12px 16px", maxWidth: 280, textAlign: "center", margin: "4px 0" }}>
            <p style={{ color: "#a8a8a8", fontSize: 13, marginBottom: 10, lineHeight: 1.4 }}>Not finding the answer you need? A waiter can help you directly.</p>
            <button
              onClick={handleCallWaiter}
              style={{ background: "linear-gradient(135deg,#fbbf24,#f59e0b)", border: "none", color: "#000", borderRadius: 10, padding: "9px 18px", fontWeight: 800, fontSize: 13, cursor: "pointer", touchAction: "manipulation" }}
            >
              🔔 Call a Waiter
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ flexShrink: 0, padding: "10px 12px", paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 10px)", borderTop: "1px solid #1a1a1a", display: "flex", gap: 8, background: "#000" }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Message the chef…"
          style={{ flex: 1, background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 22, padding: "11px 16px", color: "#fff", fontSize: 14, outline: "none" }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim()}
          style={{ width: 44, height: 44, borderRadius: "50%", background: text.trim() ? "linear-gradient(135deg,#f97316,#ef4444)" : "#1a1a1a", border: "none", color: "#fff", cursor: text.trim() ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, touchAction: "manipulation" }}
        >
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
