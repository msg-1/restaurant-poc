import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  View,
  FlatList,
  StyleSheet,
  Dimensions,
  Text,
  ActivityIndicator,
  ViewToken,
  SafeAreaView,
} from 'react-native'
import { Video, ResizeMode } from 'expo-av'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, font } from '../theme'
import { useSessionStore } from '../store/sessionStore'
import { getFeedVideos } from '../api'
import type { FeedVideo } from '@restaurant/shared'

const { width: W, height: H } = Dimensions.get('window')
const ITEM_HEIGHT = H

export default function ReelsScreen() {
  const restaurantId = useSessionStore((s) => s.restaurantId)
  const [videos, setVideos] = useState<FeedVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [visibleId, setVisibleId] = useState<string | null>(null)

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 80 })

  useEffect(() => {
    if (!restaurantId) return
    getFeedVideos(restaurantId)
      .then(setVideos)
      .finally(() => setLoading(false))
  }, [restaurantId])

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const first = viewableItems[0]
      setVisibleId(first ? (first.item as FeedVideo).id : null)
    },
    []
  )

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    )
  }

  if (!videos.length) {
    return (
      <View style={styles.centered}>
        <Ionicons name="videocam-outline" size={56} color={colors.textMuted} />
        <Text style={styles.emptyText}>No videos yet</Text>
        <Text style={styles.emptySubText}>Check back soon for new content</Text>
      </View>
    )
  }

  return (
    <FlatList
      data={videos}
      keyExtractor={(v) => v.id}
      pagingEnabled
      snapToInterval={ITEM_HEIGHT}
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig.current}
      renderItem={({ item }) => (
        <ReelItem video={item} isVisible={visibleId === item.id} />
      )}
    />
  )
}

function ReelItem({ video, isVisible }: { video: FeedVideo; isVisible: boolean }) {
  return (
    <View style={styles.reel}>
      <Video
        source={{ uri: video.url }}
        style={StyleSheet.absoluteFill}
        resizeMode={ResizeMode.COVER}
        isLooping
        isMuted={false}
        shouldPlay={isVisible}
        posterSource={video.thumbnailUrl ? { uri: video.thumbnailUrl } : undefined}
      />

      {/* Overlay info */}
      <SafeAreaView style={styles.overlay} pointerEvents="none">
        <View style={styles.info}>
          {video.caption && <Text style={styles.caption}>{video.caption}</Text>}
        </View>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  emptyText: { color: colors.text, fontSize: font.lg, fontWeight: '600' },
  emptySubText: { color: colors.textSecondary, fontSize: font.md },
  reel: {
    width: W,
    height: ITEM_HEIGHT,
    backgroundColor: colors.background,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
  },
  info: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl + spacing.xl,
    gap: spacing.sm,
  },
  caption: {
    color: colors.white,
    fontSize: font.md,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
})
