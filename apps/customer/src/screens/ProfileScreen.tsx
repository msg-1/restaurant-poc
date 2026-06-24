import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, font, radius } from '../theme'
import { useSessionStore } from '../store/sessionStore'
import { useCartStore } from '../store/cartStore'
import { useOrderSocket } from '../hooks/useSocket'

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled'

const STATUS_STEPS: Array<{ key: OrderStatus; label: string; icon: string; description: string }> = [
  { key: 'pending',   icon: 'time-outline',                    label: 'Order Placed',    description: 'Waiting for kitchen to confirm' },
  { key: 'confirmed', icon: 'checkmark-circle-outline',        label: 'Confirmed',       description: 'Kitchen has accepted your order' },
  { key: 'preparing', icon: 'flame-outline',                   label: 'Being Prepared',  description: 'The kitchen is cooking your food' },
  { key: 'ready',     icon: 'checkmark-done-circle-outline',   label: 'Ready to Serve',  description: 'Your food is ready!' },
  { key: 'served',    icon: 'restaurant-outline',              label: 'Served',          description: 'Enjoy your meal' },
  { key: 'paid',      icon: 'receipt-outline',                 label: 'Paid',            description: 'Thank you! Come again' },
]

const ACTIVE_FLOW = STATUS_STEPS.map((s) => s.key)

function statusIndex(status: OrderStatus) {
  return ACTIVE_FLOW.indexOf(status)
}

export default function ProfileScreen() {
  const tableNumber = useSessionStore((s) => s.tableNumber)
  const activeOrderId = useSessionStore((s) => s.activeOrderId)
  const clearSession = useSessionStore((s) => s.clearSession)
  const clearCart = useCartStore((s) => s.clearCart)

  const [orderStatus, setOrderStatus] = useState<OrderStatus>('pending')

  // Real-time order status updates
  useOrderSocket(activeOrderId, {
    onStatus: (status) => setOrderStatus(status as OrderStatus),
  })

  const handleLeaveTable = () => {
    Alert.alert(
      'Leave Table',
      'This will clear your session and cart. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => { clearCart(); clearSession() },
        },
      ]
    )
  }

  const currentIndex = statusIndex(orderStatus)

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>My Table</Text>
        </View>

        {/* Table card */}
        <View style={styles.card}>
          <View style={styles.tableRow}>
            <View style={styles.tableIconWrap}>
              <Ionicons name="grid-outline" size={28} color={colors.accent} />
            </View>
            <View style={styles.tableInfo}>
              <Text style={styles.tableLabel}>Seated at</Text>
              <Text style={styles.tableNumber}>Table {tableNumber ?? '—'}</Text>
            </View>
            <View style={[styles.sessionDot, { backgroundColor: activeOrderId ? colors.success : colors.textMuted }]} />
          </View>
        </View>

        {/* Order status tracker */}
        {activeOrderId ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Order Status</Text>

            {/* Live status banner */}
            <View style={[styles.statusBanner, orderStatus === 'ready' && styles.statusBannerReady]}>
              <Ionicons
                name={STATUS_STEPS[currentIndex]?.icon as any ?? 'time-outline'}
                size={20}
                color={orderStatus === 'ready' ? colors.background : colors.accent}
              />
              <View style={styles.statusBannerText}>
                <Text style={[styles.statusBannerTitle, orderStatus === 'ready' && styles.statusBannerTitleReady]}>
                  {STATUS_STEPS[currentIndex]?.label ?? orderStatus}
                </Text>
                <Text style={[styles.statusBannerDesc, orderStatus === 'ready' && styles.statusBannerDescReady]}>
                  {STATUS_STEPS[currentIndex]?.description ?? ''}
                </Text>
              </View>
            </View>

            {/* Progress steps */}
            <View style={styles.stepList}>
              {STATUS_STEPS.filter((s) => s.key !== 'paid' && s.key !== 'cancelled').map((step, i) => {
                const done = i < currentIndex
                const active = i === currentIndex
                const upcoming = i > currentIndex
                return (
                  <View key={step.key} style={styles.stepRow}>
                    {/* Line */}
                    {i > 0 && (
                      <View style={[styles.stepLine, done && styles.stepLineDone]} />
                    )}
                    {/* Dot */}
                    <View style={[
                      styles.stepDot,
                      done && styles.stepDotDone,
                      active && styles.stepDotActive,
                    ]}>
                      {done ? (
                        <Ionicons name="checkmark" size={10} color={colors.white} />
                      ) : active ? (
                        <View style={styles.stepDotInner} />
                      ) : null}
                    </View>
                    {/* Label */}
                    <Text style={[
                      styles.stepLabel,
                      done && styles.stepLabelDone,
                      active && styles.stepLabelActive,
                      upcoming && styles.stepLabelUpcoming,
                    ]}>
                      {step.label}
                    </Text>
                  </View>
                )
              })}
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <View style={styles.noOrderRow}>
              <Ionicons name="receipt-outline" size={40} color={colors.textMuted} />
              <Text style={styles.noOrderText}>No active order</Text>
              <Text style={styles.noOrderSub}>Browse the menu and tap "Add to Cart" to place an order</Text>
            </View>
          </View>
        )}

        {/* Leave table */}
        <TouchableOpacity style={styles.leaveBtn} onPress={handleLeaveTable}>
          <Ionicons name="log-out-outline" size={18} color={colors.like} />
          <Text style={styles.leaveBtnText}>Leave Table</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, gap: spacing.md },
  header: {
    paddingBottom: spacing.sm,
  },
  title: { color: colors.text, fontSize: font.xl, fontWeight: '800' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 0.5,
    borderColor: colors.border,
    gap: spacing.md,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  tableIconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableInfo: { flex: 1 },
  tableLabel: { color: colors.textSecondary, fontSize: font.sm },
  tableNumber: { color: colors.text, fontSize: font.xxl, fontWeight: '800' },
  sessionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: font.md,
    fontWeight: '700',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accentMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.accent + '40',
  },
  statusBannerReady: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  statusBannerText: { flex: 1 },
  statusBannerTitle: {
    color: colors.accent,
    fontSize: font.md,
    fontWeight: '700',
  },
  statusBannerTitleReady: { color: colors.background },
  statusBannerDesc: {
    color: colors.textSecondary,
    fontSize: font.sm,
    marginTop: 2,
  },
  statusBannerDescReady: { color: colors.background + 'CC' },
  stepList: { gap: 0 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 6,
    position: 'relative',
  },
  stepLine: {
    position: 'absolute',
    left: 9,
    top: -6,
    width: 2,
    height: 12,
    backgroundColor: colors.border,
  },
  stepLineDone: { backgroundColor: colors.success },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  stepDotActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  stepDotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  stepLabel: { fontSize: font.sm, color: colors.textMuted },
  stepLabelDone: { color: colors.success, fontWeight: '600' },
  stepLabelActive: { color: colors.accent, fontWeight: '700' },
  stepLabelUpcoming: { color: colors.textMuted },
  noOrderRow: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  noOrderText: { color: colors.text, fontSize: font.md, fontWeight: '600' },
  noOrderSub: {
    color: colors.textSecondary,
    fontSize: font.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  leaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.like + '60',
  },
  leaveBtnText: { color: colors.like, fontSize: font.md, fontWeight: '700' },
})
