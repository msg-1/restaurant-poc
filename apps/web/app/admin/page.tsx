"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

// ── Credentials (POC — replace with real auth before going live) ──────────────
const CREDENTIALS: Record<string, "staff" | "admin"> = {
  "staff123": "staff",
  "admin999": "admin",
};

// ── Login screen ──────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: (role: "staff" | "admin") => void }) {
  const [pin, setPin]       = useState("");
  const [error, setError]   = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const role = CREDENTIALS[pin.trim()];
      if (role) { onLogin(role); }
      else { setError(true); setPin(""); }
      setLoading(false);
    }, 400);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 360, padding: "0 24px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>Spice Garden</div>
          <div style={{ fontSize: 13, color: "#737373", marginTop: 4 }}>Staff Portal</div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#a8a8a8", display: "block", marginBottom: 6, letterSpacing: 0.5, textTransform: "uppercase" }}>
              Access Code
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => { setPin(e.target.value); setError(false); }}
              placeholder="Enter your access code"
              autoComplete="off"
              style={{
                width: "100%", padding: "14px 16px", background: "#111",
                border: `1px solid ${error ? "#ef4444" : "#262626"}`,
                borderRadius: 10, color: "#fff", fontSize: 16,
                outline: "none", boxSizing: "border-box",
              }}
            />
            {error && (
              <div style={{ fontSize: 12, color: "#ef4444", marginTop: 6 }}>Incorrect access code. Please try again.</div>
            )}
          </div>

          <button
            type="submit"
            disabled={!pin.trim() || loading}
            style={{
              padding: "14px 0", background: pin.trim() ? "#f97316" : "#1a1a1a",
              border: "none", borderRadius: 10, color: pin.trim() ? "#fff" : "#525252",
              fontSize: 15, fontWeight: 700, cursor: pin.trim() ? "pointer" : "default",
              transition: "background 0.2s",
            }}
          >
            {loading ? "Verifying…" : "Sign In"}
          </button>
        </form>

        <div style={{ marginTop: 32, background: "#111", border: "1px solid #1a1a1a", borderRadius: 10, padding: "14px 16px" }}>
          <div style={{ fontSize: 11, color: "#525252", marginBottom: 8, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>POC Demo Codes</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
              <span style={{ color: "#a8a8a8" }}>👷 Staff</span>
              <span style={{ color: "#fff", fontFamily: "monospace", letterSpacing: 1 }}>staff123</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
              <span style={{ color: "#a8a8a8" }}>🔑 Admin</span>
              <span style={{ color: "#fff", fontFamily: "monospace", letterSpacing: 1 }}>admin999</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Types ─────────────────────────────────────────────────────────────────────
type OrderStatus = "served" | "preparing" | "pending";
type TableStatus = "active" | "paid" | "empty";
type PaymentStatus = "paid" | "unpaid";

interface Order {
  name: string; qty: number; price: number; status: OrderStatus;
}
interface TableData {
  id: string; label: string; seats: number; status: TableStatus;
  guests: number; checkedInAt: number;
  orders: Order[];
  waiterCalled: boolean; chatMessages: number; communityPosts: number;
  paymentStatus: PaymentStatus;
}

// ── Simulated table data for POC ──────────────────────────────────────────────
const TABLES: TableData[] = [
  {
    id: "A1", label: "Table A1", seats: 4, status: "active" as const,
    guests: 2, checkedInAt: Date.now() - 38 * 60000,
    orders: [
      { name: "Paneer Tikka", qty: 1, price: 320, status: "served" as const },
      { name: "Butter Chicken", qty: 1, price: 480, status: "preparing" as const },
      { name: "Garlic Naan", qty: 2, price: 80,  status: "served" as const },
      { name: "Mango Lassi",  qty: 2, price: 120, status: "served" as const },
    ],
    waiterCalled: true,
    chatMessages: 7,
    communityPosts: 1,
    paymentStatus: "unpaid" as const,
  },
  {
    id: "A2", label: "Table A2", seats: 2, status: "active" as const,
    guests: 2, checkedInAt: Date.now() - 62 * 60000,
    orders: [
      { name: "Veg Samosa",   qty: 2, price: 80,  status: "served" as const },
      { name: "Biryani",      qty: 2, price: 520, status: "served" as const },
      { name: "Masala Chai",  qty: 2, price: 60,  status: "served" as const },
      { name: "Gulab Jamun",  qty: 2, price: 160, status: "preparing" as const },
    ],
    waiterCalled: false,
    chatMessages: 3,
    communityPosts: 2,
    paymentStatus: "unpaid" as const,
  },
  {
    id: "B1", label: "Table B1", seats: 6, status: "active" as const,
    guests: 5, checkedInAt: Date.now() - 18 * 60000,
    orders: [
      { name: "Chicken 65",   qty: 2, price: 360, status: "preparing" as const },
      { name: "Palak Paneer", qty: 1, price: 320, status: "pending" as const },
      { name: "Dal Makhani",  qty: 1, price: 280, status: "pending" as const },
      { name: "Butter Roti",  qty: 4, price: 40,  status: "pending" as const },
    ],
    waiterCalled: false,
    chatMessages: 1,
    communityPosts: 0,
    paymentStatus: "unpaid" as const,
  },
  {
    id: "B2", label: "Table B2", seats: 4, status: "paid" as const,
    guests: 3, checkedInAt: Date.now() - 95 * 60000,
    orders: [
      { name: "Paneer Tikka", qty: 1, price: 320, status: "served" as const },
      { name: "Butter Chicken",qty: 1, price: 480, status: "served" as const },
      { name: "Garlic Naan",  qty: 3, price: 80,  status: "served" as const },
      { name: "Kheer",        qty: 2, price: 140, status: "served" as const },
    ],
    waiterCalled: false,
    chatMessages: 5,
    communityPosts: 3,
    paymentStatus: "paid" as const,
  },
  {
    id: "C1", label: "Table C1", seats: 2, status: "empty" as const,
    guests: 0, checkedInAt: 0,
    orders: [],
    waiterCalled: false, chatMessages: 0, communityPosts: 0,
    paymentStatus: "unpaid" as const,
  },
  {
    id: "C2", label: "Table C2", seats: 4, status: "empty" as const,
    guests: 0, checkedInAt: 0,
    orders: [],
    waiterCalled: false, chatMessages: 0, communityPosts: 0,
    paymentStatus: "unpaid" as const,
  },
];

function tableTotal(orders: (typeof TABLES)[0]["orders"]) {
  return orders.reduce((s, o) => s + o.price * o.qty, 0);
}

function elapsed(ms: number) {
  if (!ms) return "—";
  const mins = Math.floor((Date.now() - ms) / 60000);
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

const STATUS_COLOR: Record<TableStatus, string> = { active: "#22c55e", paid: "#3b82f6", empty: "#525252" };
const ORDER_STATUS_COLOR: Record<OrderStatus, string> = { served: "#22c55e", preparing: "#f97316", pending: "#a8a8a8" };

// ─────────────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [role, setRole]               = useState<"staff" | "admin" | null>(null);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  // Persist login across page refreshes
  useEffect(() => {
    const saved = localStorage.getItem("admin_role") as "staff" | "admin" | null;
    if (saved) setRole(saved);
  }, []);

  function handleLogin(r: "staff" | "admin") {
    localStorage.setItem("admin_role", r);
    setRole(r);
  }
  function handleLogout() {
    localStorage.removeItem("admin_role");
    setRole(null);
  }

  if (!role) return <LoginScreen onLogin={handleLogin} />;

  const currentRole = role;

  const activeTables  = TABLES.filter((t) => t.status === "active");
  const totalRevenue  = TABLES.reduce((s, t) => s + tableTotal(t.orders), 0);
  const pendingOrders = TABLES.flatMap((t) => t.orders).filter((o) => o.status !== "served").length;
  const waiterAlerts  = TABLES.filter((t) => t.waiterCalled).length;

  const selectedTableData = TABLES.find((t) => t.id === selectedTable);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: "#0a0a0a", color: "#fff", fontFamily: "system-ui, -apple-system, sans-serif" }}>

      {/* ── Top bar ── */}
      <header style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", height: 60, background: "#111", borderBottom: "1px solid #262626" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 22 }}>🌿</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: "#fff" }}>Spice Garden</div>
            <div style={{ fontSize: 11, color: "#737373" }}>Admin Dashboard</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Role badge */}
          <div style={{ padding: "7px 14px", background: "#1a1a1a", border: "1px solid #262626", borderRadius: 8, fontSize: 13, color: "#fff", fontWeight: 700 }}>
            {currentRole === "staff" ? "👷 Staff" : "🔑 Admin"}
          </div>

          {currentRole === "admin" && (
            <Link href="/admin/qr" style={{ padding: "7px 14px", background: "#1a1a1a", border: "1px solid #262626", borderRadius: 8, fontSize: 13, color: "#fff", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
              📱 QR Codes
            </Link>
          )}

          <button onClick={handleLogout} style={{ padding: "7px 14px", background: "transparent", border: "1px solid #262626", borderRadius: 8, fontSize: 13, color: "#a8a8a8", cursor: "pointer" }}>
            Sign out
          </button>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* ── Left panel: table list ── */}
        <aside style={{ width: 260, flexShrink: 0, background: "#111", borderRight: "1px solid #1a1a1a", display: "flex", flexDirection: "column", overflowY: "auto" }}>

          {/* Admin-only: stat strip */}
          {currentRole === "admin" && (
            <div style={{ padding: "14px 16px", borderBottom: "1px solid #1a1a1a" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { label: "Active Tables", value: activeTables.length, color: "#22c55e" },
                  { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, color: "#f97316" },
                  { label: "Pending Items", value: pendingOrders, color: "#eab308" },
                  { label: "Waiter Alerts", value: waiterAlerts, color: "#ef4444" },
                ].map((s) => (
                  <div key={s.label} style={{ background: "#1a1a1a", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 10, color: "#737373", marginTop: 2 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: "#525252", letterSpacing: 1, textTransform: "uppercase" }}>Tables</div>

          {TABLES.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTable(t.id === selectedTable ? null : t.id)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "12px 16px", background: selectedTable === t.id ? "#1a1a1a" : "transparent",
                border: "none", borderLeft: selectedTable === t.id ? "3px solid #f97316" : "3px solid transparent",
                cursor: "pointer", textAlign: "left", color: "#fff",
              }}
            >
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: STATUS_COLOR[t.status], flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{t.label}</div>
                <div style={{ fontSize: 11, color: "#737373" }}>
                  {t.status === "empty" ? "Empty" : t.status === "paid" ? "Paid & cleared" : `${t.guests} guests · ${elapsed(t.checkedInAt)}`}
                </div>
              </div>
              {t.waiterCalled && (
                <span style={{ fontSize: 16 }}>🔔</span>
              )}
              {t.status === "active" && (
                <div style={{ fontSize: 12, fontWeight: 700, color: "#f97316" }}>₹{tableTotal(t.orders).toLocaleString()}</div>
              )}
            </button>
          ))}
        </aside>

        {/* ── Right panel: detail ── */}
        <main style={{ flex: 1, overflowY: "auto", padding: 24 }}>

          {!selectedTableData ? (
            <Overview role={currentRole} />
          ) : (
            <TableDetail table={selectedTableData} role={currentRole} />
          )}

        </main>
      </div>
    </div>
  );
}

