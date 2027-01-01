import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../theme';
import { Lang, TRANSLATIONS } from '../i18n';
import { ThreeViewport } from './ThreeViewport';
import { buildBreatheScene, getBreathPhase } from '../three/buildBreatheScene';

interface BreatheModalProps {
  visible: boolean;
  topFocusLabel: string;
  lang: Lang;
  onClose: () => void;
}

export const BreatheModal: React.FC<BreatheModalProps> = ({
  visible,
  topFocusLabel,
  lang,
  onClose,
}) => {
  const [elapsed, setElapsed] = useState(0);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!visible) {
      setElapsed(0);
      return;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsed((Date.now() - start) / 1000);
    }, 250);
    return () => clearInterval(timer);
  }, [visible]);

  const buildScene = useCallback(() => buildBreatheScene(), []);
  const phase = getBreathPhase(elapsed);
  const phaseLabel =
    phase.label === 'Breathe In'
      ? t.breatheIn
      : phase.label === 'Hold Softly'
      ? t.breatheHold
      : t.breatheOut;

  return (
    <Modal visible={visible} animationType="fade" transparent={false}>
      <View style={styles.root}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.kicker}>{t.breatheKicker}</Text>
            <Text style={styles.title}>{phaseLabel}</Text>
          </View>
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <X size={20} color={COLORS.ink} />
          </Pressable>
        </View>

        <View style={styles.sceneWrap}>
          {visible && <ThreeViewport buildScene={buildScene} deps={[visible]} />}
          <View style={styles.timerPill}>
            <Text style={styles.timerText}>
              {phaseLabel} · {phase.sublabel}
            </Text>
          </View>
        </View>

        <View style={styles.focusCard}>
          <Text style={styles.focusLabel}>{t.onlyThingToday}</Text>
          <Text style={styles.focusText}>{topFocusLabel}</Text>
          <Pressable style={styles.backBtn} onPress={onClose}>
            <Text style={styles.backBtnText}>{t.returnCalmly}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#EAF2EE',
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 28,
    justifyContent: 'space-between',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { fontSize: 12.5, fontWeight: '700', color: COLORS.sageDark, letterSpacing: 0.4 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.ink, marginTop: 2 },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sceneWrap: { flex: 1, position: 'relative', marginVertical: 10 },
  timerPill: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.88)',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 99,
  },
  timerText: { fontSize: 14, fontWeight: '700', color: COLORS.sageDark },
  focusCard: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 22,
    padding: 18,
    gap: 8,
    borderWidth: 1,
    borderColor: '#D6E4DC',
  },
  focusLabel: { fontSize: 11, fontWeight: '800', color: COLORS.sage, letterSpacing: 0.7 },
  focusText: { fontSize: 16, fontWeight: '700', color: COLORS.ink },
  backBtn: {
    backgroundColor: COLORS.sage,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  backBtnText: { color: '#FFF', fontSize: 14.5, fontWeight: '800' },
});
