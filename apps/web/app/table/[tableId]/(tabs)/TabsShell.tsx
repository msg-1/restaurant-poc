"use client";
import { useState } from "react";
import Link from "next/link";
import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import CameraUI from "@/app/table/[tableId]/camera/CameraUI";
import ChefChat from "@/components/chat/ChefChat";
import { useStore } from "@/lib/store";

const STATUS_LABEL: Record<string, string> = {
  confirming: "⏳ Confirming your order…",
  preparing:  "🍳 Preparing your food…",
  ready:      "🔔 Your food is ready!",
};

export default function TabsShell({ children, tableId }: { children: React.ReactNode; tableId: string }) {
  const [chatOpen, setChatOpen] = useState(false);
  const orders            = useStore((s) => s.orders);
  const cameraOpen        = useStore((s) => s.cameraOpen);
  const cameraInitialMode = useStore((s) => s.cameraInitialMode);
  const openCamera        = useStore((s) => s.openCamera);
  const closeCamera       = useStore((s) => s.closeCamera);

  const activeOrder = orders.find((o) => o.status !== "delivered");

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100dvh", background: "#000", overflow: "hidden" }}>
      <TopBar
        tableId={tableId}
        showCamera
        onCameraOpen={openCamera}
        onChatOpen={() => setChatOpen(true)}
      />

      {/* Active order status banner */}
      {activeOrder && (
        <Link href={`/table/${tableId}/orders`} style={{ textDecoration: "none", flexShrink: 0 }}>
          <div style={{ background: activeOrder.status === "ready" ? "linear-gradient(135deg,#22c55e,#16a34a)" : "linear-gradient(135deg,#1d4ed8,#3b82f6)", padding: "7px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>{STATUS_LABEL[activeOrder.status] ?? ""}</span>
            <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 12 }}>View →</span>
          </div>
        </Link>
      )}

      <main style={{ flex: 1, overflowY: "auto", overflowX: "hidden", paddingBottom: 56 }}>
        {children}
      </main>
      <BottomNav tableId={tableId} />

      {cameraOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100 }}>
          <CameraUI tableId={tableId} onClose={closeCamera} initialMode={cameraInitialMode} />
        </div>
      )}

      {chatOpen && <ChefChat onClose={() => setChatOpen(false)} />}
    </div>
  );
}
