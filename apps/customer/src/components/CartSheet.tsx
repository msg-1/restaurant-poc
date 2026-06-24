import React, { useState } from 'react'
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, font, radius } from '../theme'
import { useCartStore } from '../store/cartStore'
import { useSessionStore } from '../store/sessionStore'
import { placeOrder } from '../api'

interface Props {
  visible: boolean
  onClose: () => void
}

export default function CartSheet({ visible, onClose }: Props) {
  const items = useCartStore((s) => s.items)
  const totalAmount = useCartStore((s) => s.totalAmount())
  const totalItems = useCartStore((s) => s.totalItems())
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const clearCart = useCartStore((s) => s.clearCart)
  const setActiveOrder = useSessionStore((s) => s.setActiveOrder)
  const tableNumber = useSessionStore((s) => s.tableNumber)

  const [placing, setPlacing] = useState(false)

  const handlePlaceOrder = async () => {
    if (!items.length) return
    setPlacing(true)
    try {
      const order = await placeOrder(items)
      setActiveOrder(order.id)
      clearCart()
      onClose()
      Alert.alert(
        'Order Placed!',
        `Your order for Table ${tableNumber} has been sent to the kitchen.`,
        [{ text: 'OK' }]
      )
    } catch {
      Alert.alert('Error', 'Could not place order. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.root}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Your Cart</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={26} color={colors.text} />
          </TouchableOpacity>
        </View>

        {items.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="bag-outline" size={56} color={colors.textMuted} />
            <Text style={styles.emptyText}>Your cart is empty</Text>
            <Text style={styles.emptySubText}>Add dishes from the menu</Text>
          </View>
        ) : (
          <>
            <FlatList
              data={items}
              keyExtractor={(i) => i.menuItemId}
              style={styles.list}
              renderItem={({ item }) => (
                <View style={styles.cartItem}>
                  <View style={styles.cartItemInfo}>
                    <Text style={styles.cartItemName}>{item.name}</Text>
                    <Text style={styles.cartItemPrice}>₹{(item.price * item.quantity).toFixed(0)}</Text>
                  </View>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                    >
                      <Ionicons name="remove" size={18} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                    >
                      <Ionicons name="add" size={18} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />

            {/* Summary */}
            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{totalItems} item{totalItems !== 1 ? 's' : ''}</Text>
                <Text style={styles.summaryAmount}>₹{totalAmount.toFixed(0)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Table</Text>
                <Text style={styles.tableText}>{tableNumber}</Text>
              </View>

              <TouchableOpacity
                style={[styles.orderBtn, placing && styles.orderBtnDisabled]}
                onPress={handlePlaceOrder}
                disabled={placing}
              >
                {placing ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color={colors.white} />
                    <Text style={styles.orderBtnText}>Place Order · ₹{totalAmount.toFixed(0)}</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </SafeAreaView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  title: {
    color: colors.text,
    fontSize: font.xl,
    fontWeight: '700',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    color: colors.text,
    fontSize: font.lg,
    fontWeight: '600',
  },
  emptySubText: {
    color: colors.textSecondary,
    fontSize: font.md,
  },
  list: {
    flex: 1,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    color: colors.text,
    fontSize: font.md,
    fontWeight: '600',
  },
  cartItemPrice: {
    color: colors.textSecondary,
    fontSize: font.sm,
    marginTop: 2,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    color: colors.text,
    fontSize: font.md,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  separator: {
    height: 0.5,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
  },
  summary: {
    padding: spacing.lg,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: font.md,
  },
  summaryAmount: {
    color: colors.text,
    fontSize: font.lg,
    fontWeight: '700',
  },
  tableText: {
    color: colors.accent,
    fontSize: font.md,
    fontWeight: '700',
  },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    marginTop: spacing.sm,
  },
  orderBtnDisabled: {
    opacity: 0.6,
  },
  orderBtnText: {
    color: colors.white,
    fontSize: font.lg,
    fontWeight: '700',
  },
})
