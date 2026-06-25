"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useStore } from "@/lib/store";
import type { MenuItem } from "@/lib/types";

interface Props { item: MenuItem; restaurantName: string }

type Slide = { kind: "image"; src: string } | { kind: "video"; src: string };

const MOCK_COMMENTS = [
  { user: "foodie_rahul",    text: "Absolutely love this dish! 🔥",              likes: 24, time: "2h" },
  { user: "spice.lover",     text: "Best I've had in Bangalore honestly",         likes: 17, time: "3h" },
  { user: "priya_eats",      text: "The flavours are so authentic ✨",            likes: 11, time: "5h" },
  { user: "delhi_diaries",   text: "Worth every rupee!",                          likes: 8,  time: "6h" },
  { user: "mumbai_foodblog", text: "Came here specifically for this 😍",          likes: 5,  time: "1d" },
];

export default function PostCard({ item, restaurantName }: Props) {
  // Build carousel slides: primary image → extra images → video last
  const slides: Slide[] = [
    { kind: "image", src: item.image },
    ...(item.images ?? []).map((src): Slide => ({ kind: "image", src })),
    ...(item.video ? [{ kind: "video" as const, src: item.video }] : []),
  ];

  const [slideIdx, setSlideIdx]     = useState(0);
  const [showMore, setShowMore]     = useState(false);
  const [heartAnim, setHeartAnim]   = useState(false);
  const [showMenu, setShowMenu]     = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [toast, setToast]           = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoError, setVideoError]     = useState(false);

  const touchStartX = useRef(0);
  const lastTapAt   = useRef(0);
  const videoRef    = useRef<HTMLVideoElement>(null);

  // Reset play state when slide changes
  useEffect(() => {
    setVideoPlaying(false);
    setVideoError(false);
  }, [slideIdx]);

  // React's `muted` prop doesn't update the DOM property after mount — set directly
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = videoMuted;
  }, [videoMuted]);

  const addToCart      = useStore((s) => s.addToCart);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const liked          = useStore((s) => s.liked);
  const saved          = useStore((s) => s.saved);
  const toggleLike     = useStore((s) => s.toggleLike);
  const toggleSave     = useStore((s) => s.toggleSave);
  const cart           = useStore((s) => s.cart);

  const qty     = cart.find((c) => c.item.id === item.id)?.qty ?? 0;
  const isLiked = liked.has(item.id);
  const isSaved = saved.has(item.id);

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 2200); }

  function handleDoubleTap() {
    toggleLike(item.id);
    if (!isLiked) { setHeartAnim(true); setTimeout(() => setHeartAnim(false), 700); }
  }

  function handleSave() {
    toggleSave(item.id);
    showToast(isSaved ? "Removed from saved" : "Saved to your collection ✓");
  }

  async function handleShare() {
    const text = `${item.name} — ₹${item.price} at ${restaurantName}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try { await navigator.share({ title: item.name, text, url: window.location.href }); } catch {}
    } else {
      navigator.clipboard?.writeText(text);
      showToast("Copied to clipboard!");
    }
  }

  function goPrevSlide() { setSlideIdx((i) => Math.max(0, i - 1)); }
  function goNextSlide() { setSlideIdx((i) => Math.min(slides.length - 1, i + 1)); }

  function onTouchStart(e: React.TouchEvent) { touchStartX.current = e.touches[0].clientX; }
  function onTouchEnd(e: React.TouchEvent) {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) { dx < 0 ? goNextSlide() : goPrevSlide(); return; }
    // Only fire like on genuine double-tap (two taps within 280ms)
    if (Math.abs(dx) < 10) {
      const now = Date.now();
      if (now - lastTapAt.current < 280) { handleDoubleTap(); lastTapAt.current = 0; }
      else { lastTapAt.current = now; }
    }
  }

  const likeCount   = item.reviews + (isLiked ? 1 : 0);
  const currentSlide = slides[slideIdx];

  return (
    <article style={{ borderBottom: "1px solid #262626", position: "relative" }}>
      {toast && (
        <div style={{ position: "absolute", top: 60, left: "50%", transform: "translateX(-50%)", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", color: "#fff", borderRadius: 20, padding: "8px 18px", fontSize: 13, fontWeight: 600, zIndex: 50, whiteSpace: "nowrap", border: "1px solid rgba(255,255,255,0.2)" }}>
          {toast}
        </div>
      )}

      {/* 3-dots sheet */}
      {showMenu && (
        <>
          <div onClick={() => setShowMenu(false)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.5)" }} />
          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 101, background: "#1a1a1a", borderRadius: "20px 20px 0 0", padding: "8px 0 40px" }}>
            <div style={{ width: 36, height: 4, borderRadius: 2, background: "#444", margin: "8px auto 16px" }} />
            {[
              { icon: "🔗", label: "Share this dish",            action: () => { setShowMenu(false); handleShare(); } },
              { icon: isLiked ? "💔" : "❤️", label: isLiked ? "Unlike" : "Like", action: () => { setShowMenu(false); handleDoubleTap(); } },
              { icon: "🔖", label: isSaved ? "Remove from saved" : "Save dish", action: () => { setShowMenu(false); handleSave(); } },
              { icon: "🛒", label: "Add to cart",                action: () => { setShowMenu(false); addToCart(item); showToast("Added to cart!"); } },
              { icon: "📋", label: "View allergens",             action: () => { setShowMenu(false); showToast("Allergens: " + (item.isVeg ? "Veg · dairy" : "Non-veg · gluten")); } },
              { icon: "⚠️", label: "Report issue",              action: () => { setShowMenu(false); showToast("Reported. Thank you!"); } },
            ].map(({ icon, label, action }) => (
              <button key={label} onClick={action} style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", background: "none", border: "none", color: label === "Report issue" ? "#ef4444" : "#fff", padding: "14px 24px", fontSize: 15, cursor: "pointer", textAlign: "left", touchAction: "manipulation" }}>
                <span style={{ fontSize: 20 }}>{icon}</span>{label}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Comments sheet */}
      {showComments && (
        <>
          <div onClick={() => setShowComments(false)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.6)" }} />
          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 101, background: "#111", borderRadius: "24px 24px 0 0", maxHeight: "70vh", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "10px 16px 8px", borderBottom: "1px solid #1a1a1a", flexShrink: 0 }}>
              <div style={{ width: 36, height: 4, borderRadius: 2, background: "#444", margin: "0 auto 12px" }} />
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#fff", textAlign: "center" }}>Comments</h3>
            </div>
            <div style={{ overflowY: "auto", flex: 1, padding: "8px 0" }}>
              {MOCK_COMMENTS.map((c, i) => (
                <div key={i} style={{ padding: "10px 16px", display: "flex", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(45deg,#f09433,#dc2743,#bc1888)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff", fontWeight: 700, flexShrink: 0 }}>
                    {c.user[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: "#fff" }}>{c.user} </span>
                    <span style={{ fontSize: 13, color: "#e2e2e2" }}>{c.text}</span>
                    <div style={{ display: "flex", gap: 12, marginTop: 4, alignItems: "center" }}>
                      <span style={{ fontSize: 11, color: "#555" }}>{c.time}</span>
                      <span style={{ fontSize: 11, color: "#555" }}>{c.likes} likes</span>
                      <button style={{ background: "none", border: "none", color: "#555", fontSize: 11, cursor: "pointer", padding: 0 }}>Reply</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: "10px 14px", paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 10px)", borderTop: "1px solid #1a1a1a", display: "flex", gap: 8, flexShrink: 0 }}>
              <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Add a comment…" style={{ flex: 1, background: "#1a1a1a", border: "1px solid #333", borderRadius: 20, padding: "10px 14px", color: "#fff", fontSize: 13, outline: "none" }} />
              <button onClick={() => { if (commentText.trim()) { showToast("Comment posted!"); setCommentText(""); } }} style={{ background: "linear-gradient(135deg,#f97316,#ef4444)", border: "none", color: "#fff", borderRadius: 20, padding: "10px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer", touchAction: "manipulation" }}>Post</button>
            </div>
          </div>
        </>
      )}

      {/* Post header */}
      <div style={{ display: "flex", alignItems: "center", padding: "10px 14px", gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 16 }}>
          {item.isVeg ? "🌿" : "🍖"}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#fff" }}>{restaurantName}</div>
          <div style={{ fontSize: 12, color: "#a8a8a8" }}>{item.category} · {item.isVeg ? "Veg" : "Non-veg"}</div>
        </div>
        <button onClick={() => setShowMenu(true)} style={{ background: "none", border: "none", color: "#fff", fontSize: 22, cursor: "pointer", padding: "0 4px", lineHeight: 1, touchAction: "manipulation" }}>⋯</button>
      </div>

      {/* ── Media carousel ── */}
      <div
        style={{ position: "relative", width: "100%", aspectRatio: "1/1", background: "#111", overflow: "hidden" }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {currentSlide.kind === "video" ? (
          <>
            <video
              ref={videoRef}
              key={currentSlide.src}
              src={currentSlide.src}
              poster={item.image}
              loop
              muted={videoMuted}
              playsInline
              onPlay={() => setVideoPlaying(true)}
              onPause={() => setVideoPlaying(false)}
              onError={() => setVideoError(true)}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
            />
            {/* Explicit play button — required on iOS when video isn't user-initiated */}
            {!videoPlaying && !videoError && (
              <button
                onClick={(e) => { e.stopPropagation(); videoRef.current?.play(); }}
                style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)", border: "none", cursor: "pointer", touchAction: "manipulation", zIndex: 4 }}
              >
                <div style={{ width: 68, height: 68, borderRadius: "50%", background: "rgba(255,255,255,0.92)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}>
                  <svg width={26} height={26} viewBox="0 0 24 24" fill="#000"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                </div>
              </button>
            )}
            {videoError && (
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", gap: 8, zIndex: 4 }}>
                <span style={{ fontSize: 36 }}>📵</span>
                <span style={{ color: "#a8a8a8", fontSize: 13 }}>Video unavailable</span>
              </div>
            )}
            {/* Pause button when playing */}
            {videoPlaying && (
              <button
                onClick={(e) => { e.stopPropagation(); videoRef.current?.pause(); }}
                style={{ position: "absolute", inset: 0, background: "transparent", border: "none", cursor: "pointer", touchAction: "manipulation", zIndex: 4 }}
              />
            )}
          </>
        ) : (
          <Image key={currentSlide.src} src={currentSlide.src} alt={item.name} fill style={{ objectFit: "cover" }} sizes="100vw" />
        )}

        {/* Double-tap heart animation */}
        {heartAnim && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <span style={{ fontSize: 80, animation: "heartPop 0.7s ease forwards" }}>❤️</span>
          </div>
        )}

        {/* Badges */}
        {(item.isPopular || item.isNew) && (
          <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
            {item.isPopular && <Badge label="🔥 Popular" />}
            {item.isNew     && <Badge label="✨ New" color="#22c55e" />}
          </div>
        )}

        {/* Video mute toggle — zIndex 6 so it sits above the invisible pause overlay (zIndex 4) */}
        {currentSlide.kind === "video" && (
          <button onClick={(e) => { e.stopPropagation(); setVideoMuted((m) => !m); }} style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.5)", border: "none", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, cursor: "pointer", touchAction: "manipulation", zIndex: 6 }}>
            {videoMuted ? "🔇" : "🔊"}
          </button>
        )}

        {/* Slide type badge (video indicator) */}
        {currentSlide.kind === "video" && (
          <div style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(0,0,0,0.6)", borderRadius: 8, padding: "3px 8px", display: "flex", alignItems: "center", gap: 4 }}>
            <svg width={10} height={10} viewBox="0 0 24 24" fill="#fff"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>VIDEO</span>
          </div>
        )}

        {/* Slide dots — only when multiple slides */}
        {slides.length > 1 && (
          <div style={{ position: "absolute", bottom: 10, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 5, pointerEvents: "none" }}>
            {slides.map((s, i) => (
              <div key={i} style={{
                width: s.kind === "video" ? 14 : (i === slideIdx ? 7 : 5),
                height: 5, borderRadius: 3,
                background: i === slideIdx ? "#fff" : "rgba(255,255,255,0.45)",
                transition: "all 0.2s",
              }} />
            ))}
          </div>
        )}

        {/* Slide count badge (top right, only when multiple) */}
        {slides.length > 1 && (
          <div style={{ position: "absolute", top: 10, right: currentSlide.kind === "video" ? 50 : 10, background: "rgba(0,0,0,0.55)", borderRadius: 12, padding: "3px 9px", fontSize: 11, color: "#fff", fontWeight: 700 }}>
            {slideIdx + 1}/{slides.length}
          </div>
        )}
      </div>

      {/* Action row */}
      <div style={{ padding: "10px 14px 4px", display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 14, flex: 1 }}>
          <div style={{ padding: 0, display: "flex", alignItems: "center", transform: heartAnim ? "scale(1.3)" : "scale(1)", transition: "transform 0.1s" }}>
            <svg width={24} height={24} viewBox="0 0 24 24" fill={isLiked ? "#e11d48" : "none"} stroke={isLiked ? "#e11d48" : "#fff"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
            </svg>
          </div>
          <button onClick={() => setShowComments(true)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", touchAction: "manipulation" }}>
            <svg width={23} height={23} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
          </button>
          <button onClick={handleShare} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", touchAction: "manipulation" }}>
            <svg width={23} height={23} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
        <button onClick={handleSave} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", touchAction: "manipulation" }}>
          <svg width={23} height={23} viewBox="0 0 24 24" fill={isSaved ? "#fff" : "none"} stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
          </svg>
        </button>
      </div>

      <div style={{ padding: "2px 14px", fontSize: 13, fontWeight: 700, color: "#fff" }}>{likeCount.toLocaleString()} likes</div>

      <div style={{ padding: "4px 14px 4px", fontSize: 13, color: "#fff", lineHeight: 1.5 }}>
        <span style={{ fontWeight: 700, marginRight: 6 }}>{item.name}</span>
        <span style={{ color: "#e2e2e2" }}>
          {showMore ? item.description : `${item.description.slice(0, 65)}${item.description.length > 65 ? "…" : ""}`}
        </span>
        {item.description.length > 65 && (
          <button onClick={() => setShowMore((s) => !s)} style={{ background: "none", border: "none", color: "#a8a8a8", cursor: "pointer", padding: 0, fontSize: 13 }}>
            {showMore ? " less" : " more"}
          </button>
        )}
      </div>

      <div style={{ padding: "2px 14px 4px", display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ color: "#fbbf24", fontSize: 13 }}>★ {item.rating}</span>
        <span style={{ color: "#737373", fontSize: 12 }}>({item.reviews} reviews)</span>
      </div>

      <div style={{ padding: "8px 14px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 20, fontWeight: 900, color: "#fff" }}>₹{item.price}</span>
        {qty === 0 ? (
          <button onClick={() => { addToCart(item); showToast("Added to cart!"); }} style={{ background: "linear-gradient(135deg,#f97316,#ef4444)", color: "#fff", border: "none", borderRadius: 10, padding: "10px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>
            Add to cart
          </button>
        ) : (
          <div style={{ display: "flex", alignItems: "center", borderRadius: 10, overflow: "hidden", background: "linear-gradient(135deg,#f97316,#ef4444)" }}>
            <button onClick={() => removeFromCart(item.id)} style={{ background: "none", border: "none", color: "#fff", padding: "10px 14px", fontSize: 18, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>−</button>
            <span style={{ color: "#fff", fontWeight: 800, minWidth: 24, textAlign: "center", fontSize: 15 }}>{qty}</span>
            <button onClick={() => addToCart(item)} style={{ background: "none", border: "none", color: "#fff", padding: "10px 14px", fontSize: 18, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>+</button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes heartPop {
          0%   { opacity: 0; transform: scale(0.3); }
          40%  { opacity: 1; transform: scale(1.1); }
          70%  { opacity: 1; transform: scale(0.9); }
          100% { opacity: 0; transform: scale(1);   }
        }
      `}</style>
    </article>
  );
}

function Badge({ label, color = "#fff" }: { label: string; color?: string }) {
  return (
    <span style={{ background: "rgba(0,0,0,0.6)", color, fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 20, backdropFilter: "blur(4px)" }}>
      {label}
    </span>
  );
}
