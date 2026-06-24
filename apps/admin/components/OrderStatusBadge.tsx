const CONFIG: Record<string, { label: string; classes: string }> = {
  pending:   { label: 'Pending',   classes: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' },
  confirmed: { label: 'Confirmed', classes: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  preparing: { label: 'Preparing', classes: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
  ready:     { label: 'Ready',     classes: 'bg-green-500/15 text-green-400 border-green-500/30' },
  served:    { label: 'Served',    classes: 'bg-neutral-500/15 text-neutral-400 border-neutral-500/30' },
  paid:      { label: 'Paid',      classes: 'bg-neutral-500/15 text-neutral-400 border-neutral-500/30' },
  cancelled: { label: 'Cancelled', classes: 'bg-red-500/15 text-red-400 border-red-500/30' },
}

export default function OrderStatusBadge({ status }: { status: string }) {
  const cfg = CONFIG[status] ?? { label: status, classes: 'bg-neutral-700 text-neutral-300 border-neutral-600' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.classes}`}>
      {cfg.label}
    </span>
  )
}
