"use client";
import { useState, useMemo } from "react";
import InstagramStoriesRow from "@/components/home/InstagramStoriesRow";
import StoriesBar from "@/components/home/StoriesBar";
import PostCard from "@/components/home/PostCard";
import { restaurant, categories, menuItems } from "@/lib/mockData";

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = useMemo(
    () => activeCategory === "all" ? menuItems : menuItems.filter((m) => m.category === activeCategory),
    [activeCategory]
  );

  return (
    <div style={{ background: "#000" }}>
      {/* Instagram-style stories */}
      <InstagramStoriesRow />

      {/* Category filter as highlights */}
      <StoriesBar categories={categories} active={activeCategory} onChange={setActiveCategory} />

      {/* Feed */}
      {filtered.map((item) => (
        <PostCard key={item.id} item={item} restaurantName={restaurant.name} />
      ))}
    </div>
  );
}
