"use client";
import { useState, useEffect, use } from "react";
import Image from "next/image";
import { useStore } from "@/lib/store";
import type { OrderStatus } from "@/lib/store";

const STEPS: { key: OrderStatus; label: string; icon: string }[] = [
  { key: "confirming", label: "Order confirmed", icon: "✓" },
  { key: "preparing", label: "Preparing your food", icon: "🍳" },
  { key: "ready",     label: "Ready to serve!",   icon: "🔔" },
  { key: "delivered", label: "Enjoy your meal!",  icon: "🎉" },
];
const STEP_IDX: Record<OrderStatus, number> = { confirming: 0, preparing: 1, ready: 2, delivered: 3 };

function computeAutoStatus(placedAt: number): OrderStatus {
  const secs = (Date.now() - placedAt) / 1000;
  if (secs < 5)   return "confirming";
  if (secs < 120) return "preparing";
  return "ready";
}

export default function OrdersPage({ params }: { params: Promise<{ tableId: string }> }) {
  const { tableId } = use(params);

  const cart              = useStore((s) => s.cart);
  const orders            = useStore((s) => s.orders);
  const addToCart         = useStore((s) => s.addToCart);
  const removeFromCart    = useStore((s) => s.removeFromCart);
  const setCartNote       = useStore((s) => s.setCartNote);
  const placeOrder        = useStore((s) => s.placeOrder);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);
  const [noteOpen, setNoteOpen] = useState<string | null>(null);

  const [waiterCalled, setWaiterCalled] = useState(false);
  const [paySheet, setPaySheet] = useState(false);
  const [paidMethod, setPaidMethod] = useState<string | null>(null);

  // Auto-advance order status while on this page
  useEffect(() => {
    const interval = setInterval(() => {
      orders.forEach((o) => {
        if (o.status === "delivered") return;
        const auto = computeAutoStatus(o.placedAt);
        if (STEP_IDX[auto] > STEP_IDX[o.status]) updateOrderStatus(o.id, auto);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [orders, updateOrderStatus]);

  const activeOrders    = orders.filter((o) => o.status !== "delivered");
  const deliveredOrders = orders.filter((o) => o.status === "delivered");

  // Combined bill: all non-delivered orders + current cart
  const allBillItems = [
    ...orders.flatMap((o) => o.items),
    ...cart,
  ];
  const billSubtotal = allBillItems.reduce((s, c) => s + c.item.price * c.qty, 0);
  const billGst      = Math.round(billSubtotal * 0.05);
  const billTotal    = billSubtotal + billGst;

  const cartTotal  = cart.reduce((s, c) => s + c.item.price * c.qty, 0);
  const cartGst    = Math.round(cartTotal * 0.05);
  const cartGrand  = cartTotal + cartGst;

  const isEmpty = cart.length === 0 && orders.length === 0;

  function handlePlaceOrder() { placeOrder(tableId); }
  function handleCallWaiter() { setWaiterCalled(true); setTimeout(() => setWaiterCalled(false), 30000); }
  function handlePay(method: string) { setPaidMethod(method); setPaySheet(false); }

  if (paidMethod) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: 32, background: "#000" }}>
        <div style={{ fontSize: 72 }}>{paidMethod === "Cash" ? "💵" : "📱"}</div>
        <h2 style={{ fontSize: 26, fontWeight: 900, color: "#fff", textAlign: "center" }}>Payment Received!</h2>
        <p style={{ color: "#a8a8a8", textAlign: "center", fontSize: 15, lineHeight: 1.7 }}>
          {paidMethod === "Cash" ? "Please hand cash to our staff." : `Opening ${paidMethod}…`}<br/>
          Thank you for dining with us! 🙏<br/>
          <span style={{ color: "#f97316", fontWeight: 700 }}>Table {tableId}</span>
        </p>
        <button onClick={() => setPaidMethod(null)} style={{ background: "#1a1a1a", border: "1px solid #333", color: "#a8a8a8", borderRadius: 12, padding: "12px 28px", fontSize: 14, cursor: "pointer", marginTop: 8 }}>
          Back
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: "#000", minHeight: "100%", paddingBottom: 160 }}>

      {/* ── Waiter notification banner ── */}
      {waiterCalled && (
        <div style={{ background: "linear-gradient(135deg,#f97316,#ef4444)", padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>🔔</span>
          <span style={{ color: "#fff", fontWeight: 600, fontSize: 13 }}>Waiter has been notified! We'll be at Table {tableId} shortly.</span>
        </div>
      )}

      {isEmpty && (
        <div style={{ height: "70vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 32 }}>
          <div style={{ fontSize: 64 }}>🛒</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#fff" }}>Your cart is empty</h2>
          <p style={{ color: "#a8a8a8", fontSize: 14, textAlign: "center" }}>Browse the menu and add dishes to get started</p>
        </div>
      )}

      {/* ── Active Orders (status tracking) ── */}
      {activeOrders.length > 0 && (
        <div style={{ padding: "16px 14px 0" }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, color: "#fff", marginBottom: 12 }}>Active Orders</h2>
          {activeOrders.map((order) => {
            const stepIdx = STEP_IDX[order.status];
            return (
              <div key={order.id} style={{ background: "#111", borderRadius: 16, border: "1px solid #262626", marginBottom: 12, overflow: "hidden" }}>
                <div style={{ padding: "12px 14px 8px", borderBottom: "1px solid #1a1a1a", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontWeight: 800, fontSize: 14, color: "#fff" }}>{order.id}</span>
                    <span style={{ color: "#a8a8a8", fontSize: 12, marginLeft: 8 }}>{order.items.reduce((n, c) => n + c.qty, 0)} items · ₹{order.subtotal + Math.round(order.subtotal * 0.05)}</span>
                  </div>
                  {order.status === "ready" && (
                    <button onClick={() => updateOrderStatus(order.id, "delivered")} style={{ background: "#22c55e", border: "none", color: "#fff", borderRadius: 8, padding: "5px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>
                      Mark Delivered
                    </button>
                  )}
                </div>
                <div style={{ padding: "14px" }}>
                  {STEPS.map((step, i) => (
                    <div key={step.key} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: i < STEPS.length - 1 ? 14 : 0 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
                        background: i < stepIdx ? "#22c55e" : i === stepIdx ? (order.status === "ready" ? "#f97316" : "#3b82f6") : "#1a1a1a",
                        border: `2px solid ${i < stepIdx ? "#22c55e" : i === stepIdx ? (order.status === "ready" ? "#f97316" : "#3b82f6") : "#333"}`,
                        color: i <= stepIdx ? "#fff" : "#555",
                      }}>
                        {i < stepIdx ? "✓" : step.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: 13, fontWeight: i === stepIdx ? 700 : 400, color: i <= stepIdx ? "#fff" : "#555" }}>
                          {step.label}
                        </span>
                        {i === stepIdx && order.status === "preparing" && (
                          <span style={{ marginLeft: 6, fontSize: 12, color: "#60a5fa" }}>•••</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Items in this order */}
                <div style={{ borderTop: "1px solid #1a1a1a", padding: "10px 14px", display: "flex", gap: 8, overflowX: "auto" }}>
                  {order.items.map((c) => (
                    <div key={c.item.id} style={{ position: "relative", width: 48, height: 48, borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
                      <Image src={c.item.image} alt={c.item.name} fill style={{ objectFit: "cover" }} sizes="48px" />
                      {c.qty > 1 && (
                        <div style={{ position: "absolute", bottom: 2, right: 2, background: "#f97316", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 9, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{c.qty}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Current Cart ── */}
      {cart.length > 0 && (
        <div style={{ padding: "16px 14px 0" }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, color: "#fff", marginBottom: 4 }}>Your Cart</h2>
          <p style={{ color: "#a8a8a8", fontSize: 12, marginBottom: 12 }}>Table {tableId} · {cart.reduce((n, c) => n + c.qty, 0)} items</p>
          <div style={{ background: "#111", borderRadius: 16, border: "1px solid #262626", overflow: "hidden" }}>
            {cart.map((c, i) => (
              <div key={c.item.id} style={{ display: "flex", gap: 12, padding: "12px 14px", borderBottom: i < cart.length - 1 ? "1px solid #1a1a1a" : "none", alignItems: "center" }}>
                <div style={{ position: "relative", width: 60, height: 60, borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>
                  <Image src={c.item.image} alt={c.item.name} fill style={{ objectFit: "cover" }} sizes="60px" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "#fff", marginBottom: 2 }}>{c.item.name}</div>
                  <div style={{ color: "#a8a8a8", fontSize: 12 }}>₹{c.item.price} each</div>
                  <div style={{ fontWeight: 700, color: "#f97316", fontSize: 13, marginTop: 1 }}>₹{c.item.price * c.qty}</div>
                  {/* Special instructions */}
                  {noteOpen === c.item.id ? (
                    <input
                      autoFocus
                      placeholder="e.g. no onions, extra spicy…"
                      defaultValue={c.note ?? ""}
                      onBlur={(e) => { setCartNote(c.item.id, e.target.value); setNoteOpen(null); }}
                      style={{ marginTop: 6, width: "100%", background: "#0a0a0a", border: "1px solid #333", borderRadius: 8, padding: "6px 10px", color: "#fff", fontSize: 12, outline: "none" }}
                    />
                  ) : (
                    <button onClick={() => setNoteOpen(c.item.id)} style={{ background: "none", border: "none", color: c.note ? "#f97316" : "#555", fontSize: 12, cursor: "pointer", padding: 0, marginTop: 4, touchAction: "manipulation", textAlign: "left" }}>
                      {c.note ? `📝 ${c.note}` : "+ Add special instructions"}
                    </button>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", background: "#1a1a1a", borderRadius: 10, overflow: "hidden" }}>
                  <button onClick={() => removeFromCart(c.item.id)} style={{ background: "none", border: "none", color: "#fff", padding: "7px 12px", fontSize: 18, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>−</button>
                  <span style={{ fontWeight: 800, minWidth: 20, textAlign: "center", color: "#fff", fontSize: 14 }}>{c.qty}</span>
                  <button onClick={() => addToCart(c.item)} style={{ background: "none", border: "none", color: "#fff", padding: "7px 12px", fontSize: 18, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" }}>+</button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={handlePlaceOrder} style={{ width: "100%", background: "linear-gradient(135deg,#f97316,#ef4444)", color: "#fff", border: "none", borderRadius: 14, padding: "15px", fontSize: 15, fontWeight: 800, cursor: "pointer", touchAction: "manipulation", marginTop: 12, boxShadow: "0 4px 24px rgba(249,115,22,0.4)" }}>
            Place Order · ₹{cartGrand}
          </button>
        </div>
      )}

      {/* ── Order History (delivered) ── */}
      {deliveredOrders.length > 0 && (
        <div style={{ padding: "16px 14px 0" }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#a8a8a8", marginBottom: 10 }}>Past Orders</h3>
          {deliveredOrders.map((order) => (
            <div key={order.id} style={{ background: "#111", borderRadius: 12, border: "1px solid #1a1a1a", marginBottom: 8, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: 13, color: "#a8a8a8" }}>{order.id}</span>
                <span style={{ color: "#555", fontSize: 12, marginLeft: 8 }}>{order.items.reduce((n, c) => n + c.qty, 0)} items</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "#22c55e", fontSize: 12, fontWeight: 600 }}>✓ Delivered</span>
                <span style={{ color: "#a8a8a8", fontSize: 13, fontWeight: 700 }}>₹{order.subtotal + Math.round(order.subtotal * 0.05)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Bill Summary (all orders combined) ── */}
      {orders.length > 0 && (
        <div style={{ margin: "16px 14px 0", background: "#111", borderRadius: 16, padding: 16, border: "1px solid #262626" }}>
          <h3 style={{ fontWeight: 800, fontSize: 16, color: "#fff", marginBottom: 14 }}>Complete Bill</h3>
          {orders.map((order) => (
            <div key={order.id}>
              <div style={{ fontSize: 11, color: "#555", fontWeight: 700, letterSpacing: 1, marginBottom: 6, marginTop: 4 }}>{order.id}</div>
              {order.items.map((c) => (
                <div key={c.item.id + order.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: "#a8a8a8" }}>{c.item.name} × {c.qty}</span>
                  <span style={{ fontSize: 13, color: "#e2e2e2" }}>₹{c.item.price * c.qty}</span>
                </div>
              ))}
            </div>
          ))}
          {cart.length > 0 && (
            <>
              <div style={{ fontSize: 11, color: "#555", fontWeight: 700, letterSpacing: 1, marginBottom: 6, marginTop: 4 }}>PENDING CART</div>
              {cart.map((c) => (
                <div key={c.item.id + "cart"} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: "#a8a8a8" }}>{c.item.name} × {c.qty}</span>
                  <span style={{ fontSize: 13, color: "#e2e2e2" }}>₹{c.item.price * c.qty}</span>
                </div>
              ))}
            </>
          )}
          <div style={{ borderTop: "1px solid #262626", marginTop: 10, paddingTop: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: "#a8a8a8" }}>Subtotal</span>
              <span style={{ fontSize: 13, color: "#e2e2e2" }}>₹{billSubtotal}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: "#a8a8a8" }}>GST (5%)</span>
              <span style={{ fontSize: 13, color: "#e2e2e2" }}>₹{billGst}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>Grand Total</span>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#f97316" }}>₹{billTotal}</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Fixed action bar ── */}
      <div style={{ position: "fixed", bottom: 56, left: 0, right: 0, background: "linear-gradient(to top, #000 70%, transparent)", padding: "16px 14px 10px", display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Call Waiter */}
        <button onClick={handleCallWaiter} style={{ width: "100%", background: waiterCalled ? "#1a2a1a" : "#1a1a1a", border: `1px solid ${waiterCalled ? "#22c55e" : "#333"}`, color: waiterCalled ? "#22c55e" : "#fff", borderRadius: 14, padding: "13px", fontSize: 14, fontWeight: 700, cursor: "pointer", touchAction: "manipulation", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <span>{waiterCalled ? "✓" : "🔔"}</span>
          {waiterCalled ? "Waiter Notified!" : "Call Waiter"}
        </button>

        {/* Pay Now */}
        {orders.length > 0 && (
          <button onClick={() => setPaySheet(true)} style={{ width: "100%", background: "linear-gradient(135deg,#f97316,#ef4444)", color: "#fff", border: "none", borderRadius: 14, padding: "15px", fontSize: 15, fontWeight: 800, cursor: "pointer", touchAction: "manipulation", boxShadow: "0 4px 24px rgba(249,115,22,0.4)" }}>
            Pay Now · ₹{billTotal}
          </button>
        )}
      </div>

      {/* ── Payment bottom sheet ── */}
      {paySheet && (
        <>
          <div onClick={() => setPaySheet(false)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.7)" }} />
          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 101, background: "#111", borderRadius: "24px 24px 0 0", padding: "8px 0 48px" }}>
            <div style={{ width: 36, height: 4, borderRadius: 2, background: "#444", margin: "10px auto 20px" }} />
            <h3 style={{ fontWeight: 800, fontSize: 18, color: "#fff", textAlign: "center", marginBottom: 4 }}>Choose Payment</h3>
            <p style={{ color: "#a8a8a8", fontSize: 13, textAlign: "center", marginBottom: 24 }}>Total · ₹{billTotal} · Table {tableId}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 16px" }}>
              {[
                { label: "Google Pay",  icon: "🟢", color: "#22c55e" },
                { label: "PhonePe",    icon: "🟣", color: "#8b5cf6" },
                { label: "Cash",       icon: "💵", color: "#fbbf24" },
              ].map(({ label, icon, color }) => (
                <button key={label} onClick={() => handlePay(label)} style={{ display: "flex", alignItems: "center", gap: 14, background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 14, padding: "16px", cursor: "pointer", touchAction: "manipulation", width: "100%" }}>
                  <span style={{ fontSize: 28 }}>{icon}</span>
                  <span style={{ fontWeight: 700, fontSize: 16, color: "#fff", flex: 1, textAlign: "left" }}>{label}</span>
                  <span style={{ color }}>→</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
