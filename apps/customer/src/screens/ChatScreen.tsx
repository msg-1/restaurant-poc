import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, font, radius } from '../theme'
import { useSessionStore } from '../store/sessionStore'
import { getMessages, sendMessage } from '../api'
import { useOrderSocket } from '../hooks/useSocket'
import type { Message } from '@restaurant/shared'

export default function ChatScreen() {
  const activeOrderId = useSessionStore((s) => s.activeOrderId)
  const tableNumber = useSessionStore((s) => s.tableNumber)

  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const listRef = useRef<FlatList>(null)

  // Load history on mount
  useEffect(() => {
    if (!activeOrderId) return
    setLoading(true)
    getMessages(activeOrderId)
      .then(setMessages)
      .finally(() => setLoading(false))
  }, [activeOrderId])

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100)
    }
  }, [messages.length])

  // Real-time incoming messages via socket
  const handleIncomingMessage = useCallback((msg: Message) => {
    setMessages((prev) => {
      // avoid duplicates if REST and socket both deliver
      if (prev.some((m) => m.id === msg.id)) return prev
      return [...prev, msg]
    })
  }, [])

  useOrderSocket(activeOrderId, { onMessage: handleIncomingMessage })

  const handleSend = async () => {
    const content = text.trim()
    if (!content || !activeOrderId) return
    setText('')
    setSending(true)
    try {
      // Optimistic — socket will deliver it back, dedup handles it
      const msg = await sendMessage(activeOrderId, content)
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
      )
    } catch {
      setText(content)
    } finally {
      setSending(false)
    }
  }

  if (!activeOrderId) {
    return (
      <View style={styles.centered}>
        <Ionicons name="chatbubbles-outline" size={56} color={colors.textMuted} />
        <Text style={styles.noOrderTitle}>No active order</Text>
        <Text style={styles.noOrderSub}>
          Place an order from the menu to start chatting with the kitchen.
        </Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Ionicons name="restaurant" size={20} color={colors.accent} />
        <View>
          <Text style={styles.headerTitle}>Kitchen Chat</Text>
          <Text style={styles.headerSub}>Table {tableNumber}</Text>
        </View>
        <View style={styles.onlineDot} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={90}
        >
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => m.id}
            contentContainerStyle={styles.messageList}
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <Text style={styles.emptyChatText}>
                  Send a message to the kitchen — customisation requests, allergies, anything!
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const isCustomer = item.senderType === 'customer'
              return (
                <View style={[styles.bubble, isCustomer ? styles.bubbleRight : styles.bubbleLeft]}>
                  {!isCustomer && (
                    <Text style={styles.senderLabel}>Kitchen</Text>
                  )}
                  <Text style={[styles.bubbleText, isCustomer ? styles.bubbleTextRight : styles.bubbleTextLeft]}>
                    {item.content}
                  </Text>
                  <Text style={[styles.bubbleTime, isCustomer ? styles.timeRight : styles.timeLeft]}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              )
            }}
          />

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Message the kitchen…"
              placeholderTextColor={colors.textMuted}
              value={text}
              onChangeText={setText}
              multiline
              returnKeyType="send"
              onSubmitEditing={handleSend}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
              onPress={handleSend}
              disabled={!text.trim() || sending}
            >
              {sending
                ? <ActivityIndicator size="small" color={colors.white} />
                : <Ionicons name="send" size={18} color={colors.white} />
              }
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  headerTitle: { color: colors.text, fontSize: font.md, fontWeight: '700' },
  headerSub: { color: colors.textSecondary, fontSize: font.sm },
  onlineDot: {
    marginLeft: 'auto',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  messageList: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  emptyChat: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: spacing.xl,
  },
  emptyChatText: {
    color: colors.textMuted,
    fontSize: font.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    gap: 2,
  },
  bubbleRight: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent,
    borderBottomRightRadius: radius.sm,
  },
  bubbleLeft: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderBottomLeftRadius: radius.sm,
  },
  senderLabel: {
    color: colors.accent,
    fontSize: font.xs,
    fontWeight: '700',
    marginBottom: 2,
  },
  bubbleText: { fontSize: font.md, lineHeight: 20 },
  bubbleTextRight: { color: colors.white },
  bubbleTextLeft: { color: colors.text },
  bubbleTime: { fontSize: font.xs },
  timeRight: { color: 'rgba(255,255,255,0.5)', alignSelf: 'flex-end' },
  timeLeft: { color: colors.textMuted },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontSize: font.md,
    maxHeight: 100,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  noOrderTitle: { color: colors.text, fontSize: font.lg, fontWeight: '700' },
  noOrderSub: {
    color: colors.textSecondary,
    fontSize: font.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
})
