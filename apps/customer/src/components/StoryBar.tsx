import React from 'react'
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, font, radius } from '../theme'
import type { Story } from '@restaurant/shared'

interface Props {
  stories: Story[]
  onPress: (story: Story) => void
}

export default function StoryBar({ stories, onPress }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {/* Camera / Add Story bubble */}
      <View style={styles.item}>
        <View style={[styles.ring, styles.addRing]}>
          <View style={styles.avatar}>
            <Ionicons name="camera" size={24} color={colors.textSecondary} />
          </View>
        </View>
        <Text style={styles.label} numberOfLines={1}>Today</Text>
      </View>

      {stories.map((story) => (
        <TouchableOpacity key={story.id} style={styles.item} onPress={() => onPress(story)}>
          <View style={styles.ring}>
            <View style={styles.avatar}>
              {story.type === 'video' ? (
                <View style={styles.videoThumb}>
                  <Ionicons name="play" size={18} color={colors.white} />
                </View>
              ) : (
                <Image
                  source={{ uri: story.mediaUrl }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
              )}
            </View>
          </View>
          <Text style={styles.label} numberOfLines={1}>
            {story.caption ?? 'Story'}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: {
    alignItems: 'center',
    gap: spacing.xs,
    width: 68,
  },
  ring: {
    width: 66,
    height: 66,
    borderRadius: radius.full,
    padding: 2,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  addRing: {
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  avatar: {
    flex: 1,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoThumb: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: colors.textSecondary,
    fontSize: font.xs,
    textAlign: 'center',
  },
})
