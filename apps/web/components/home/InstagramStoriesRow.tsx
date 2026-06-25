"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { stories } from "@/lib/stories";
import { useStore, type OverlayItem } from "@/lib/store";

type ViewItem =
  | { kind: "user-group" }  // all user stories as one group
  | { kind: "restaurant"; id: string; image: string; bgColor: string; emoji: string; author: string; title: string; subtitle: string };

export default function InstagramStoriesRow() {
  const openCamera  = useStore((s) => s.openCamera);
  const userStories = useStore((s) => s.userStories);

  // Viewer state: which "group" is open + which slide within it
  const [activeGroup, setActiveGroup]  = useState<"user" | number | null>(null); // number = restaurant story index
  const [userSlide, setUserSlide]      = useState(0);   // index within userStories
  const [viewed, setViewed]            = useState<Set<string>>(new Set());
  const [progress, setProgress]        = useState(0);
  const [paused, setPaused]            = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  // Progress timer — resets whenever the active story changes
  const activeKey = activeGroup === "user" ? `user-${userSlide}` : activeGroup !== null ? `rest-${activeGroup}` : null;

  useEffect(() => {
    if (!activeKey || paused) return;
    setProgress(0);
    intervalRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { goNext(); return 0; }
        return p + 1.4;
      });
    }, 70);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, paused]);

  function closeViewer() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setActiveGroup(null);
    setProgress(0);
  }

  function openUserGroup(slideIdx = 0) {
    setActiveGroup("user");
    setUserSlide(slideIdx);
    setProgress(0);
    setViewed((v) => new Set([...v, "user-group"]));
  }

  function openRestaurantStory(idx: number) {
    setActiveGroup(idx);
    setProgress(0);
    setViewed((v) => new Set([...v, stories[idx].id]));
  }

  function goNext() {
    if (activeGroup === "user") {
      if (userSlide < userStories.length - 1) {
        setUserSlide((s) => s + 1);
        setProgress(0);
      } else {
        // After all user stories, move to first restaurant story
        if (stories.length > 0) openRestaurantStory(0);
        else closeViewer();
      }
    } else if (typeof activeGroup === "number") {
      if (activeGroup < stories.length - 1) openRestaurantStory(activeGroup + 1);
      else closeViewer();
    }
  }

  function goPrev() {
    if (activeGroup === "user") {
      if (userSlide > 0) { setUserSlide((s) => s - 1); setProgress(0); }
      else closeViewer();
    } else if (typeof activeGroup === "number") {
      if (activeGroup > 0) openRestaurantStory(activeGroup - 1);
      else if (userStories.length > 0) openUserGroup(userStories.length - 1);
      else closeViewer();
    }
  }

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    setPaused(true);
  }

  function onTouchEnd(e: React.TouchEvent) {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    setPaused(false);
    if (dy > 60 && Math.abs(dy) > Math.abs(dx)) { closeViewer(); return; }
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? goNext() : goPrev(); return; }
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const half = (e.currentTarget as HTMLElement).offsetWidth / 2;
      touchStartX.current < half ? goPrev() : goNext();
    }
  }

  function timeAgo(ts: number) {
    const mins = Math.floor((Date.now() - ts) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  }

  // Progress bars — total slides in current viewer
  const totalSlides = activeGroup === "user" ? userStories.length : stories.length;
  const currentSlide = activeGroup === "user" ? userSlide : (typeof activeGroup === "number" ? activeGroup : 0);

  const restaurantViewed = stories.every((s) => viewed.has(s.id));

  return (
    <>
      {/* ── Story bubbles row ── */}
      <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "12px 14px 14px", borderBottom: "1px solid #262626", scrollbarWidth: "none" }}>

        {/* Your Story bubble — ONE bubble regardless of how many stories */}
        <button
          onClick={() => userStories.length > 0 ? openUserGroup(0) : openCamera("STORY")}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0, background: "none", border: "none", cursor: "pointer", padding: 0, touchAction: "manipulation" }}
        >
          <div style={{
            padding: 2.5, borderRadius: "50%",
            background: userStories.length > 0
              ? (viewed.has("user-group") ? "#333" : "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)")
              : "none",
          }}>
            <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#1a1a1a", border: "2px solid #333", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
              {userStories.length > 0
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={userStories[0].imageDataUrl} alt="your story" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <span style={{ fontSize: 26 }}>🍽️</span>
              }
              {/* Always show + to add more */}
              <div style={{ position: "absolute", bottom: 0, right: 0, width: 20, height: 20, borderRadius: "50%", background: "#0095f6", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 900, lineHeight: 1 }}>+</div>
            </div>
          </div>
          <span style={{ fontSize: 11, color: "#fff", whiteSpace: "nowrap" }}>
            {userStories.length > 0 ? `Your story (${userStories.length})` : "Your story"}
          </span>
        </button>

        {/* Restaurant stories */}
        {stories.map((story, idx) => {
          const isViewed = viewed.has(story.id);
          return (
            <button
              key={story.id}
              onClick={() => openRestaurantStory(idx)}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0, background: "none", border: "none", cursor: "pointer", padding: 0, touchAction: "manipulation" }}
            >
              <div style={{ padding: 2.5, borderRadius: "50%", background: isViewed ? "#333" : "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)" }}>
                <div style={{ width: 60, height: 60, borderRadius: "50%", border: "2.5px solid #000", background: story.bgColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>
                  {story.emoji}
                </div>
              </div>
              <span style={{ fontSize: 11, color: isViewed ? "#737373" : "#fff", whiteSpace: "nowrap", maxWidth: 68, overflow: "hidden", textOverflow: "ellipsis" }}>
                {story.author}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Full-screen story viewer ── */}
      {activeGroup !== null && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 200, background: "#000", touchAction: "none" }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Background */}
          <div style={{ position: "absolute", inset: 0 }}>
            {activeGroup === "user" && userStories[userSlide] ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={userStories[userSlide].imageDataUrl} alt="story" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                {/* Render text/emoji overlays */}
                {userStories[userSlide].overlays.map((o: OverlayItem) => (
                  <div key={o.id} style={{ position: "absolute", left: `${o.x}%`, top: `${o.y}%`, transform: "translate(-50%,-50%)", fontSize: o.fontSize, color: o.color, fontWeight: 900, textShadow: o.type === "text" ? "0 1px 6px rgba(0,0,0,0.9)" : "none", pointerEvents: "none", zIndex: 5, whiteSpace: "nowrap" }}>
                    {o.content}
                  </div>
                ))}
              </>
            ) : typeof activeGroup === "number" && stories[activeGroup] ? (
              <Image src={stories[activeGroup].image} alt={stories[activeGroup].title} fill style={{ objectFit: "cover" }} sizes="100vw" priority />
            ) : null}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.05) 50%, rgba(0,0,0,0.25) 100%)" }} />
          </div>

          {/* Progress bars (one per slide in current group) */}
          <div style={{ position: "absolute", top: "max(env(safe-area-inset-top,0px), 12px)", left: 8, right: 8, display: "flex", gap: 3, paddingTop: 8, zIndex: 10 }}>
            {Array.from({ length: totalSlides }).map((_, i) => (
              <div key={i} style={{ flex: 1, height: 2.5, borderRadius: 2, background: "rgba(255,255,255,0.3)", overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 2, background: "#fff", width: i < currentSlide ? "100%" : i === currentSlide ? `${progress}%` : "0%" }} />
              </div>
            ))}
          </div>

          {/* Header */}
          <div style={{ position: "absolute", top: "max(env(safe-area-inset-top,0px), 12px)", left: 14, right: 14, paddingTop: 22, zIndex: 10, display: "flex", alignItems: "center", gap: 10 }}>
            {activeGroup === "user" && userStories[userSlide] ? (
              <div style={{ width: 34, height: 34, borderRadius: "50%", overflow: "hidden", border: "2px solid rgba(255,255,255,0.5)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={userStories[userSlide].imageDataUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            ) : typeof activeGroup === "number" && stories[activeGroup] ? (
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: stories[activeGroup].bgColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, border: "2px solid rgba(255,255,255,0.5)" }}>
                {stories[activeGroup].emoji}
              </div>
            ) : null}
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>
                {activeGroup === "user" && userStories[userSlide] ? (userStories[userSlide].authorName || "You") : typeof activeGroup === "number" ? stories[activeGroup]?.author : ""}
              </div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11 }}>
                {activeGroup === "user" && userStories[userSlide] ? timeAgo(userStories[userSlide].createdAt) : "Spice Garden · now"}
              </div>
            </div>
            <button onClick={closeViewer} style={{ marginLeft: "auto", background: "none", border: "none", color: "#fff", fontSize: 24, cursor: "pointer", padding: 4, touchAction: "manipulation" }}>✕</button>
          </div>

          {/* Nav hints */}
          <div style={{ position: "absolute", inset: 0, display: "flex", pointerEvents: "none", zIndex: 5 }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", paddingLeft: 12, opacity: 0.4 }}>
              <span style={{ color: "#fff", fontSize: 24 }}>‹</span>
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 12, opacity: 0.4 }}>
              <span style={{ color: "#fff", fontSize: 24 }}>›</span>
            </div>
          </div>

          {/* Bottom — restaurant story CTA */}
          {typeof activeGroup === "number" && stories[activeGroup] && (
            <div style={{ position: "absolute", bottom: 40, left: 20, right: 20, zIndex: 10 }}>
              <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 900, marginBottom: 6, textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>{stories[activeGroup].title}</h2>
              <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 15, lineHeight: 1.5, marginBottom: 16, textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}>{stories[activeGroup].subtitle}</p>
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1, background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", borderRadius: 12, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, border: "1px solid rgba(255,255,255,0.2)" }}>
                  <span style={{ fontSize: 16 }}>💬</span>
                  <span style={{ color: "#fff", fontSize: 13 }}>Send message</span>
                </div>
                <button onClick={closeViewer} style={{ background: "linear-gradient(135deg,#f97316,#ef4444)", border: "none", borderRadius: 12, padding: "10px 20px", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", touchAction: "manipulation" }}>
                  Order now
                </button>
              </div>
            </div>
          )}

          {/* Bottom — user story: add more */}
          {activeGroup === "user" && (
            <div style={{ position: "absolute", bottom: 40, left: 20, right: 20, zIndex: 10, display: "flex", justifyContent: "center" }}>
              <button
                onClick={() => { closeViewer(); openCamera("STORY"); }}
                style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", borderRadius: 30, padding: "12px 28px", fontSize: 14, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}
              >+ Add to your story</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
