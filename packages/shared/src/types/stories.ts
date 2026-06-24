export interface Story {
  id: string
  restaurantId: string
  mediaUrl: string
  type: 'image' | 'video'
  caption: string | null
  expiresAt: string
  createdAt: string
}

export interface FeedVideo {
  id: string
  restaurantId: string
  url: string
  thumbnailUrl: string | null
  caption: string | null
  createdAt: string
}
