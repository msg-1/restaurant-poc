"use client";
import { useState, useMemo } from "react";
import Image from "next/image";
import { useStore, type CommunityPost } from "@/lib/store";
import { menuItems, categories } from "@/lib/mockData";

export default function SearchPage() {
  const [tab, setTab]                   = useState<"menu" | "community">("menu");
  const [query, setQuery]               = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);

  const addToCart       = useStore((s) => s.addToCart);
  const communityPosts  = useStore((s) => s.communityPosts);

  const results = useMemo(() => {
    let items = activeCategory === "all" ? menuItems : menuItems.filter((m) => m.category === activeCategory);
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter((m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q));
    }
    return items;
  }, [query, activeCategory]);

  function timeAgo(ts: number) {
    const mins = Math.floor((Date.now() - ts) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  }

  return (
    <div style={{ background: "#000", minHeight: "100%" }}>

      {/* ── Tab switcher ── */}
      <div style={{ display: "flex", borderBottom: "1px solid #262626" }}>
        {(["menu", "community"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1, background: "none", border: "none",
              padding: "13px 0", cursor: "pointer", touchAction: "manipulation",
              color: tab === t ? "#fff" : "#737373",
              fontWeight: tab === t ? 700 : 400, fontSize: 14,
              borderBottom: tab === t ? "2px solid #fff" : "2px solid transparent",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            }}
          >
            {t === "menu" ? "🍽️ Menu" : "📸 Community"}
          </button>
        ))}
      </div>

      {/* ══════════ MENU TAB ══════════ */}
      {tab === "menu" && (
        <>
          {/* Search input */}
          <div style={{ padding: "12px 14px", borderBottom: "1px solid #262626" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#1a1a1a", borderRadius: 12, padding: "10px 14px" }}>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#a8a8a8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes..."
                style={{ background: "none", border: "none", outline: "none", color: "#fff", fontSize: 15, flex: 1 }}
              />
              {query && (
                <button onClick={() => setQuery("")} style={{ background: "none", border: "none", color: "#a8a8a8", cursor: "pointer", fontSize: 18 }}>×</button>
              )}
            </div>
          </div>

          {/* Category chips */}
          <div style={{ display: "flex", gap: 8, padding: "10px 14px", overflowX: "auto", borderBottom: "1px solid #262626", scrollbarWidth: "none" }}>
            {categories.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button key={cat.id} onClick={() => setActiveCategory(cat.id)} style={{
                  flexShrink: 0, background: isActive ? "#fff" : "#1a1a1a",
                  color: isActive ? "#000" : "#a8a8a8", border: "none",
                  borderRadius: 20, padding: "7px 16px", fontSize: 13, fontWeight: isActive ? 700 : 400,
                  cursor: "pointer", touchAction: "manipulation",
                }}>
                  {cat.emoji} {cat.name}
                </button>
              );
            })}
          </div>

          {/* Menu grid */}
          {results.length === 0 ? (
            <div style={{ textAlign: "center", color: "#a8a8a8", padding: "60px 20px", fontSize: 15 }}>No dishes found</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, padding: 2 }}>
              {results.map((item) => (
                <div key={item.id} style={{ position: "relative", aspectRatio: "1/1", background: "#111", overflow: "hidden" }}>
                  <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} sizes="33vw" />
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%)", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 6 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", lineHeight: 1.2 }}>{item.name}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: "#f97316" }}>₹{item.price}</span>
                      <button onClick={() => addToCart(item)} style={{ background: "#f97316", border: "none", color: "#fff", borderRadius: 6, padding: "3px 8px", fontSize: 10, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>+</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ══════════ COMMUNITY TAB ══════════ */}
      {tab === "community" && (
        <>
          {communityPosts.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: "80px 32px", textAlign: "center" }}>
              <span style={{ fontSize: 56 }}>📸</span>
              <p style={{ color: "#fff", fontWeight: 800, fontSize: 18 }}>No shared memories yet</p>
              <p style={{ color: "#555", fontSize: 14, lineHeight: 1.5 }}>Take a photo or video from the camera, then tap "Share to Community" to post it here.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, padding: 2 }}>
              {communityPosts.map((post) => (
                <button
                  key={post.id}
                  onClick={() => setSelectedPost(post)}
                  style={{ position: "relative", aspectRatio: "1/1", background: "#111", border: "none", padding: 0, cursor: "pointer", touchAction: "manipulation", overflow: "hidden" }}
                >
                  {post.type === "video" ? (
                    <>
                      <video src={post.src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} muted playsInline />
                      {/* Video play badge */}
                      <div style={{ position: "absolute", top: 6, right: 6, background: "rgba(0,0,0,0.6)", borderRadius: "50%", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width={10} height={10} viewBox="0 0 24 24" fill="#fff"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                      </div>
                    </>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={post.src} alt="community post" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                  )}
                  {/* Author + time overlay */}
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 55%)", display: "flex", alignItems: "flex-end", padding: "6px 7px" }}>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: "#fff", lineHeight: 1.2 }}>{post.authorName}</div>
                      <div style={{ fontSize: 9, color: "rgba(255,255,255,0.55)" }}>{timeAgo(post.createdAt)}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Full-screen community post viewer ── */}
      {selectedPost && (
        <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "#000", display: "flex", flexDirection: "column" }}>
          {/* Header */}
          <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", paddingTop: "calc(env(safe-area-inset-top,0px) + 14px)", background: "#000" }}>
            <button onClick={() => setSelectedPost(null)} style={{ background: "none", border: "none", color: "#fff", fontSize: 20, cursor: "pointer", padding: 4, touchAction: "manipulation" }}>←</button>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#f97316,#ef4444)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: "#fff" }}>
              {(selectedPost.authorName || "Y")[0].toUpperCase()}
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>{selectedPost.authorName}</div>
              <div style={{ color: "#737373", fontSize: 12 }}>{timeAgo(selectedPost.createdAt)}</div>
            </div>
          </div>

          {/* Media */}
          <div style={{ flex: 1, position: "relative", background: "#000" }}>
            {selectedPost.type === "video" ? (
              <video src={selectedPost.src} autoPlay loop playsInline controls style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selectedPost.src} alt="post" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
            )}
          </div>

          {/* Footer */}
          <div style={{ flexShrink: 0, padding: "16px 16px", paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 16px)", background: "#000", borderTop: "1px solid #1a1a1a" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 20 }}>{selectedPost.type === "video" ? "🎬" : "📸"}</span>
              <span style={{ color: "#a8a8a8", fontSize: 13 }}>Shared by <span style={{ color: "#fff", fontWeight: 700 }}>{selectedPost.authorName}</span> at the restaurant</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
