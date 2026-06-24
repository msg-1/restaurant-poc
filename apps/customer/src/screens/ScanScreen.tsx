import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  SafeAreaView,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, font, radius } from '../theme'
import { useSessionStore } from '../store/sessionStore'
import { startQrSession } from '../api'

const DEMO_QR_TOKEN = process.env.EXPO_PUBLIC_DEMO_QR_TOKEN ?? ''

export default function ScanScreen() {
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const setSession = useSessionStore((s) => s.setSession)

  const join = async (qrToken: string) => {
    const t = qrToken.trim()
    if (!t) {
      Alert.alert('Enter QR token', 'Paste the table QR token to continue.')
      return
    }
    setLoading(true)
    try {
      const session = await startQrSession(t)
      setSession(session)
    } catch {
      Alert.alert('Invalid QR', 'This table token is not recognised. Please scan the QR on your table again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.inner}>
        {/* Icon */}
        <View style={styles.iconWrap}>
          <Ionicons name="qr-code" size={72} color={colors.accent} />
        </View>

        <Text style={styles.title}>Welcome!</Text>
        <Text style={styles.subtitle}>
          Scan the QR code on your table or paste the token below to view the menu.
        </Text>

        {/* Token input */}
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            placeholder="Paste table token…"
            placeholderTextColor={colors.textMuted}
            value={token}
            onChangeText={setToken}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Join button */}
        <TouchableOpacity
          style={[styles.btn, (!token.trim() || loading) && styles.btnDisabled]}
          onPress={() => join(token)}
          disabled={!token.trim() || loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <Ionicons name="arrow-forward-circle" size={20} color={colors.white} />
              <Text style={styles.btnText}>View Menu</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Demo shortcut — only shown when EXPO_PUBLIC_DEMO_QR_TOKEN is set */}
        {DEMO_QR_TOKEN.length > 0 && (
          <TouchableOpacity
            style={styles.demoBtn}
            onPress={() => join(DEMO_QR_TOKEN)}
            disabled={loading}
          >
            <Ionicons name="flask-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.demoBtnText}>Try Demo Table</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  iconWrap: {
    width: 130,
    height: 130,
    borderRadius: radius.full,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: font.xxl,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: font.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  inputWrap: { width: '100%' },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.text,
    fontSize: font.md,
    width: '100%',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.lg,
    width: '100%',
    justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: colors.white, fontSize: font.lg, fontWeight: '700' },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  demoBtnText: { color: colors.textSecondary, fontSize: font.sm },
})
