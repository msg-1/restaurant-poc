import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Platform } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, font, radius } from '../theme'

export default function CameraScreen() {
  const navigation = useNavigation()

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={colors.white} />
          <Text style={styles.backText}>Feed</Text>
        </TouchableOpacity>
      </View>

      {/* Viewfinder placeholder */}
      <View style={styles.viewfinder}>
        <View style={styles.cornerTL} />
        <View style={styles.cornerTR} />
        <View style={styles.cornerBL} />
        <View style={styles.cornerBR} />

        <Ionicons name="camera-outline" size={64} color={colors.textMuted} />
        <Text style={styles.hint}>
          {Platform.OS === 'web'
            ? 'Camera is available on the mobile app'
            : 'Camera access coming soon'}
        </Text>
      </View>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        {/* Gallery */}
        <TouchableOpacity style={styles.sideBtn}>
          <Ionicons name="images-outline" size={28} color={colors.white} />
          <Text style={styles.sideBtnLabel}>Gallery</Text>
        </TouchableOpacity>

        {/* Shutter */}
        <View style={styles.shutter}>
          <View style={styles.shutterInner} />
        </View>

        {/* Flip */}
        <TouchableOpacity style={styles.sideBtn}>
          <Ionicons name="camera-reverse-outline" size={28} color={colors.white} />
          <Text style={styles.sideBtnLabel}>Flip</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  backText: { color: colors.white, fontSize: font.md, fontWeight: '600' },

  viewfinder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    margin: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: '#0A0A0A',
    position: 'relative',
  },
  hint: {
    color: colors.textMuted,
    fontSize: font.sm,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },

  // Corner bracket decorations
  cornerTL: { position: 'absolute', top: 20, left: 20, width: 28, height: 28, borderTopWidth: 2, borderLeftWidth: 2, borderColor: colors.accent, borderTopLeftRadius: 6 },
  cornerTR: { position: 'absolute', top: 20, right: 20, width: 28, height: 28, borderTopWidth: 2, borderRightWidth: 2, borderColor: colors.accent, borderTopRightRadius: 6 },
  cornerBL: { position: 'absolute', bottom: 20, left: 20, width: 28, height: 28, borderBottomWidth: 2, borderLeftWidth: 2, borderColor: colors.accent, borderBottomLeftRadius: 6 },
  cornerBR: { position: 'absolute', bottom: 20, right: 20, width: 28, height: 28, borderBottomWidth: 2, borderRightWidth: 2, borderColor: colors.accent, borderBottomRightRadius: 6 },

  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl * 2,
    paddingVertical: spacing.xl,
    paddingBottom: spacing.xl + spacing.lg,
  },
  sideBtn: { alignItems: 'center', gap: spacing.xs },
  sideBtnLabel: { color: colors.textSecondary, fontSize: font.xs },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.white,
  },
})
