import React, { useState, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, font, radius } from '../theme'
import { useSessionStore } from '../store/sessionStore'
import { getMenuItems, getCategories, likeItem, unlikeItem } from '../api'
import MenuItemCard from '../components/MenuItemCard'
import type { MenuItem, Category } from '../types'

export default function SearchScreen() {
  const restaurantId = useSessionStore((s) => s.restaurantId)

  const [query, setQuery] = useState('')
  const [items, setItems] = useState<MenuItem[]>([])
  const [filtered, setFiltered] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!restaurantId) return
    Promise.all([getMenuItems(restaurantId), getCategories(restaurantId)])
      .then(([menuItems, cats]) => {
        setItems(menuItems)
        setFiltered(menuItems)
        setCategories(cats)
      })
      .finally(() => setLoading(false))
  }, [restaurantId])

  useEffect(() => {
    let result = items
    if (selectedCategory) result = result.filter((i) => i.categoryId === selectedCategory)
    if (query.trim()) {
      const q = query.toLowerCase()
      result = result.filter(
        (i) => i.name.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q)
      )
    }
    setFiltered(result)
  }, [query, selectedCategory, items])

  const handleLike = useCallback(async (id: string, wasLiked: boolean) => {
    setLikedIds((prev) => {
      const next = new Set(prev)
      wasLiked ? next.delete(id) : next.add(id)
      return next
    })
    try {
      wasLiked ? await unlikeItem(id) : await likeItem(id)
    } catch {}
  }, [])

  return (
    <SafeAreaView style={styles.root}>

      {/* ── Search bar ── */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search dishes..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* ── Category chips ── */}
      <View style={styles.chipsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContent}
          style={styles.chipsScroll}
        >
          <TouchableOpacity
            style={[styles.chip, !selectedCategory && styles.chipActive]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.chipText, !selectedCategory && styles.chipTextActive]}>All</Text>
          </TouchableOpacity>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.chip, selectedCategory === cat.id && styles.chipActive]}
              onPress={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
            >
              <Text style={[styles.chipText, selectedCategory === cat.id && styles.chipTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── Results ── */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(i) => i.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <MenuItemCard
              item={item}
              isVisible={false}
              onLike={handleLike}
              likedIds={likedIds}
            />
          )}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Ionicons name="search-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No dishes found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.lg,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: font.md,
    paddingVertical: 0,   // prevent extra height on Android/web
  },

  // chips — explicit height so nothing clips
  chipsWrapper: {
    height: 48,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  chipsScroll: { flex: 1 },
  chipsContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    alignItems: 'center',
    flexDirection: 'row',
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.textSecondary, fontSize: font.sm, fontWeight: '600' },
  chipTextActive: { color: colors.white },

  list: { flex: 1 },

  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    gap: spacing.md,
  },
  emptyText: { color: colors.textMuted, fontSize: font.md },
})
