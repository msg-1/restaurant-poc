import React, { useState, useRef, useCallback } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  Pressable,
  Platform,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Video, ResizeMode } from 'expo-av'
import { colors, spacing, font, radius } from '../theme'
import { useCartStore } from '../store/cartStore'
import type { MenuItem } from '../types'

interface Props {
  item: MenuItem
  isVisible: boolean
  onLike: (id: string, liked: boolean) => void
  likedIds: Set<string>
}

const { width: SCREEN_WIDTH } = Dimensions.get('window')
const MEDIA_HEIGHT = Platform.OS === 'web'
  ? Math.min(SCREEN_WIDTH * 0.75, 420)
  : SCREEN_WIDTH * 0.9

// Per-category visual identity for the no-photo placeholder
const CATEGORY_THEMES: Record<string, { emoji: string; bg: string; accent: string }> = {
  'Starters':     { emoji: '🥗', bg: '#0F1A0A', accent: '#6BCB5A' },
  'Main Course':  { emoji: '🍛', bg: '#1A0E06', accent: '#FF8C42' },
  'Desserts':     { emoji: '🍰', bg: '#180A16', accent: '#E87FD8' },
  'Beverages':    { emoji: '🧃', bg: '#07121C', accent: '#48B8E8' },
}
const DEFAULT_THEME = { emoji: '🍽️', bg: '#1C1008', accent: colors.accent }

function getCategoryTheme(categoryName?: string) {
  if (!categoryName) return DEFAULT_THEME
  return CATEGORY_THEMES[categoryName] ?? DEFAULT_THEME
}

export default function MenuItemCard({ item, isVisible, onLike, likedIds }: Props) {
  const [expanded, setExpanded] = useState(false)
  const videoRef = useRef<Video>(null)
  const addItem = useCartStore((s) => s.addItem)
  const cartItems = useCartStore((s) => s.items)

  const isLiked = likedIds.has(item.id)
  const inCart = cartItems.find((c) => c.menuItemId === item.id)

  const primaryMedia = item.media?.[0]
  const isVideo = primaryMedia?.type === 'video'
  const theme = getCategoryTheme(item.category?.name)

  const handleAddToCart = useCallback(() => {
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      thumbnailUrl: primaryMedia?.thumbnailUrl ?? primaryMedia?.url ?? null,
    })
  }, [item, primaryMedia, addItem])

  return (
    <View style={styles.card}>
      {/* Featured badge */}
      {item.isFeatured && (
        <View style={styles.featuredBadge}>
          <Ionicons name="star" size={10} color={colors.white} />
          <Text style={styles.featuredText}>Chef's Pick</Text>
        </View>
      )}

      {/* Media */}
      <View style={styles.mediaContainer}>
        {primaryMedia ? (
          isVideo ? (
            <Video
              ref={videoRef}
              source={{ uri: primaryMedia.url }}
              style={styles.media}
              resizeMode={ResizeMode.COVER}
              isLooping
              isMuted
              shouldPlay={isVisible}
              posterSource={primaryMedia.thumbnailUrl ? { uri: primaryMedia.thumbnailUrl } : undefined}
            />
          ) : (
            <Image source={{ uri: primaryMedia.url }} style={styles.media} resizeMode="cover" />
          )
        ) : (
          // Styled placeholder — category colour + emoji + dish name
          <View style={[styles.media, styles.placeholder, { backgroundColor: theme.bg }]}>
            {/* Decorative rings */}
            <View style={[styles.ring, styles.ringOuter, { borderColor: theme.accent + '18' }]} />
            <View style={[styles.ring, styles.ringInner, { borderColor: theme.accent + '30' }]} />

            {/* Content */}
            <Text style={styles.placeholderEmoji}>{theme.emoji}</Text>
            <Text style={[styles.placeholderName, { color: colors.text }]}>{item.name}</Text>
            {item.category && (
              <View style={[styles.categoryPill, { backgroundColor: theme.accent + '22', borderColor: theme.accent + '55' }]}>
                <Text style={[styles.categoryPillText, { color: theme.accent }]}>{item.category.name}</Text>
              </View>
            )}
          </View>
        )}

        {/* Price pill overlay */}
        <View style={styles.pricePill}>
          <Text style={styles.priceText}>₹{item.price}</Text>
        </View>
      </View>

      {/* Actions row */}
      <View style={styles.actions}>
        <View style={styles.actionsLeft}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onLike(item.id, isLiked)}>
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={26}
              color={isLiked ? colors.like : colors.text}
            />
            <Text style={styles.actionCount}>{item.likesCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="share-outline" size={25} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Add to cart */}
        <TouchableOpacity
          style={[styles.cartBtn, inCart ? styles.cartBtnActive : null]}
          onPress={handleAddToCart}
        >
          <Ionicons
            name={inCart ? 'checkmark-circle' : 'add-circle-outline'}
            size={18}
            color={inCart ? colors.success : colors.white}
          />
          <Text style={[styles.cartBtnText, inCart ? styles.cartBtnTextActive : null]}>
            {inCart ? `In Cart (${inCart.quantity})` : 'Add to Cart'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        {item.description && (
          <Pressable onPress={() => setExpanded((v) => !v)}>
            <Text style={styles.description} numberOfLines={expanded ? undefined : 2}>
              {item.description}
            </Text>
            {!expanded && item.description.length > 80 && (
              <Text style={styles.more}>more</Text>
            )}
          </Pressable>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accent,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    margin: spacing.sm,
    borderRadius: radius.full,
  },
  featuredText: { color: colors.white, fontSize: font.xs, fontWeight: '700' },
  mediaContainer: {
    width: '100%',
    height: MEDIA_HEIGHT,
    position: 'relative',
  },
  media: { width: '100%', height: '100%' },

  // Placeholder
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    overflow: 'hidden',
  },
  ring: {
    position: 'absolute',
    borderRadius: 9999,
    borderWidth: 1,
  },
  ringOuter: { width: 280, height: 280 },
  ringInner: { width: 180, height: 180 },
  placeholderEmoji: { fontSize: 72, lineHeight: 88 },
  placeholderName: {
    fontSize: font.xl,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
    letterSpacing: -0.3,
  },
  categoryPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
    marginTop: spacing.xs,
  },
  categoryPillText: { fontSize: font.sm, fontWeight: '700' },

  // Price
  pricePill: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  priceText: { color: colors.white, fontSize: font.md, fontWeight: '700' },

  // Actions
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  actionsLeft: { flexDirection: 'row', gap: spacing.md },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionCount: { color: colors.text, fontSize: font.sm, fontWeight: '600' },
  cartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  cartBtnActive: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.success,
  },
  cartBtnText: { color: colors.white, fontSize: font.sm, fontWeight: '700' },
  cartBtnTextActive: { color: colors.success },

  // Info
  info: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: 4,
  },
  name: { color: colors.text, fontSize: font.lg, fontWeight: '700' },
  description: {
    color: colors.textSecondary,
    fontSize: font.sm,
    lineHeight: 20,
    marginTop: 2,
  },
  more: { color: colors.textMuted, fontSize: font.sm },
})
