export interface Category {
  id: string;
  name: string;
  emoji: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  images?: string[];  // extra carousel slides (primary `image` is always slide 0)
  video?: string;
  category: string;
  rating: number;
  reviews: number;
  isVeg: boolean;
  isPopular?: boolean;
  isNew?: boolean;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  coverImage: string;
  logo: string;
  cuisine: string;
  rating: number;
  tableId?: string;
}
