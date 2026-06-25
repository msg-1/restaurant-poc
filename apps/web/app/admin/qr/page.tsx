"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const TABLE_IDS = ["A1", "A2", "B1", "B2", "C1", "C2"];

function qrUrl(tableId: string, baseUrl: string) {
  const target = `${baseUrl}/table/${tableId}`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=12&color=000000&bgcolor=ffffff&data=${encodeURIComponent(target)}`;
}

export default function QRCodesPage() {
  const [baseUrl, setBaseUrl] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  function copyLink(tableId: string) {
    navigator.clipboard.writeText(`${baseUrl}/table/${tableId}`);
    setCopied(tableId);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff", fontFamily: "system-ui, -apple-system, sans-serif" }}>

      {/* Header */}
      <header style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 24px", height: 60, background: "#111", borderBottom: "1px solid #262626" }}>
        <Link href="/admin" style={{ background: "none", border: "none", color: "#a8a8a8", fontSize: 20, cursor: "pointer", textDecoration: "none" }}>←</Link>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Table QR Codes</div>
          <div style={{ fontSize: 11, color: "#737373" }}>Print or share — one per table</div>
        </div>
        <button
          onClick={() => window.print()}
          style={{ marginLeft: "auto", padding: "8px 16px", background: "#f97316", border: "none", borderRadius: 8, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}
        >
          🖨️ Print All
        </button>
      </header>

      <div style={{ padding: 24 }}>

        {/* Instructions */}
        <div style={{ background: "#111", border: "1px solid #1a1a1a", borderRadius: 12, padding: "14px 18px", marginBottom: 24, display: "flex", gap: 12, alignItems: "flex-start" }}>
          <span style={{ fontSize: 20, flexShrink: 0 }}>ℹ️</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>How to use</div>
            <div style={{ fontSize: 13, color: "#a8a8a8", lineHeight: 1.6 }}>
              Print each QR code and place it on the corresponding table. Guests scan it with any phone camera — no app needed. They&apos;ll be taken directly to the digital menu for that table.
            </div>
          </div>
        </div>

        {/* QR grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
          {TABLE_IDS.map((id) => (
            <div key={id} style={{ background: "#fff", borderRadius: 16, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center" }}>

              {/* Restaurant name + table label header */}
              <div style={{ width: "100%", background: "#f97316", padding: "12px 0", textAlign: "center" }}>
                <div style={{ fontWeight: 900, fontSize: 18, color: "#fff", letterSpacing: 0.5 }}>🌿 Spice Garden</div>
              </div>

              {/* QR code */}
              <div style={{ padding: "20px 20px 10px" }}>
                {baseUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrUrl(id, baseUrl)}
                    alt={`QR code for Table ${id}`}
                    width={200}
                    height={200}
                    style={{ display: "block", borderRadius: 8 }}
                  />
                ) : (
                  <div style={{ width: 200, height: 200, background: "#f5f5f5", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "#999", fontSize: 13 }}>Loading…</div>
                )}
              </div>

              {/* Table label */}
              <div style={{ paddingBottom: 16, textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 900, color: "#111", letterSpacing: 1 }}>TABLE {id}</div>
                <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>Scan to view menu &amp; order</div>
              </div>

              {/* Copy link button */}
              <button
                onClick={() => copyLink(id)}
                style={{ width: "100%", padding: "12px 0", background: copied === id ? "#22c55e" : "#f0f0f0", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, color: copied === id ? "#fff" : "#111", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
              >
                {copied === id ? "✓ Link copied!" : "🔗 Copy link"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          header { display: none !important; }
          body { background: #fff !important; }
          div[style*="0a0a0a"] { background: #fff !important; }
        }
      `}</style>
    </div>
  );
}
