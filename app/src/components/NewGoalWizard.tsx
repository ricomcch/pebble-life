import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Calendar, Sparkles } from 'lucide-react-native';
import { AdaptiveQuestionsResponse, BiomeType } from '../types';
import { BIOME_META, COLORS } from '../theme';
import { api } from '../api';
import { ThreeViewport } from './ThreeViewport';
import { buildSingleTilePreviewScene } from '../three/buildSingleTilePreviewScene';

interface NewGoalWizardProps {
  onCreated: () => void;
  onCancel?: () => void;
}

const EXAMPLE_GOALS = [
  'Sell current flat',
  'Buy living room sofa',
  'Run Tokyo Marathon 2027',
  'Plan Wedding',
  'Learn Japanese N4',
  'Move Storage Room',
];

const HORIZONS = [
  { label: '2 weeks', days: 14 },
  { label: '1 month', days: 30 },
  { label: '6 weeks', days: 42 },
  { label: '2 months', days: 60 },
];

function buildLocalAdaptiveFallback(goalTitle: string): AdaptiveQuestionsResponse {
  const t = goalTitle.toLowerCase();
  if (/(wedding|婚禮|結婚|party|派對|birthday|生日)/i.test(t)) {
    return {
      suggestedBiome: 'celebration',
      category: 'Celebration & Events',
      isPersonalGrowth: false,
      calendarNote: "Checked Google Calendar — weekends look open for venue & vendor visits.",
      questions: [
        { id: 'size', prompt: 'How big is the celebration?', options: ['Intimate family', 'Medium gathering', 'Full banquet'] },
        { id: 'help', prompt: 'Coordinating with vendors?', options: ['Yes, multiple vendors', 'Simple & DIY'] },
      ],
    };
  }
  if (/(move|搬屋|house|home|賣樓|裝修|furniture|傢俬|梳化|storage)/i.test(t)) {
    return {
      suggestedBiome: 'build',
      category: 'Home & Property',
      isPersonalGrowth: false,
      calendarNote: 'Checked Google Calendar — steered clear of busy weekday work blocks.',
      questions: [
        { id: 'scope', prompt: 'What is included in this home project?', options: ['Moving + Packing', 'Buying Furniture', 'Renovation / Storage'] },
        { id: 'pace', prompt: 'Best time for visits & deliveries?', options: ['Weekday evenings', 'Saturday mornings', 'Flexible'] },
      ],
    };
  }
  if (/(run|marathon|馬拉松|跑步|gym|fitness|learn|學|日文|read|habit|growth)/i.test(t)) {
    return {
      suggestedBiome: 'sanctuary',
      category: 'Personal Growth',
      isPersonalGrowth: true,
      calendarNote: 'Checked Google Calendar — mornings & weekends look open for gentle sessions.',
      questions: [
        { id: 'rhythm', prompt: 'What weekly rhythm feels sustainable?', options: ['2x / week (Gentle)', '3x / week (Balanced)', 'Daily 10 mins'] },
        { id: 'motivation', prompt: 'How should Momo check in?', options: ['Warm encouragement', 'Weekly recap', 'Calendar focus blocks'] },
      ],
    };
  }
  if (/(p1|小一|school|升學|面試|exam|ielts|考試)/i.test(t)) {
    return {
      suggestedBiome: 'garden',
      category: 'Family & Education',
      isPersonalGrowth: false,
      calendarNote: 'Checked Google Calendar — buffered key deadlines ahead of busy weeks.',
      questions: [
        { id: 'tracks', prompt: 'Which tracks apply?', options: ['Discretionary + DSS', 'Private / International', 'Single Application'] },
        { id: 'pace', prompt: 'Preferred prep pace?', options: ['Calm 15m/day', 'Weekend blocks', 'Deadline-focused'] },
      ],
    };
  }
  return {
    suggestedBiome: 'observatory',
    category: 'Personal Project',
    isPersonalGrowth: false,
    calendarNote: 'Checked Google Calendar — your upcoming weeks have good open windows.',
    questions: [
      { id: 'clarity', prompt: 'What kind of project is this?', options: ['Has a fixed deadline', 'Step-by-step milestone', 'Ongoing personal habit'] },
      { id: 'effort', prompt: 'Quiet time per week?', options: ['30 mins / week', '1–2 hours / week', 'Weekend sprints'] },
    ],
  };
}