// ── Overview (no table selected) ──────────────────────────────────────────────
function Overview({ role }: { role: "staff" | "admin" }) {
  const activeTables = TABLES.filter((t) => t.status === "active");

  return (
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 20, color: "#fff" }}>
        {role === "staff" ? "Active Orders" : "Restaurant Overview"}
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {activeTables.map((t) => (
          <div key={t.id} style={{ background: "#111", border: "1px solid #1a1a1a", borderRadius: 12, padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{t.label}</div>
                <div style={{ fontSize: 12, color: "#737373", marginTop: 2 }}>{t.guests} guests · {elapsed(t.checkedInAt)} ago</div>
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {t.waiterCalled && <span title="Waiter called" style={{ fontSize: 18 }}>🔔</span>}
                <div style={{ background: "#1a2a1a", color: "#22c55e", borderRadius: 6, padding: "3px 8px", fontSize: 11, fontWeight: 700 }}>ACTIVE</div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
              {t.orders.map((o, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: ORDER_STATUS_COLOR[o.status], flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: "#d4d4d4" }}>{o.qty}× {o.name}</span>
                  </div>
                  <span style={{ fontSize: 12, color: "#737373" }}>₹{o.price * o.qty}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "1px solid #262626", paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13, color: "#a8a8a8" }}>Table total</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: "#f97316" }}>₹{tableTotal(t.orders).toLocaleString()}</span>
            </div>

            {role === "admin" && (
              <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                <div style={{ flex: 1, background: "#1a1a1a", borderRadius: 6, padding: "6px 10px", fontSize: 11, color: "#a8a8a8", textAlign: "center" }}>
                  💬 {t.chatMessages} messages
                </div>
                <div style={{ flex: 1, background: "#1a1a1a", borderRadius: 6, padding: "6px 10px", fontSize: 11, color: "#a8a8a8", textAlign: "center" }}>
                  📸 {t.communityPosts} posts
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {role === "admin" && (
        <div style={{ marginTop: 32 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 16 }}>Today&apos;s Summary</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
            {[
              { emoji: "🪑", label: "Tables served today", value: "6" },
              { emoji: "💰", label: "Total revenue", value: `₹${TABLES.reduce((s, t) => s + tableTotal(t.orders), 0).toLocaleString()}` },
              { emoji: "🍽️", label: "Dishes ordered", value: `${TABLES.flatMap((t) => t.orders).reduce((s, o) => s + o.qty, 0)}` },
              { emoji: "📸", label: "Community posts", value: `${TABLES.reduce((s, t) => s + t.communityPosts, 0)}` },
              { emoji: "💬", label: "Chat messages", value: `${TABLES.reduce((s, t) => s + t.chatMessages, 0)}` },
              { emoji: "✅", label: "Tables paid", value: `${TABLES.filter((t) => t.status === "paid").length}` },
            ].map((s) => (
              <div key={s.label} style={{ background: "#111", border: "1px solid #1a1a1a", borderRadius: 10, padding: "14px 16px" }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{s.emoji}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>{s.value}</div>
                <div style={{ fontSize: 11, color: "#737373", marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Table detail ──────────────────────────────────────────────────────────────
function TableDetail({ table, role }: { table: TableData; role: "staff" | "admin" }) {
  const [activeTab, setActiveTab] = useState<"orders" | "chat" | "media" | "payment">("orders");

  const tabs = role === "admin"
    ? (["orders", "chat", "media", "payment"] as const)
    : (["orders"] as const);

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>{table.label}</h2>
            <div style={{ background: STATUS_COLOR[table.status] + "22", color: STATUS_COLOR[table.status], borderRadius: 6, padding: "3px 8px", fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>{table.status}</div>
            {table.waiterCalled && <span style={{ fontSize: 20 }}>🔔</span>}
          </div>
          {table.status !== "empty" && (
            <div style={{ fontSize: 13, color: "#737373", marginTop: 4 }}>
              {table.guests} guests · checked in {elapsed(table.checkedInAt)} ago · {table.seats} seats
            </div>
          )}
        </div>
        {role === "admin" && table.status !== "empty" && (
          <div style={{ background: table.paymentStatus === "paid" ? "#1a2a1a" : "#2a1a0a", border: `1px solid ${table.paymentStatus === "paid" ? "#22c55e" : "#f97316"}`, borderRadius: 8, padding: "8px 14px", textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "#737373", marginBottom: 2 }}>Table Total</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: table.paymentStatus === "paid" ? "#22c55e" : "#f97316" }}>
              ₹{tableTotal(table.orders).toLocaleString()}
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, color: table.paymentStatus === "paid" ? "#22c55e" : "#f97316", marginTop: 2, textTransform: "uppercase" }}>
              {table.paymentStatus === "paid" ? "✓ Paid" : "Unpaid"}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      {tabs.length > 1 && (
        <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #262626", marginBottom: 20 }}>
          {tabs.map((t) => (
            <button key={t} onClick={() => setActiveTab(t as typeof activeTab)} style={{
              padding: "10px 18px", background: "none", border: "none", cursor: "pointer",
              fontSize: 13, fontWeight: activeTab === t ? 700 : 400,
              color: activeTab === t ? "#fff" : "#737373",
              borderBottom: activeTab === t ? "2px solid #f97316" : "2px solid transparent",
              textTransform: "capitalize",
            }}>
              {t === "orders" ? "🍽️ Orders" : t === "chat" ? "💬 Chat" : t === "media" ? "📸 Media" : "💳 Payment"}
            </button>
          ))}
        </div>
      )}

      {/* Orders tab */}
      {(activeTab === "orders" || role === "staff") && (
        <div>
          {table.status === "empty" ? (
            <div style={{ textAlign: "center", color: "#525252", padding: "60px 0", fontSize: 15 }}>Table is currently empty</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {table.orders.map((o, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, background: "#111", border: "1px solid #1a1a1a", borderRadius: 10, padding: "14px 16px" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: ORDER_STATUS_COLOR[o.status], flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{o.name}</div>
                    <div style={{ fontSize: 12, color: "#737373", marginTop: 2 }}>Qty: {o.qty} · ₹{o.price} each</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "#fff" }}>₹{o.price * o.qty}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: ORDER_STATUS_COLOR[o.status], marginTop: 2, textTransform: "capitalize" }}>{o.status}</div>
                  </div>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 8, borderTop: "1px solid #1a1a1a" }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#f97316" }}>
                  Total: ₹{tableTotal(table.orders).toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chat tab (admin only) */}
      {activeTab === "chat" && role === "admin" && (
        <ChatLog count={table.chatMessages} tableName={table.label} />
      )}

      {/* Media tab (admin only) */}
      {activeTab === "media" && role === "admin" && (
        <div>
          {table.communityPosts === 0 ? (
            <div style={{ textAlign: "center", color: "#525252", padding: "60px 0", fontSize: 15 }}>No media shared from this table yet</div>
          ) : (
            <div>
              <div style={{ fontSize: 14, color: "#a8a8a8", marginBottom: 16 }}>{table.communityPosts} photo{table.communityPosts !== 1 ? "s" : ""} shared to the community</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 8 }}>
                {Array.from({ length: table.communityPosts }).map((_, i) => (
                  <div key={i} style={{ aspectRatio: "1/1", background: "#1a1a1a", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>📸</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Payment tab (admin only) */}
      {activeTab === "payment" && role === "admin" && (
        <PaymentView table={table} />
      )}
    </div>
  );
}

// ── Chat log (simulated) ──────────────────────────────────────────────────────
function ChatLog({ count, tableName }: { count: number; tableName: string }) {
  const SAMPLE = [
    { from: "guest", text: "Is the Butter Chicken very spicy?" },
    { from: "chef",  text: "It's medium spice — we can adjust it on request!" },
    { from: "guest", text: "Can I get extra naan?" },
    { from: "chef",  text: "Of course, adding it to your order now." },
    { from: "guest", text: "When will the biryani be ready?" },
    { from: "chef",  text: "About 8–10 minutes, it's just finishing up 🍛" },
    { from: "guest", text: "Thank you!" },
  ].slice(0, count);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontSize: 13, color: "#737373", marginBottom: 4 }}>Conversation between {tableName} and chef</div>
      {SAMPLE.map((m, i) => (
        <div key={i} style={{ display: "flex", justifyContent: m.from === "guest" ? "flex-start" : "flex-end" }}>
          <div style={{
            maxWidth: "72%", padding: "10px 14px", borderRadius: 14,
            background: m.from === "guest" ? "#1a1a1a" : "#f97316",
            color: "#fff", fontSize: 14,
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, marginBottom: 4, opacity: 0.6, textTransform: "uppercase" }}>
              {m.from === "guest" ? "Guest" : "Chef"}
            </div>
            {m.text}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Payment view ──────────────────────────────────────────────────────────────
function PaymentView({ table }: { table: TableData }) {
  const subtotal = tableTotal(table.orders);
  const tax      = Math.round(subtotal * 0.05);
  const service  = Math.round(subtotal * 0.10);
  const total    = subtotal + tax + service;

  if (table.status === "empty") {
    return <div style={{ textAlign: "center", color: "#525252", padding: "60px 0" }}>Table is empty — no bill to show</div>;
  }

  return (
    <div style={{ maxWidth: 420 }}>
      <div style={{ background: "#111", border: "1px solid #1a1a1a", borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid #1a1a1a", fontWeight: 700, fontSize: 15 }}>Bill — {table.label}</div>
        <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
          {table.orders.map((o, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#d4d4d4" }}>
              <span>{o.qty}× {o.name}</span>
              <span>₹{o.price * o.qty}</span>
            </div>
          ))}
        </div>
        <div style={{ padding: "14px 18px", borderTop: "1px solid #1a1a1a", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#737373" }}>
            <span>Subtotal</span><span>₹{subtotal}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#737373" }}>
            <span>GST (5%)</span><span>₹{tax}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#737373" }}>
            <span>Service charge (10%)</span><span>₹{service}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, color: "#fff", paddingTop: 8, borderTop: "1px solid #262626" }}>
            <span>Total</span><span style={{ color: "#f97316" }}>₹{total.toLocaleString()}</span>
          </div>
        </div>
        <div style={{ padding: "14px 18px", borderTop: "1px solid #1a1a1a", display: "flex", gap: 10 }}>
          {table.paymentStatus === "paid" ? (
            <div style={{ flex: 1, textAlign: "center", padding: "12px", background: "#1a2a1a", borderRadius: 8, color: "#22c55e", fontWeight: 700 }}>
              ✓ Payment Received
            </div>
          ) : (
            <>
              <button style={{ flex: 1, padding: "12px", background: "#1a1a1a", border: "1px solid #262626", borderRadius: 8, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                💳 Card
              </button>
              <button style={{ flex: 1, padding: "12px", background: "#f97316", border: "none", borderRadius: 8, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                ✓ Mark Paid
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
