"use client";
import type { Category } from "@/lib/types";

interface Props {
  categories: Category[];
  active: string;
  onChange: (id: string) => void;
}

export default function StoriesBar({ categories, active, onChange }: Props) {
  return (
    <div style={{
      display: "flex", gap: 8, overflowX: "auto",
      padding: "10px 14px",
      borderBottom: "1px solid #262626",
    }}>
      {categories.map((cat) => {
        const isActive = cat.id === active;
        return (
          <button
            key={cat.id}
            onClick={() => onChange(cat.id)}
            style={{
              flexShrink: 0,
              background: isActive ? "#fff" : "transparent",
              color: isActive ? "#000" : "#a8a8a8",
              border: isActive ? "none" : "1px solid #333",
              borderRadius: 20,
              padding: "7px 16px",
              fontSize: 13,
              fontWeight: isActive ? 700 : 400,
              cursor: "pointer",
              transition: "all 0.15s",
              whiteSpace: "nowrap",
            }}
          >
            {cat.emoji} {cat.name}
          </button>
        );
      })}
    </div>
  );
}
