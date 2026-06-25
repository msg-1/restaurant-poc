"use client";
import { useState, use } from "react";
import Image from "next/image";
import { useStore } from "@/lib/store";
import { menuItems } from "@/lib/mockData";
import { restaurant } from "@/lib/mockData";

export default function ProfilePage({ params }: { params: Promise<{ tableId: string }> }) {
  const { tableId } = use(params);

  const userName   = useStore((s) => s.userName);
  const setUserName = useStore((s) => s.setUserName);
  const liked      = useStore((s) => s.liked);
  const saved      = useStore((s) => s.saved);
  const orders     = useStore((s) => s.orders);
  const addToCart  = useStore((s) => s.addToCart);

  const [editing, setEditing]   = useState(false);
  const [draft, setDraft]       = useState(userName);
  const [activeTab, setActiveTab] = useState<"saved" | "liked">("saved");
  const [toast, setToast]       = useState<string | null>(null);

  const savedItems = menuItems.filter((m) => saved.has(m.id));
  const likedItems = menuItems.filter((m) => liked.has(m.id));
  const displayName = userName.trim() || "Guest";
  const initials = displayName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  const totalSpend = orders.reduce((s, o) => s + o.subtotal + Math.round(o.subtotal * 0.05), 0);
  const totalItems = orders.reduce((s, o) => s + o.items.reduce((n, c) => n + c.qty, 0), 0);

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 2000); }

  function saveName() {
    setUserName(draft.trim());
    setEditing(false);
  }

  const gridItems = activeTab === "saved" ? savedItems : likedItems;

  return (
    <div style={{ background: "#000", minHeight: "100%", paddingBottom: 80 }}>
      {toast && (
        <div style={{ position: "fixed", top: 60, left: "50%", transform: "translateX(-50%)", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", color: "#fff", borderRadius: 20, padding: "8px 18px", fontSize: 13, fontWeight: 600, zIndex: 300, whiteSpace: "nowrap", border: "1px solid rgba(255,255,255,0.2)" }}>
          {toast}
        </div>
      )}

      {/* ── Profile header ── */}
      <div style={{ padding: "24px 20px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {/* Avatar */}
        <div style={{ width: 86, height: 86, borderRadius: "50%", background: "linear-gradient(135deg,#f97316,#ef4444)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "#fff", border: "3px solid #262626" }}>
          {initials || "👤"}
        </div>

        {/* Name */}
        {editing ? (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && saveName()}
              placeholder="Your name"
              style={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 10, padding: "8px 14px", color: "#fff", fontSize: 15, outline: "none", width: 180 }}
            />
            <button onClick={saveName} style={{ background: "linear-gradient(135deg,#f97316,#ef4444)", border: "none", color: "#fff", borderRadius: 10, padding: "8px 16px", fontWeight: 700, fontSize: 14, cursor: "pointer", touchAction: "manipulation" }}>Save</button>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>{displayName}</span>
            <button onClick={() => { setDraft(userName); setEditing(true); }} style={{ background: "none", border: "none", color: "#a8a8a8", cursor: "pointer", fontSize: 13, padding: 0, touchAction: "manipulation" }}>Edit</button>
          </div>
        )}

        <span style={{ fontSize: 13, color: "#a8a8a8" }}>Table {tableId} · {restaurant.name}</span>

        {/* Stats row */}
        <div style={{ display: "flex", gap: 32, marginTop: 4 }}>
          {[
            { label: "Saved",  value: savedItems.length },
            { label: "Liked",  value: likedItems.length },
            { label: "Orders", value: orders.length },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#fff" }}>{value}</span>
              <span style={{ fontSize: 12, color: "#a8a8a8" }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Session spend summary */}
        {orders.length > 0 && (
          <div style={{ background: "#111", borderRadius: 14, padding: "10px 20px", border: "1px solid #1a1a1a", display: "flex", gap: 24, marginTop: 4 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#f97316" }}>₹{totalSpend}</div>
              <div style={{ fontSize: 11, color: "#555" }}>Total spent</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>{totalItems}</div>
              <div style={{ fontSize: 11, color: "#555" }}>Items ordered</div>
            </div>
          </div>
        )}
      </div>

      {/* ── Tab switcher ── */}
      <div style={{ display: "flex", borderTop: "1px solid #262626", borderBottom: "1px solid #262626" }}>
        {(["saved", "liked"] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, background: "none", border: "none", padding: "12px 0", cursor: "pointer", touchAction: "manipulation", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, borderTop: activeTab === tab ? "2px solid #fff" : "2px solid transparent", marginTop: -1 }}>
            {tab === "saved"
              ? <svg width={20} height={20} viewBox="0 0 24 24" fill={activeTab === "saved" ? "#fff" : "none"} stroke={activeTab === "saved" ? "#fff" : "#737373"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
              : <svg width={20} height={20} viewBox="0 0 24 24" fill={activeTab === "liked" ? "#e11d48" : "none"} stroke={activeTab === "liked" ? "#e11d48" : "#737373"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
            }
            <span style={{ fontSize: 13, fontWeight: 600, color: activeTab === tab ? "#fff" : "#737373" }}>
              {tab === "saved" ? "Saved" : "Liked"}
            </span>
          </button>
        ))}
      </div>

      {/* ── Grid ── */}
      {gridItems.length === 0 ? (
        <div style={{ padding: "48px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 48 }}>{activeTab === "saved" ? "🔖" : "❤️"}</span>
          <p style={{ color: "#555", fontSize: 14 }}>
            {activeTab === "saved" ? "Save dishes to find them here" : "Like dishes to find them here"}
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, padding: 2 }}>
          {gridItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { addToCart(item); showToast(`${item.name} added to cart!`); }}
              style={{ position: "relative", aspectRatio: "1/1", background: "#111", border: "none", padding: 0, cursor: "pointer", touchAction: "manipulation", overflow: "hidden" }}
            >
              <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} sizes="33vw" />
              {/* Hover/tap overlay */}
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)", display: "flex", alignItems: "flex-end", padding: "6px 8px" }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", lineHeight: 1.2 }}>{item.name}</div>
                  <div style={{ fontSize: 10, color: "#f97316", fontWeight: 700 }}>₹{item.price}</div>
                </div>
              </div>
              {activeTab === "saved" && (
                <div style={{ position: "absolute", top: 6, right: 6 }}>
                  <svg width={14} height={14} viewBox="0 0 24 24" fill="#fff" stroke="#fff" strokeWidth={1.5}><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
