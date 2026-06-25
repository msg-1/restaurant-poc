export interface Story {
  id: string;
  author: string;
  emoji: string;
  bgColor: string;
  image: string;
  title: string;
  subtitle: string;
  viewed: boolean;
}

export const stories: Story[] = [
  {
    id: "s1", author: "Today's Special", emoji: "⭐", viewed: false,
    bgColor: "linear-gradient(135deg,#f97316,#ef4444)",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80",
    title: "Today's Special", subtitle: "Mutton Rogan Josh — only 6 portions left!",
  },
  {
    id: "s2", author: "Happy Hour", emoji: "🍹", viewed: false,
    bgColor: "linear-gradient(135deg,#8b5cf6,#ec4899)",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=800&q=80",
    title: "Happy Hour 5–7 PM", subtitle: "20% off all drinks and starters",
  },
  {
    id: "s3", author: "Chef's Pick", emoji: "👨‍🍳", viewed: false,
    bgColor: "linear-gradient(135deg,#06b6d4,#3b82f6)",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    title: "Chef Recommends", subtitle: "Slow-cooked lamb — marinated 24 hrs",
  },
  {
    id: "s4", author: "New Dish", emoji: "✨", viewed: false,
    bgColor: "linear-gradient(135deg,#22c55e,#16a34a)",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&q=80",
    title: "Just Added", subtitle: "Avocado Chaat — vegan & gluten-free",
  },
  {
    id: "s5", author: "Weekend Offer", emoji: "🎉", viewed: false,
    bgColor: "linear-gradient(135deg,#f59e0b,#f97316)",
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80",
    title: "Weekend Brunch", subtitle: "Free dessert with every main course today",
  },
  {
    id: "s6", author: "Live Counter", emoji: "🔥", viewed: true,
    bgColor: "linear-gradient(135deg,#dc2626,#9333ea)",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&q=80",
    title: "Live Tandoor", subtitle: "Watch your bread being baked fresh",
  },
];
