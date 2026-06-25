"use client";
import { useRef, useState, useEffect } from "react";
import StoryEditor from "./StoryEditor";
import { useStore } from "@/lib/store";

type Mode = "PHOTO" | "VIDEO" | "STORY";

export default function CameraUI({ tableId, onClose, initialMode = "PHOTO" }: { tableId: string; onClose?: () => void; initialMode?: Mode }) {
  const addUserStory      = useStore((s) => s.addUserStory);
  const addCommunityPost  = useStore((s) => s.addCommunityPost);
  const userName          = useStore((s) => s.userName);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [posted, setPosted] = useState(false);
  const [phase, setPhase] = useState<"idle" | "starting" | "live" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [mode, setMode] = useState<Mode>(initialMode);
  const [torch, setTorch] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Preview state — null means preview is hidden, camera stays running underneath
  const [preview, setPreview] = useState<{ src: string; isVideo: boolean } | null>(null);

  // Stop all camera tracks when the component unmounts (fixes green light staying on after close)
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  async function startCamera(facingMode: "environment" | "user") {
    setPhase("starting");
    setErrorMsg("");

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    if (!navigator?.mediaDevices?.getUserMedia) {
      setPhase("error");
      setErrorMsg("Camera not supported. Use Chrome or Safari on HTTPS.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      video.onloadedmetadata = () => {
        video.play().catch(() => {});
        setPhase("live");
      };
    } catch (err: unknown) {
      const name = (err as Error)?.name ?? "";
      let msg = "Could not access camera.";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        msg = "Camera permission denied.\n\nIn your browser settings, allow camera for this site, then tap Try again.";
      } else if (name === "NotFoundError") {
        msg = "No camera found on this device.";
      } else if (name === "NotReadableError") {
        msg = "Camera is in use by another app. Close it and try again.";
      } else if (name === "OverconstrainedError") {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          streamRef.current = stream;
          const video = videoRef.current!;
          video.srcObject = stream;
          video.onloadedmetadata = () => { video.play().catch(() => {}); setPhase("live"); };
          return;
        } catch { msg = "Camera could not start with these settings."; }
      }
      setPhase("error");
      setErrorMsg(msg);
    }
  }

  async function handleFlip() {
    const next = facing === "environment" ? "user" : "environment";
    setFacing(next);
    setTorch(false);
    await startCamera(next);
  }

  async function handleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torch;
    try {
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorch(next);
    } catch { /* unsupported — silently ignore */ }
  }

  function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    setPreview({ src: canvas.toDataURL("image/jpeg", 0.92), isVideo: false });
  }

  function startRecording() {
    const stream = streamRef.current;
    if (!stream) return;
    chunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported("video/webm") ? "video/webm" : "video/mp4";
    const rec = new MediaRecorder(stream, { mimeType });
    rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    rec.onstop = () => setPreview({ src: URL.createObjectURL(new Blob(chunksRef.current, { type: mimeType })), isVideo: true });
    rec.start(200);
    recorderRef.current = rec;
    setRecording(true);
    setSeconds(0);
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }

  function handleShutter() {
    if (mode === "VIDEO") { recording ? stopRecording() : startRecording(); }
    else capturePhoto();
  }

  function openGallery() { fileInputRef.current?.click(); }

  function onGalleryFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith("video/")) {
      setPreview({ src: URL.createObjectURL(file), isVideo: true });
    } else {
      const r = new FileReader();
      r.onload = (ev) => setPreview({ src: ev.target?.result as string, isVideo: false });
      r.readAsDataURL(file);
    }
    e.target.value = "";
  }

  async function handleRetake() {
    setPreview(null);
    const video = videoRef.current;
    const stream = streamRef.current;
    if (video && stream?.active) {
      // Re-attach stream — iOS Safari may have paused the video when the recorded-video preview played
      video.srcObject = stream;
      try { await video.play(); } catch { /* already playing */ }
    } else {
      // Stream died; restart camera from scratch
      await startCamera(facing);
    }
  }

  function handlePostCommunity() {
    if (!preview) return;
    addCommunityPost(
      preview.isVideo ? "video" : "photo",
      preview.src,
      userName.trim() || "You",
    );
    setPosted(true);
    setTimeout(() => { setPosted(false); setPreview(null); onClose?.(); }, 1400);
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000", display: "flex", flexDirection: "column" }}>
      <canvas ref={canvasRef} style={{ display: "none" }} />
      <input ref={fileInputRef} type="file" accept="image/*,video/*" style={{ display: "none" }} onChange={onGalleryFile} />

      {/* ── Top bar ── */}
      <div style={{ flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", paddingTop: "calc(env(safe-area-inset-top,0px) + 14px)", zIndex: 10 }}>
        <button onClick={() => { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; onClose?.(); }} style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", touchAction: "manipulation" }}>✕</button>
        {phase === "live" && (
          <button onClick={handleTorch} style={{ width: 42, height: 42, borderRadius: "50%", background: torch ? "#fbbf24" : "rgba(255,255,255,0.15)", border: "none", color: torch ? "#000" : "#fff", fontSize: 20, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", touchAction: "manipulation" }}>
            {torch ? "⚡" : "🔦"}
          </button>
        )}
      </div>

      {/* ── Viewfinder ── */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden", minHeight: 0 }}>
        {/* Video is ALWAYS in DOM — stream never stops */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: phase === "live" ? "block" : "none" }}
        />

        {phase === "idle" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <button onClick={() => startCamera(facing)} style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "rgba(255,255,255,0.08)", border: "2px dashed rgba(255,255,255,0.25)", borderRadius: 24, padding: "32px 48px", cursor: "pointer", touchAction: "manipulation", gap: 10 }}>
              <span style={{ fontSize: 52 }}>📷</span>
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>Tap to open camera</span>
            </button>
          </div>
        )}

        {phase === "starting" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#a8a8a8", fontSize: 15 }}>Opening camera…</span>
          </div>
        )}

        {phase === "error" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 32, textAlign: "center" }}>
            <span style={{ fontSize: 52 }}>📵</span>
            <p style={{ color: "#a8a8a8", fontSize: 14, lineHeight: 1.7, whiteSpace: "pre-line" }}>{errorMsg}</p>
            <button onClick={() => startCamera(facing)} style={{ background: "#f97316", border: "none", color: "#fff", borderRadius: 12, padding: "12px 28px", cursor: "pointer", fontSize: 14, fontWeight: 700, touchAction: "manipulation" }}>Try again</button>
          </div>
        )}

        {recording && (
          <div style={{ position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8, background: "rgba(0,0,0,0.6)", borderRadius: 20, padding: "6px 14px" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444" }} />
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 14, fontVariantNumeric: "tabular-nums" }}>
              {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>

      {/* ── Bottom controls ── */}
      <div style={{ flexShrink: 0, background: "#000", paddingBottom: "env(safe-area-inset-bottom,0px)", zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 28, padding: "14px 0 8px" }}>
          {(["STORY", "PHOTO", "VIDEO"] as Mode[]).map((m) => (
            <button key={m} onClick={() => setMode(m)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, letterSpacing: 1, fontWeight: mode === m ? 700 : 400, color: mode === m ? "#fff" : "#666", paddingBottom: 4, borderBottom: mode === m ? "2px solid #fff" : "2px solid transparent", touchAction: "manipulation" }}>
              {m}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "10px 48px 28px" }}>
          <button onClick={openGallery} style={{ width: 52, height: 52, background: "rgba(255,255,255,0.12)", border: "1.5px solid rgba(255,255,255,0.2)", borderRadius: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, touchAction: "manipulation" }}>🖼️</button>
          <button onClick={handleShutter} disabled={phase !== "live"} style={{ width: 78, height: 78, borderRadius: "50%", border: `4px solid ${mode === "VIDEO" ? "#ef4444" : "#fff"}`, background: "none", cursor: phase === "live" ? "pointer" : "not-allowed", padding: 0, opacity: phase === "live" ? 1 : 0.3, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "manipulation" }}>
            <div style={{ width: 64, height: 64, borderRadius: mode === "VIDEO" && recording ? "10px" : "50%", background: mode === "VIDEO" ? "#ef4444" : "#fff", transition: "all 0.18s", transform: recording ? "scale(0.65)" : "scale(1)" }} />
          </button>
          <button onClick={handleFlip} disabled={phase === "starting"} style={{ width: 52, height: 52, background: "rgba(255,255,255,0.12)", border: "1.5px solid rgba(255,255,255,0.2)", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, opacity: phase === "starting" ? 0.4 : 1, touchAction: "manipulation" }}>🔄</button>
        </div>
      </div>

      {/* ── Story editor — shown in STORY mode for photos ── */}
      {preview && mode === "STORY" && !preview.isVideo && (
        <StoryEditor
          src={preview.src}
          onShare={(overlays) => {
            addUserStory(preview.src, overlays, userName.trim() || "You");
            setPreview(null);
            onClose?.();
          }}
          onDiscard={() => setPreview(null)}
        />
      )}

      {/* ── Regular preview overlay (PHOTO / VIDEO modes, or video picked in STORY mode) ── */}
      {preview && (mode !== "STORY" || preview.isVideo) && (
        <div style={{ position: "absolute", inset: 0, zIndex: 50, background: "#000" }}>
          {preview.isVideo
            ? <video src={preview.src} autoPlay loop playsInline controls style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            // eslint-disable-next-line @next/next/no-img-element
            : <img src={preview.src} alt="preview" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          }

          {/* Success toast */}
          {posted && (
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "rgba(0,0,0,0.85)", borderRadius: 16, padding: "18px 28px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, zIndex: 10 }}>
              <span style={{ fontSize: 40 }}>✅</span>
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Shared to Community!</span>
            </div>
          )}

          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 20px", paddingBottom: "calc(env(safe-area-inset-bottom,0px) + 20px)", background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)", display: "flex", gap: 12 }}>
            <button
              onClick={handleRetake}
              style={{ flex: 1, background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", borderRadius: 14, padding: 15, fontSize: 15, fontWeight: 600, cursor: "pointer", touchAction: "manipulation" }}
            >Retake</button>
            <button
              onClick={handlePostCommunity}
              disabled={posted}
              style={{ flex: 1, background: posted ? "#22c55e" : "linear-gradient(135deg,#f97316,#ef4444)", border: "none", color: "#fff", borderRadius: 14, padding: 15, fontWeight: 700, fontSize: 15, cursor: posted ? "default" : "pointer", touchAction: "manipulation" }}
            >{posted ? "Shared ✓" : "Share to Community"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
