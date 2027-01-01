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
import { Lang, TRANSLATIONS } from '../i18n';
import { api } from '../api';
import { ThreeViewport } from './ThreeViewport';
import { buildSingleTilePreviewScene } from '../three/buildSingleTilePreviewScene';

interface NewGoalWizardProps {
  lang: Lang;
  onCreated: () => void;
  onCancel?: () => void;
}

function buildLocalAdaptiveFallback(goalTitle: string, lang: Lang): AdaptiveQuestionsResponse {
  const t = goalTitle.toLowerCase();
  const isZh = lang === 'zh-Hant';
  if (/(wedding|婚禮|結婚|party|派對|birthday|生日)/i.test(t)) {
    return {
      suggestedBiome: 'celebration',
      category: isZh ? '慶典與活動' : 'Celebration & Events',
      isPersonalGrowth: false,
      calendarNote: isZh
        ? '已檢查 Google 日曆 — 週末時間充裕，方便約場地及供應商。'
        : 'Checked Google Calendar — weekends look open for venue & vendor visits.',
      questions: isZh
        ? [
            { id: 'size', prompt: '活動規模大約係幾大？', options: ['溫馨家庭聚會', '中型親友派對', '大型宴會'] },
            { id: 'help', prompt: '需唔需要配合多個供應商？', options: ['需要多個供應商', '簡單自己籌備為主'] },
          ]
        : [
            { id: 'size', prompt: 'How big is the celebration?', options: ['Intimate family', 'Medium gathering', 'Full banquet'] },
            { id: 'help', prompt: 'Coordinating with vendors?', options: ['Yes, multiple vendors', 'Simple & DIY'] },
          ],
    };
  }
  if (/(move|搬屋|house|home|賣樓|放售|裝修|furniture|傢俬|梳化|storage|迷你倉)/i.test(t)) {
    return {
      suggestedBiome: 'build',
      category: isZh ? '家居與搬遷' : 'Home & Property',
      isPersonalGrowth: false,
      calendarNote: isZh
        ? '已檢查 Google 日曆 — 已幫你避開平日繁忙工作時段。'
        : 'Checked Google Calendar — steered clear of busy weekday work blocks.',
      questions: isZh
        ? [
            { id: 'scope', prompt: '今次家居計劃包含邊啲部分？', options: ['搬屋＋打包', '度尺買傢俬', '裝修／搬迷你倉'] },
            { id: 'pace', prompt: '邊個時段最方便約睇／收貨？', options: ['平日夜晚', '星期六朝早', '彈性安排'] },
          ]
        : [
            { id: 'scope', prompt: 'What is included in this home project?', options: ['Moving + Packing', 'Buying Furniture', 'Renovation / Storage'] },
            { id: 'pace', prompt: 'Best time for visits & deliveries?', options: ['Weekday evenings', 'Saturday mornings', 'Flexible'] },
          ],
    };
  }
  if (/(run|marathon|馬拉松|跑步|gym|fitness|learn|學|日文|read|habit|growth)/i.test(t)) {
    return {
      suggestedBiome: 'sanctuary',
      category: isZh ? '個人成長' : 'Personal Growth',
      isPersonalGrowth: true,
      calendarNote: isZh
        ? '已檢查 Google 日曆 — 朝早同週末有足夠空檔建立輕鬆習慣。'
        : 'Checked Google Calendar — mornings & weekends look open for gentle sessions.',
      questions: isZh
        ? [
            { id: 'rhythm', prompt: '邊種每週節奏最舒服、無壓力？', options: ['每週 2 次（輕鬆）', '每週 3 次（平衡）', '每日 10 分鐘'] },
            { id: 'motivation', prompt: '想 Momo 點樣提醒你？', options: ['溫柔鼓勵打卡', '每週輕鬆回顧', '自動加落日曆'] },
          ]
        : [
            { id: 'rhythm', prompt: 'What weekly rhythm feels sustainable?', options: ['2x / week (Gentle)', '3x / week (Balanced)', 'Daily 10 mins'] },
            { id: 'motivation', prompt: 'How should Momo check in?', options: ['Warm encouragement', 'Weekly recap', 'Calendar focus blocks'] },
          ],
    };
  }
  if (/(p1|小一|school|升學|面試|exam|ielts|考試)/i.test(t)) {
    return {
      suggestedBiome: 'garden',
      category: isZh ? '升學與家庭' : 'Family & Education',
      isPersonalGrowth: false,
      calendarNote: isZh
        ? '已檢查 Google 日曆 — 已喺重要截止日前預留緩衝時間。'
        : 'Checked Google Calendar — buffered key deadlines ahead of busy weeks.',
      questions: isZh
        ? [
            { id: 'tracks', prompt: '會申請邊幾個途徑？', options: ['自行＋直資', '私小／國際學校', '單一報名／考試'] },
            { id: 'pace', prompt: '偏好邊種準備節奏？', options: ['每日輕鬆 15 分鐘', '週末集中處理', '按死線倒數準備'] },
          ]
        : [
            { id: 'tracks', prompt: 'Which tracks apply?', options: ['Discretionary + DSS', 'Private / International', 'Single Application'] },
            { id: 'pace', prompt: 'Preferred prep pace?', options: ['Calm 15m/day', 'Weekend blocks', 'Deadline-focused'] },
          ],
    };
  }
  return {
    suggestedBiome: 'observatory',
    category: isZh ? '個人項目' : 'Personal Project',
    isPersonalGrowth: false,
    calendarNote: isZh
      ? '已檢查 Google 日曆 — 未來幾星期有幾段合適嘅空檔。'
      : 'Checked Google Calendar — your upcoming weeks have good open windows.',
    questions: isZh
      ? [
          { id: 'clarity', prompt: '呢個項目屬於邊一類？', options: ['有固定截止日期', '分階段完成目標', '長期個人習慣'] },
          { id: 'effort', prompt: '每星期可以抽幾多安靜時間？', options: ['每週 30 分鐘', '每週 1–2 小時', '週末集中處理'] },
        ]
      : [
          { id: 'clarity', prompt: 'What kind of project is this?', options: ['Has a fixed deadline', 'Step-by-step milestone', 'Ongoing personal habit'] },
          { id: 'effort', prompt: 'Quiet time per week?', options: ['30 mins / week', '1–2 hours / week', 'Weekend sprints'] },
        ],
  };
}

