"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useStore } from "@/lib/store";
import { menuItems } from "@/lib/mockData";

type Slide = { kind: "image"; src: string } | { kind: "video"; src: string };

const MOCK_COMMENTS = [
  { user: "foodie_rahul",    text: "Absolutely love this! 🔥",       likes: 24, time: "2h" },
  { user: "spice.lover",    text: "Best dish in the whole menu",      likes: 17, time: "3h" },
  { user: "priya_eats",     text: "So authentic ✨",                  likes: 11, time: "5h" },
  { user: "delhi_diaries",  text: "Worth every rupee!",               likes: 8,  time: "6h" },
  { user: "mumbai_foodblog",text: "Came here just for this 😍",       likes: 5,  time: "1d" },
];

function buildSlides(item: typeof menuItems[number]): Slide[] {
  return [
    { kind: "image", src: item.image },
    ...(item.images ?? []).map((src): Slide => ({ kind: "image", src })),
    ...(item.video ? [{ kind: "video" as const, src: item.video }] : []),
  ];
}

export default function ReelsPage() {
  const [current,      setCurrent]      = useState(0);
  const [slideIdx,     setSlideIdx]     = useState(0);
  const [muted,        setMuted]        = useState(true);
  const [toast,        setToast]        = useState<string | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [commentText,  setCommentText]  = useState("");
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoError,   setVideoError]   = useState(false);

  const touchStartY = useRef(0);
  const touchStartX = useRef(0);
  const videoRef    = useRef<HTMLVideoElement>(null);
  const audioRef    = useRef<HTMLAudioElement>(null);
  const [musicOn, setMusicOn] = useState(false);

  // Fix: React's `muted` prop doesn't update the DOM property after mount — must set directly
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  // Pause music when leaving the page
  useEffect(() => () => { audioRef.current?.pause(); }, []);

  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (musicOn) { a.pause(); setMusicOn(false); }
    else { a.volume = 0.25; a.play().then(() => setMusicOn(true)).catch(() => {}); }
  }

  const addToCart      = useStore((s) => s.addToCart);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const liked          = useStore((s) => s.liked);
  const saved          = useStore((s) => s.saved);
  const toggleLike     = useStore((s) => s.toggleLike);
  const toggleSave     = useStore((s) => s.toggleSave);
  const cart           = useStore((s) => s.cart);

  const item   = menuItems[current];
  const slides = buildSlides(item);
  const slide  = slides[slideIdx] ?? slides[0];

  const qty     = cart.find((c) => c.item.id === item.id)?.qty ?? 0;
  const isLiked = liked.has(item.id);
  const isSaved = saved.has(item.id);

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 2000); }

  function goNextItem() {
    if (current < menuItems.length - 1) { setCurrent((c) => c + 1); setSlideIdx(0); setVideoPlaying(false); setVideoError(false); }
  }
  function goPrevItem() {
    if (current > 0) { setCurrent((c) => c - 1); setSlideIdx(0); setVideoPlaying(false); setVideoError(false); }
  }
  function goPrevSlide() {
    setVideoPlaying(false); setVideoError(false);
    if (slideIdx > 0) setSlideIdx((i) => i - 1); else goPrevItem();
  }
  function goNextSlide() {
    setVideoPlaying(false); setVideoError(false);
    if (slideIdx < slides.length - 1) setSlideIdx((i) => i + 1); else goNextItem();
  }

  function onTouchStart(e: React.TouchEvent) {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: React.TouchEvent) {
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    // Vertical swipe → change dish
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 60) {
      if (dy < 0) goNextItem(); else goPrevItem();
      return;
    }
    // Horizontal swipe → change slide within dish
    if (Math.abs(dx) > 50) {
      if (dx < 0) goNextSlide(); else goPrevSlide();
    }
  }

  async function handleShare() {
    const text = `${item.name} — ₹${item.price}`;
    if (navigator.share) {
      try { await navigator.share({ title: item.name, text, url: window.location.href }); } catch {}
    } else {
      await navigator.clipboard.writeText(text);
      showToast("Link copied!");
    }
  }

  return (
    <div style={{ height: "100%", background: "#000", position: "relative", overflow: "hidden" }}>
      {/* Toast */}
      {/* Background ambient music */}
      <audio ref={audioRef} src="https://assets.mixkit.co/music/preview/mixkit-restaurant-lounge-music-362.mp3" loop preload="none" />

      {toast && (
        <div style={{ position: "absolute", top: 20, left: "50%", transform: "translateX(-50%)", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", color: "#fff", borderRadius: 20, padding: "8px 18px", fontSize: 13, fontWeight: 600, zIndex: 50, whiteSpace: "nowrap", border: "1px solid rgba(255,255,255,0.2)" }}>
          {toast}
        </div>
      )}

      {/* Full-screen media */}
      <div
        style={{ position: "absolute", inset: 0 }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {slide.kind === "video" ? (
          <>
            <video
              ref={videoRef}
              key={`${item.id}-${slide.src}`}
              src={slide.src}
              poster={item.image}
              loop
              muted={muted}
              playsInline
              onPlay={() => setVideoPlaying(true)}
              onPause={() => setVideoPlaying(false)}
              onError={() => setVideoError(true)}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
            {/* Play button — shown when paused or not yet started */}
            {!videoPlaying && !videoError && (
              <button
                onClick={() => videoRef.current?.play()}
                style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.3)", border: "none", cursor: "pointer", touchAction: "manipulation", zIndex: 5 }}
              >
                <div style={{ width: 76, height: 76, borderRadius: "50%", background: "rgba(255,255,255,0.92)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 24px rgba(0,0,0,0.5)" }}>
                  <svg width={30} height={30} viewBox="0 0 24 24" fill="#000"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                </div>
              </button>
            )}
            {videoError && (
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, zIndex: 5 }}>
                <span style={{ fontSize: 48 }}>📵</span>
                <span style={{ color: "#a8a8a8", fontSize: 14 }}>Video unavailable</span>
              </div>
            )}
            {/* Invisible tap-to-pause when playing */}
            {videoPlaying && (
              <button
                onClick={() => videoRef.current?.pause()}
                style={{ position: "absolute", inset: 0, background: "transparent", border: "none", cursor: "pointer", touchAction: "manipulation", zIndex: 5 }}
              />
            )}
          </>
        ) : (
          <div style={{ position: "relative", width: "100%", height: "100%" }}>
            <Image key={`${item.id}-${slide.src}`} src={slide.src} alt={item.name} fill style={{ objectFit: "cover" }} sizes="100vw" priority />
          </div>
        )}
        {/* Gradient */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.3) 40%, transparent 70%)" }} />
      </div>

      {/* Top: dish progress dots (vertical nav) */}
      <div style={{ position: "absolute", top: 10, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 4, zIndex: 10 }}>
        {menuItems.map((_, i) => (
          <div key={i} onClick={() => { setCurrent(i); setSlideIdx(0); }} style={{ height: 2.5, width: i === current ? 24 : 6, borderRadius: 2, background: i === current ? "#fff" : "rgba(255,255,255,0.35)", cursor: "pointer", transition: "all 0.3s" }} />
        ))}
      </div>

      {/* Slide indicator (top right) — only when multiple slides */}
      {slides.length > 1 && (
        <div style={{ position: "absolute", top: 28, right: 100, zIndex: 10, background: "rgba(0,0,0,0.5)", borderRadius: 10, padding: "3px 9px", fontSize: 11, color: "#fff", fontWeight: 700 }}>
          {slideIdx + 1}/{slides.length}
        </div>
      )}

      {/* Music toggle */}
      <button onClick={toggleMusic} style={{ position: "absolute", top: 28, right: 56, zIndex: 10, background: musicOn ? "rgba(249,115,22,0.7)" : "rgba(0,0,0,0.4)", border: "none", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, touchAction: "manipulation" }}>
        {musicOn ? "🎵" : "🎵"}
      </button>

      {/* Video mute / unmute */}
      {slide.kind === "video" && (
        <button
          onClick={() => setMuted((m) => !m)}
          style={{ position: "absolute", top: 28, right: 14, zIndex: 10, background: "rgba(0,0,0,0.4)", border: "none", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, touchAction: "manipulation" }}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      )}

      {/* Slide type label */}
      {slide.kind === "video" && (
        <div style={{ position: "absolute", top: 38, left: "50%", transform: "translateX(-50%)", zIndex: 10, background: "rgba(0,0,0,0.55)", borderRadius: 10, padding: "3px 10px", display: "flex", alignItems: "center", gap: 5 }}>
          <svg width={10} height={10} viewBox="0 0 24 24" fill="#fff"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>VIDEO</span>
        </div>
      )}

      {/* Slide dots (bottom of media area) */}
      {slides.length > 1 && (
        <div style={{ position: "absolute", top: 26, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 5, zIndex: 10 }}>
          {slides.map((s, i) => (
            <div key={i} onClick={() => setSlideIdx(i)} style={{ width: i === slideIdx ? 16 : 5, height: 3, borderRadius: 2, background: i === slideIdx ? "#fff" : "rgba(255,255,255,0.4)", cursor: "pointer", transition: "all 0.2s" }} />
          ))}
        </div>
      )}

      {/* Left/right slide arrows (subtle, non-intrusive) */}
      {slides.length > 1 && (
        <>
          <button onClick={goPrevSlide} style={{ position: "absolute", left: 10, top: "42%", zIndex: 10, background: "rgba(0,0,0,0.35)", border: "none", color: slideIdx === 0 ? "rgba(255,255,255,0.2)" : "#fff", borderRadius: "50%", width: 34, height: 34, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, touchAction: "manipulation" }}>‹</button>
          <button onClick={goNextSlide} style={{ position: "absolute", left: 10, top: "52%", zIndex: 10, background: "rgba(0,0,0,0.35)", border: "none", color: slideIdx === slides.length - 1 ? "rgba(255,255,255,0.2)" : "#fff", borderRadius: "50%", width: 34, height: 34, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, touchAction: "manipulation" }}>›</button>
        </>
      )}

      {/* Right action panel */}
      <div style={{ position: "absolute", right: 14, bottom: 180, zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <button onClick={() => { toggleLike(item.id); if (!isLiked) showToast("Liked!"); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, touchAction: "manipulation" }}>
            <svg width={30} height={30} viewBox="0 0 24 24" fill={isLiked ? "#e11d48" : "none"} stroke={isLiked ? "#e11d48" : "#fff"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
            </svg>
          </button>
          <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>{(item.reviews + (isLiked ? 1 : 0)).toLocaleString()}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <button onClick={() => setShowComments(true)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, touchAction: "manipulation" }}>
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
          </button>
          <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>Comment</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <button onClick={handleShare} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, touchAction: "manipulation" }}>
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
          <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>Share</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <button onClick={() => { toggleSave(item.id); showToast(isSaved ? "Removed from saved" : "Saved to collection ✓"); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, touchAction: "manipulation" }}>
            <svg width={28} height={28} viewBox="0 0 24 24" fill={isSaved ? "#fff" : "none"} stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
            </svg>
          </button>
          <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>Save</span>
        </div>

        <div style={{ width: 36, height: 36, borderRadius: "50%", overflow: "hidden", border: "2px solid #fff", position: "relative" }}>
          <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} sizes="36px" />
        </div>
      </div>

      {/* Bottom content */}
      <div style={{ position: "absolute", bottom: 16, left: 14, right: 70, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
            {item.isVeg ? "🌿" : "🍖"}
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>spice.garden</span>
          {item.isNew && <span style={{ background: "#22c55e", color: "#fff", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 10 }}>NEW</span>}
        </div>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 4 }}>{item.name}</h2>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.5, marginBottom: 12 }}>{item.description}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <span style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>₹{item.price}</span>
            <span style={{ fontSize: 12, color: "#fbbf24", marginLeft: 8 }}>★ {item.rating}</span>
          </div>
          {qty === 0 ? (
            <button onClick={() => { addToCart(item); showToast("Added to cart!"); }} style={{ background: "linear-gradient(135deg,#f97316,#ef4444)", color: "#fff", border: "none", borderRadius: 12, padding: "11px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>
              Add to cart
            </button>
          ) : (
            <div style={{ display: "flex", alignItems: "center", borderRadius: 12, overflow: "hidden", background: "linear-gradient(135deg,#f97316,#ef4444)" }}>
              <button onClick={() => removeFromCart(item.id)} style={{ background: "none", border: "none", color: "#fff", padding: "11px 14px", fontSize: 18, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>−</button>
              <span style={{ color: "#fff", fontWeight: 800, minWidth: 24, textAlign: "center" }}>{qty}</span>
              <button onClick={() => addToCart(item)} style={{ background: "none", border: "none", color: "#fff", padding: "11px 14px", fontSize: 18, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>+</button>
            </div>
          )}
        </div>
      </div>

      {/* Vertical dish nav arrows */}
      <button onClick={goPrevItem} disabled={current === 0} style={{ position: "absolute", top: "40%", right: 10, zIndex: 10, background: "rgba(0,0,0,0.35)", border: "none", color: "#fff", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", opacity: current === 0 ? 0.2 : 0.7, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "manipulation" }}>↑</button>
      <button onClick={goNextItem} disabled={current === menuItems.length - 1} style={{ position: "absolute", top: "50%", right: 10, zIndex: 10, background: "rgba(0,0,0,0.35)", border: "none", color: "#fff", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", opacity: current === menuItems.length - 1 ? 0.2 : 0.7, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "manipulation" }}>↓</button>

      {/* Comments sheet */}
      {showComments && (
        <>
          <div onClick={() => setShowComments(false)} style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.6)" }} />
          <div style={{ position: "fixed", bottom: 56, left: 0, right: 0, zIndex: 201, background: "#111", borderRadius: "24px 24px 0 0", maxHeight: "60vh", display: "flex", flexDirection: "column" }}>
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
                    <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                      <span style={{ fontSize: 11, color: "#555" }}>{c.time}</span>
                      <span style={{ fontSize: 11, color: "#555" }}>{c.likes} likes</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: "10px 14px 16px", borderTop: "1px solid #1a1a1a", display: "flex", gap: 8, flexShrink: 0 }}>
              <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Add a comment…" style={{ flex: 1, background: "#1a1a1a", border: "1px solid #333", borderRadius: 20, padding: "10px 14px", color: "#fff", fontSize: 13, outline: "none" }} />
              <button onClick={() => { if (commentText.trim()) { showToast("Comment posted!"); setCommentText(""); setShowComments(false); } }} style={{ background: "linear-gradient(135deg,#f97316,#ef4444)", border: "none", color: "#fff", borderRadius: 20, padding: "10px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer", touchAction: "manipulation" }}>Post</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
