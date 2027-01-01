import React, { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Calendar, Check, Send, Sparkles } from 'lucide-react-native';
import { AppState, QuickAction } from '../types';
import { COLORS } from '../theme';
import { ThreeViewport } from './ThreeViewport';
import { buildMomoScene } from '../three/buildMomoScene';

interface CheckInViewProps {
  state: AppState;
  onSendMessage: (payload: {
    text?: string;
    actionType?: string;
    payload?: Record<string, any>;
  }) => Promise<void>;
  onAutoBalance: () => Promise<void>;
}

const PROMPT_SUGGESTIONS = [
  'Delay Move House by 2 weeks',
  'Block 4pm on Calendar',
  'Move to Saturday',
  'I feel stressed today',
];

export const CheckInView: React.FC<CheckInViewProps> = ({
  state,
  onSendMessage,
  onAutoBalance,
}) => {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [hopSeq, setHopSeq] = useState(0);

  const buildMomo = useCallback(() => buildMomoScene(), []);

  const handleSend = async (customText?: string) => {
    const clean = (customText ?? input).trim();
    if (!clean || sending) return;
    setSending(true);
    setInput('');
    setHopSeq((s) => s + 1);
    try {
      await onSendMessage({ text: clean });
    } finally {
      setSending(false);
    }
  };

  const handleQuickAction = async (qa: QuickAction) => {
    if (sending) return;
    setSending(true);
    setHopSeq((s) => s + 1);
    try {
      if (qa.actionType === 'auto_balance') {
        await onAutoBalance();
      } else {
        await onSendMessage({ actionType: qa.actionType, payload: qa.payload });
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* Live interactive REAL 3D Momo Companion on Sunlit Balcony */}
      <View style={styles.momoStage}>
        <ThreeViewport
          buildScene={buildMomo}
          deps={[]}
          celebrationTrigger={{ seq: hopSeq }}
          onPick={() => setHopSeq((s) => s + 1)}
        />
        <View style={styles.topPill}>
          <Calendar size={13} color={COLORS.sageDark} />
          <Text style={styles.topPillText}>
            Daily Check-in · Tap Momo to wave · {state.stars} ★
          </Text>
        </View>
      </View>

      {/* Human-like Messages & Quick Actions */}
      <View style={styles.chatPanel}>
        <ScrollView
          style={styles.messagesList}
          contentContainerStyle={{ gap: 10, paddingBottom: 8 }}
          showsVerticalScrollIndicator={false}
        >
          {state.messages.map((msg) => {
            const isMomo = msg.sender === 'momo';
            return (
              <View key={msg.id} style={styles.msgGroup}>
                <View style={[styles.bubble, isMomo ? styles.bubbleMomo : styles.bubbleUser]}>
                  {isMomo && (
                    <Text style={styles.senderTag}>
                      🌱 Momo · {msg.timestamp}
                    </Text>
                  )}
                  <Text style={[styles.msgText, !isMomo && { color: '#FFF' }]}>
                    {msg.text}
                  </Text>
                </View>

                {isMomo && msg.quickActions && msg.quickActions.length > 0 && (
                  <View style={styles.quickGrid}>
                    {msg.quickActions.map((qa, idx) => (
                      <Pressable
                        key={`${msg.id}-qa-${idx}`}
                        style={[
                          styles.quickBtn,
                          idx === 0
                            ? { backgroundColor: COLORS.sage, borderColor: COLORS.sageDark }
                            : idx === 1
                            ? { backgroundColor: COLORS.skyLight, borderColor: '#C4DDEE' }
                            : { backgroundColor: COLORS.sandLight, borderColor: COLORS.border },
                        ]}
                        onPress={() => handleQuickAction(qa)}
                        disabled={sending}
                      >
                        {idx === 0 && <Check size={13} color="#FFF" />}
                        {idx === 1 && <Calendar size={13} color="#2B5E82" />}
                        {idx > 1 && <Sparkles size={13} color={COLORS.inkMuted} />}
                        <Text
                          style={[
                            styles.quickBtnText,
                            idx === 0
                              ? { color: '#FFF' }
                              : idx === 1
                              ? { color: '#2B5E82' }
                              : { color: COLORS.ink },
                          ]}
                        >
                          {qa.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>

        {/* Conversational Reflow Chips */}
        <ScrollView
          horizontal
          style={styles.suggestScroll}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestRow}
        >
          {PROMPT_SUGGESTIONS.map((p) => (
            <Pressable key={p} style={styles.suggestChip} onPress={() => handleSend(p)}>
              <Text style={styles.suggestText}>{p}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Message Input */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Tell Momo to shift dates, block calendar, or simplify..."
            placeholderTextColor={COLORS.inkSoft}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => handleSend()}
          />
          <Pressable
            style={[styles.sendBtn, (!input.trim() || sending) && { opacity: 0.5 }]}
            onPress={() => handleSend()}
            disabled={!input.trim() || sending}
          >
            <Send size={16} color="#FFF" />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  momoStage: {
    height: 235,
    position: 'relative',
    backgroundColor: '#EBF3EE',
  },
  topPill: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  topPillText: { fontSize: 12, fontWeight: '700', color: COLORS.ink },
  chatPanel: {
    flex: 1,
    backgroundColor: COLORS.bgBottom,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -16,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  messagesList: { flex: 1 },
  msgGroup: { gap: 8 },
  bubble: {
    borderRadius: 18,
    padding: 13,
    maxWidth: '94%',
  },
  bubbleMomo: {
    backgroundColor: '#FFF',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bubbleUser: {
    backgroundColor: COLORS.sage,
    alignSelf: 'flex-end',
  },
  senderTag: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.sageDark,
    marginBottom: 4,
  },
  msgText: { fontSize: 13.5, color: COLORS.ink, lineHeight: 20 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  quickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickBtnText: { fontSize: 12, fontWeight: '700' },
  suggestScroll: { flexGrow: 0, flexShrink: 0, maxHeight: 36 },
  suggestRow: { gap: 6, paddingVertical: 2, alignItems: 'center' },
  suggestChip: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  suggestText: { fontSize: 11.5, fontWeight: '600', color: COLORS.inkMuted },
  inputBar: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