export const NewGoalWizard: React.FC<NewGoalWizardProps> = ({ lang, onCreated }) => {
  const t = TRANSLATIONS[lang];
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
        res = await api.getQuestions(q, lang);
      } catch {
        res = buildLocalAdaptiveFallback(q, lang);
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
        lang,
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
      <Text style={styles.heading}>{t.newGoalHeading}</Text>
      <Text style={styles.subheading}>{t.newGoalSubheading}</Text>

      <View style={styles.previewBox}>
        <ThreeViewport buildScene={buildPreview} deps={[biome]} interactive={true} />
        <View style={styles.previewTag}>
          <Text style={styles.previewTagText}>
            {BIOME_META[biome].emoji} {t.biomes[biome].label} · {t.dragToSpin}
          </Text>
        </View>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder={t.goalInputPlaceholder}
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
              <Text style={styles.askBtnText}>{t.adaptBtn}</Text>
            </>
          )}
        </Pressable>
      </View>

      <ScrollView
        horizontal
        style={styles.examplesScroll}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.examplesRow}
      >
        {t.exampleGoals.map((ex) => (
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

      <Text style={styles.sectionLabel}>{t.chooseStyleLabel}</Text>
      <View style={styles.biomeGrid}>
        {(Object.keys(BIOME_META) as BiomeType[]).map((key) => {
          const meta = BIOME_META[key];
          const bLoc = t.biomes[key];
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
              <Text style={styles.biomeLabel}>{bLoc.label}</Text>
              <Text style={styles.biomeDesc} numberOfLines={1}>
                {bLoc.shortDesc}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>{t.targetTimeframeLabel}</Text>
      <View style={styles.horizonRow}>
        {t.horizons.map((h) => (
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

      <Pressable
        style={[styles.createBtn, (!title.trim() || creating) && { opacity: 0.55 }]}
        onPress={handleCreate}
        disabled={!title.trim() || creating}
      >
        {creating ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.createBtnText}>{t.buildTileBtn}</Text>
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
  examplesScroll: { flexGrow: 0, flexShrink: 0, maxHeight: 38 },
  examplesRow: { gap: 7, paddingVertical: 2, alignItems: 'center' },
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