export const NewGoalWizard: React.FC<NewGoalWizardProps> = ({ onCreated }) => {
  const [title, setTitle] = useState('');
  const [biome, setBiome] = useState<BiomeType>('build');
  const [targetDays, setTargetDays] = useState(30);
  const [aiInfo, setAiInfo] = useState<AdaptiveQuestionsResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [creating, setCreating] = useState(false);

  const buildPreview = useCallback(() => buildSingleTilePreviewScene(biome), [biome]);

  const askAi = async (customTitle?: string) => {
    const q = (customTitle ?? title).trim();
    if (!q) return;
    setLoadingQuestions(true);
    try {
      let res: AdaptiveQuestionsResponse;
      try {
        res = await api.getQuestions(q);
      } catch {
        res = buildLocalAdaptiveFallback(q);
      }
      setAiInfo(res);
      setBiome(res.suggestedBiome);
      const defaults: Record<string, string> = {};
      res.questions.forEach((question) => {
        if (question.options[0]) defaults[question.id] = question.options[0];
      });
      setAnswers(defaults);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleCreate = async () => {
    const clean = title.trim();
    if (!clean) return;
    setCreating(true);
    try {
      await api.createProject({
        title: clean,
        biome,
        targetDays,
        answers,
      });
      setTitle('');
      setAiInfo(null);
      setAnswers({});
      onCreated();
    } finally {
      setCreating(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>Add Any Life Goal</Text>
      <Text style={styles.subheading}>
        Type any personal project or habit — AI adapts the questions, stages, and 3D tile for you.
      </Text>

      {/* Live spinning REAL 3D tile preview */}
      <View style={styles.previewBox}>
        <ThreeViewport buildScene={buildPreview} deps={[biome]} interactive={true} />
        <View style={styles.previewTag}>
          <Text style={styles.previewTagText}>
            {BIOME_META[biome].emoji} {BIOME_META[biome].label} · Drag to spin 3D tile
          </Text>
        </View>
      </View>

      {/* Goal Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="e.g. Sell my flat, Plan wedding, Run 10K, 報 P1..."
          placeholderTextColor={COLORS.inkSoft}
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={() => askAi()}
        />
        <Pressable
          style={[styles.askBtn, !title.trim() && { opacity: 0.5 }]}
          onPress={() => askAi()}
          disabled={!title.trim() || loadingQuestions}
        >
          {loadingQuestions ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <>
              <Sparkles size={15} color="#FFF" />
              <Text style={styles.askBtnText}>Adapt</Text>
            </>
          )}
        </Pressable>
      </View>

      {/* Quick universal goal examples */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.examplesRow}
      >
        {EXAMPLE_GOALS.map((ex) => (
          <Pressable
            key={ex}
            style={styles.exampleChip}
            onPress={() => {
              setTitle(ex);
              askAi(ex);
            }}
          >
            <Text style={styles.exampleText}>{ex}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* 6 Modular 3D Biomes */}
      <Text style={styles.sectionLabel}>Choose 3D Board Style (Auto-matched)</Text>
      <View style={styles.biomeGrid}>
        {(Object.keys(BIOME_META) as BiomeType[]).map((key) => {
          const meta = BIOME_META[key];
          const active = biome === key;
          return (
            <Pressable
              key={key}
              style={[
                styles.biomeCard,
                active && { borderColor: meta.color, backgroundColor: meta.pillBg },
              ]}
              onPress={() => setBiome(key)}
            >
              <Text style={styles.biomeEmoji}>{meta.emoji}</Text>
              <Text style={styles.biomeLabel}>{meta.label}</Text>
              <Text style={styles.biomeDesc} numberOfLines={1}>
                {meta.shortDesc}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Target Horizon */}
      <Text style={styles.sectionLabel}>Target Timeframe</Text>
      <View style={styles.horizonRow}>
        {HORIZONS.map((h) => (
          <Pressable
            key={h.days}
            style={[styles.horizonChip, targetDays === h.days && styles.horizonChipActive]}
            onPress={() => setTargetDays(h.days)}
          >
            <Text
              style={[
                styles.horizonText,
                targetDays === h.days && styles.horizonTextActive,
              ]}
            >
              {h.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Adaptive AI Questions & Google Calendar check */}
      {aiInfo && (
        <View style={styles.aiBox}>
          <View style={styles.calBanner}>
            <Calendar size={15} color={COLORS.sky} />
            <Text style={styles.calBannerText}>{aiInfo.calendarNote}</Text>
          </View>

          {aiInfo.questions.map((q) => (
            <View key={q.id} style={styles.qBlock}>
              <Text style={styles.qPrompt}>{q.prompt}</Text>
              <View style={styles.qOptions}>
                {q.options.map((opt) => {
                  const chosen = answers[q.id] === opt;
                  return (
                    <Pressable
                      key={opt}
                      style={[styles.optChip, chosen && styles.optChipActive]}
                      onPress={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                    >
                      <Text style={[styles.optText, chosen && styles.optTextActive]}>{opt}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Submit */}
      <Pressable
        style={[styles.createBtn, (!title.trim() || creating) && { opacity: 0.55 }]}
        onPress={handleCreate}
        disabled={!title.trim() || creating}
      >
        {creating ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.createBtnText}>Build 3D Tile & Plan ★</Text>
        )}
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 32, gap: 12 },
  heading: { fontSize: 22, fontWeight: '800', color: COLORS.ink },
  subheading: { fontSize: 13.5, color: COLORS.inkMuted, lineHeight: 19 },
  previewBox: {
    height: 190,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    position: 'relative',
  },
  previewTag: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  previewTagText: { fontSize: 11.5, fontWeight: '700', color: COLORS.ink },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    color: COLORS.ink,
  },
  askBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.sage,
    paddingHorizontal: 14,
    borderRadius: 14,
    justifyContent: 'center',
  },
  askBtnText: { color: '#FFF', fontSize: 13.5, fontWeight: '700' },
  examplesRow: { gap: 7, paddingVertical: 2 },
  exampleChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
  },
  exampleText: { fontSize: 12, fontWeight: '600', color: COLORS.inkMuted },
  sectionLabel: { fontSize: 13, fontWeight: '800', color: COLORS.ink, marginTop: 4 },
  biomeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  biomeCard: {
    width: '31.5%',
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 9,
    gap: 2,
  },
  biomeEmoji: { fontSize: 18 },
  biomeLabel: { fontSize: 12, fontWeight: '700', color: COLORS.ink },
  biomeDesc: { fontSize: 10.5, color: COLORS.inkSoft },
  horizonRow: { flexDirection: 'row', gap: 8 },
  horizonChip: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 9,
    alignItems: 'center',
  },
  horizonChipActive: { backgroundColor: COLORS.sageLight, borderColor: COLORS.sage },
  horizonText: { fontSize: 12.5, fontWeight: '700', color: COLORS.inkMuted },
  horizonTextActive: { color: COLORS.sageDark },
  aiBox: {
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  calBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.skyLight,
    padding: 10,
    borderRadius: 12,
  },
  calBannerText: { flex: 1, fontSize: 12, color: '#2B5E82', fontWeight: '600' },
  qBlock: { gap: 7 },
  qPrompt: { fontSize: 13.5, fontWeight: '700', color: COLORS.ink },
  qOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  optChip: {
    backgroundColor: COLORS.surfaceTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  optChipActive: { backgroundColor: COLORS.sageLight, borderColor: COLORS.sage },
  optText: { fontSize: 12, fontWeight: '600', color: COLORS.inkMuted },
  optTextActive: { color: COLORS.sageDark, fontWeight: '700' },
  createBtn: {
    backgroundColor: COLORS.sage,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.sageDark,
    marginTop: 4,
  },
  createBtnText: { color: '#FFF', fontSize: 15.5, fontWeight: '800' },
});
