import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  ActivityIndicator,
  SafeAreaView,
  ViewToken,
  RefreshControl,
  TouchableOpacity,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { colors, spacing, font } from '../theme'
import { useSessionStore } from '../store/sessionStore'
import { useCartStore } from '../store/cartStore'
import StoryBar from '../components/StoryBar'
import MenuItemCard from '../components/MenuItemCard'
import CartSheet from '../components/CartSheet'
import { getMenuItems, getStories, likeItem, unlikeItem } from '../api'
import type { MenuItem, Story } from '../types'
import type { RootStackParamList } from '../navigation'

type Nav = NativeStackNavigationProp<RootStackParamList>

export default function HomeScreen() {
  const restaurantId = useSessionStore((s) => s.restaurantId)
  const totalItems = useCartStore((s) => s.totalItems())
  const navigation = useNavigation<Nav>()

  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set())
  const [visibleId, setVisibleId] = useState<string | null>(null)
  const [cartOpen, setCartOpen] = useState(false)

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 })

  const load = useCallback(async () => {
    if (!restaurantId) return
    try {
      const [items, storyList] = await Promise.all([
        getMenuItems(restaurantId),
        getStories(restaurantId),
      ])
      setMenuItems(items)
      setStories(storyList)
    } catch {}
    finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [restaurantId])

  useEffect(() => { load() }, [load])

  const onRefresh = useCallback(() => { setRefreshing(true); load() }, [load])

  const handleLike = useCallback(async (id: string, wasLiked: boolean) => {
    setLikedIds((prev) => {
      const next = new Set(prev)
      wasLiked ? next.delete(id) : next.add(id)
      return next
    })
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, likesCount: item.likesCount + (wasLiked ? -1 : 1) }
          : item
      )
    )
    try {
      wasLiked ? await unlikeItem(id) : await likeItem(id)
    } catch {
      setLikedIds((prev) => {
        const next = new Set(prev)
        wasLiked ? next.add(id) : next.delete(id)
        return next
      })
    }
  }, [])

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const first = viewableItems[0]
      setVisibleId(first ? (first.item as MenuItem).id : null)
    }
  ).current

  return (
    <SafeAreaView style={styles.root}>
      {/* Instagram-style header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => navigation.navigate('Camera')}
        >
          <Ionicons name="camera-outline" size={28} color={colors.white} />
        </TouchableOpacity>

        <Text style={styles.logo}>MenuGram</Text>

        <TouchableOpacity style={styles.headerBtn} onPress={() => setCartOpen(true)}>
          <Ionicons name="bag-outline" size={26} color={colors.white} />
          {totalItems > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{totalItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={menuItems}
          keyExtractor={(item) => item.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig.current}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
          }
          ListHeaderComponent={
            <StoryBar stories={stories} onPress={() => {}} />
          }
          ListEmptyComponent={
            <View style={styles.centered}>
              <Ionicons name="restaurant-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>Menu coming soon</Text>
            </View>
          }
          renderItem={({ item }) => (
            <MenuItemCard
              item={item}
              isVisible={visibleId === item.id}
              onLike={handleLike}
              likedIds={likedIds}
            />
          )}
        />
      )}

      <CartSheet visible={cartOpen} onClose={() => setCartOpen(false)} />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  headerBtn: {
    padding: spacing.xs,
    position: 'relative',
  },
  logo: {
    color: colors.white,
    fontSize: font.xl,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.accent,
    borderRadius: 99,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
  list: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: spacing.md,
  },
  emptyText: { color: colors.textMuted, fontSize: font.md },
})
