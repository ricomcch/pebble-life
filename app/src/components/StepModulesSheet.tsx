import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Calendar,
  Check,
  CheckSquare,
  ExternalLink,
  Plus,
  Ruler,
  Sparkles,
  StickyNote,
  Tag,
  TrendingUp,
} from 'lucide-react-native';
import { LifeProject, ProjectStage, StepModule } from '../types';
import { COLORS } from '../theme';
import { formatShortDateLocale, Lang, locText, TRANSLATIONS } from '../i18n';

interface StepModulesSheetProps {
  project: LifeProject;
  stage: ProjectStage;
  lang: Lang;
  onCompleteStage: () => void;
  onUpdateStage: (patch: { dueDate?: string; modules?: StepModule[] }) => void;
  onAiBreakdown: () => void;
  loading?: boolean;
}

export const StepModulesSheet: React.FC<StepModulesSheetProps> = ({
  project,
  stage,
  lang,
  onCompleteStage,
  onUpdateStage,
  onAiBreakdown,
  loading,
}) => {
  const t = TRANSLATIONS[lang];
  const [newCheckText, setNewCheckText] = useState<Record<string, string>>({});
  const [showAddModule, setShowAddModule] = useState(false);
  const [newQuoteVendor, setNewQuoteVendor] = useState('');
  const [newQuotePrice, setNewQuotePrice] = useState('');
  const [newDimRoom, setNewDimRoom] = useState('');
  const [newDimSpec, setNewDimSpec] = useState('');

  const shiftDateBy = (days: number) => {
    const d = new Date(`${stage.dueDate}T00:00:00`);
    d.setDate(d.getDate() + days);
    onUpdateStage({ dueDate: d.toISOString().slice(0, 10) });
  };

  const toggleCheckItem = (modId: string, itemId: string) => {
    const next = stage.modules.map((m) => {
      if (m.id !== modId || m.type !== 'checklist') return m;
      return {
        ...m,
        items: m.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)),
      };
    });
    onUpdateStage({ modules: next });
  };

  const addCheckItem = (modId: string) => {
    const label = (newCheckText[modId] || '').trim();
    if (!label) return;
    const next = stage.modules.map((m) => {
      if (m.id !== modId || m.type !== 'checklist') return m;
      return {
        ...m,
        items: [...m.items, { id: `ci-${Date.now()}`, label, done: false }],
      };
    });
    setNewCheckText((prev) => ({ ...prev, [modId]: '' }));
    onUpdateStage({ modules: next });
  };

  const toggleQuoteChosen = (modId: string, entryId: string) => {
    const next = stage.modules.map((m) => {
      if (m.id !== modId || m.type !== 'quotes') return m;
      return {
        ...m,
        entries: m.entries.map((e) => ({ ...e, chosen: e.id === entryId ? !e.chosen : false })),
      };
    });
    onUpdateStage({ modules: next });
  };

  const addQuote = (modId: string) => {
    if (!newQuoteVendor.trim()) return;
    const next = stage.modules.map((m) => {
      if (m.id !== modId || m.type !== 'quotes') return m;
      return {
        ...m,
        entries: [
          ...m.entries,
          {
            id: `q-${Date.now()}`,
            vendor: newQuoteVendor.trim(),
            price: newQuotePrice.trim() || 'TBD',
            phone: '',
            note: lang === 'zh-Hant' ? '手動加入' : 'Added manually',
            chosen: false,
          },
        ],
      };
    });
    setNewQuoteVendor('');
    setNewQuotePrice('');
    onUpdateStage({ modules: next });
  };

  const addDimension = (modId: string) => {
    if (!newDimRoom.trim()) return;
    const next = stage.modules.map((m) => {
      if (m.id !== modId || m.type !== 'dimensions') return m;
      return {
        ...m,
        items: [
          ...m.items,
          {
            id: `dm-${Date.now()}`,
            room: newDimRoom.trim(),
            spec: newDimSpec.trim() || 'TBD',
            note: '',
          },
        ],
      };
    });
    setNewDimRoom('');
    setNewDimSpec('');
    onUpdateStage({ modules: next });
  };

  const bumpHabit = (modId: string, delta: number) => {
    const next = stage.modules.map((m) => {
      if (m.id !== modId || m.type !== 'habit') return m;
      const val = Math.max(0, Math.min(m.targetPerWeek + 4, m.completedThisWeek + delta));
      return { ...m, completedThisWeek: val };
    });
    onUpdateStage({ modules: next });
  };

  const updateNoteText = (modId: string, text: string) => {
    const next = stage.modules.map((m) => {
      if (m.id !== modId || m.type !== 'notes') return m;
      return { ...m, text };
    });
    onUpdateStage({ modules: next });
  };

  const appendModule = (type: StepModule['type']) => {
    const id = `mod-${Date.now()}`;
    const isZh = lang === 'zh-Hant';
    let created: StepModule;
    if (type === 'checklist') {
      created = {
        id,
        type: 'checklist',
        title: isZh ? '自訂清單' : 'Custom Checklist',
        items: [{ id: `i-${Date.now()}`, label: isZh ? '第一個項目' : 'First item', done: false }],
      };
    } else if (type === 'quotes') {
      created = { id, type: 'quotes', title: isZh ? '報價對比' : 'Vendor Quotes', entries: [] };
    } else if (type === 'dimensions') {
      created = { id, type: 'dimensions', title: isZh ? '空間尺寸' : 'Measurements', items: [] };
    } else if (type === 'habit') {
      created = {
        id,
        type: 'habit',
        title: isZh ? '每週節奏打卡' : 'Weekly Rhythm',
        targetPerWeek: 3,
        completedThisWeek: 0,
        unit: isZh ? '次' : 'sessions',
      };
    } else {
      created = { id, type: 'notes', title: isZh ? '階段筆記' : 'Stage Notes', text: '' };
    }
    onUpdateStage({ modules: [...stage.modules, created] });
    setShowAddModule(false);
  };

  const formattedDate = formatShortDateLocale(stage.dueDate, lang);

  return (
    <View style={styles.sheet}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.statusBadge,
                stage.status === 'done'
                  ? { backgroundColor: COLORS.sageLight }
                  : stage.isHardDeadline
                  ? { backgroundColor: COLORS.coralLight }
                  : { backgroundColor: COLORS.amberLight },
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  stage.status === 'done'
                    ? { color: COLORS.sageDark }
                    : stage.isHardDeadline
                    ? { color: COLORS.coral }
                    : { color: '#9E6D1E' },
                ]}
              >
                {stage.status === 'done'
                  ? t.completedBadge
                  : stage.isHardDeadline
                  ? t.hardDeadline(formattedDate)
                  : t.flexibleDate(formattedDate)}
              </Text>
            </View>
            <Text style={styles.minsText}>
              {lang === 'zh-Hant' ? `約 ${stage.estimatedMins} 分鐘` : `~${stage.estimatedMins}m`}
            </Text>
          </View>
          <Text style={styles.stageTitle}>
            {t.stagePrefix(stage.order, locText(stage.title, lang))}
          </Text>
          <Text style={styles.stageSummary}>{locText(stage.summary, lang)}</Text>
        </View>
      </View>

      <View style={styles.calRow}>
        <View style={styles.calChip}>
          <Calendar size={14} color={COLORS.sky} />
          <Text style={styles.calChipText}>
            {stage.calendarSlot
              ? locText(stage.calendarSlot, lang)
              : t.gcalSyncedDate(formattedDate)}
          </Text>
        </View>
        <View style={styles.dateShiftRow}>
          <Pressable style={styles.tinyBtn} onPress={() => shiftDateBy(-3)}>
            <Text style={styles.tinyBtnText}>{lang === 'zh-Hant' ? '-3日' : '-3d'}</Text>
          </Pressable>
          <Pressable style={styles.tinyBtn} onPress={() => shiftDateBy(3)}>
            <Text style={styles.tinyBtnText}>{lang === 'zh-Hant' ? '+3日' : '+3d'}</Text>
          </Pressable>
          <Pressable style={styles.tinyBtn} onPress={() => shiftDateBy(7)}>
            <Text style={styles.tinyBtnText}>{lang === 'zh-Hant' ? '+1週' : '+1w'}</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.modulesScroll}
        contentContainerStyle={{ gap: 10, paddingBottom: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {stage.modules.map((mod) => {
          if (mod.type === 'checklist') {
            return (
              <View key={mod.id} style={styles.modCard}>
                <View style={styles.modHeader}>
                  <CheckSquare size={15} color={COLORS.sage} />
                  <Text style={styles.modTitle}>{locText(mod.title, lang)}</Text>
                </View>
                {mod.items.map((it) => (
                  <Pressable
                    key={it.id}
                    style={styles.checkRow}
                    onPress={() => toggleCheckItem(mod.id, it.id)}
                  >
                    <View style={[styles.checkBox, it.done && styles.checkBoxDone]}>
                      {it.done && <Check size={12} color="#FFF" strokeWidth={3} />}
                    </View>
                    <Text style={[styles.checkLabel, it.done && styles.checkLabelDone]}>
                      {locText(it.label, lang)}
                    </Text>
                  </Pressable>
                ))}
                <View style={styles.inlineAddRow}>
                  <TextInput
                    style={styles.inlineInput}
                    placeholder={t.addChecklistPlaceholder}
                    placeholderTextColor={COLORS.inkSoft}
                    value={newCheckText[mod.id] || ''}
                    onChangeText={(txt) => setNewCheckText((prev) => ({ ...prev, [mod.id]: txt }))}
                    onSubmitEditing={() => addCheckItem(mod.id)}
                  />
                  <Pressable style={styles.inlineAddBtn} onPress={() => addCheckItem(mod.id)}>
                    <Plus size={15} color={COLORS.sageDark} />
                  </Pressable>
                </View>
              </View>
            );
          }

          if (mod.type === 'quotes') {
            return (
              <View key={mod.id} style={styles.modCard}>
                <View style={styles.modHeader}>
                  <Tag size={15} color={COLORS.amber} />
                  <Text style={styles.modTitle}>{locText(mod.title, lang)}</Text>
                </View>
                {mod.entries.map((entry) => (
                  <Pressable
                    key={entry.id}
                    style={[styles.quoteRow, entry.chosen && styles.quoteRowChosen]}
                    onPress={() => toggleQuoteChosen(mod.id, entry.id)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.quoteVendor}>
                        {entry.vendor} {entry.chosen ? t.chosenTag : ''}
                      </Text>
                      <Text style={styles.quoteMeta}>
                        {entry.phone ? `${entry.phone} · ` : ''}
                        {entry.note}
                      </Text>
                    </View>
                    <Text style={styles.quotePrice}>{entry.price}</Text>
                  </Pressable>
                ))}
                <View style={styles.inlineAddRow}>
                  <TextInput
                    style={[styles.inlineInput, { flex: 1.4 }]}
                    placeholder={t.vendorPlaceholder}
                    placeholderTextColor={COLORS.inkSoft}
                    value={newQuoteVendor}
                    onChangeText={setNewQuoteVendor}
                  />
                  <TextInput
                    style={[styles.inlineInput, { flex: 0.8 }]}
                    placeholder={t.pricePlaceholder}
                    placeholderTextColor={COLORS.inkSoft}
                    value={newQuotePrice}
                    onChangeText={setNewQuotePrice}
                  />
                  <Pressable style={styles.inlineAddBtn} onPress={() => addQuote(mod.id)}>
                    <Plus size={15} color={COLORS.sageDark} />
                  </Pressable>
                </View>
              </View>
            );
          }

          if (mod.type === 'dimensions') {
            return (
              <View key={mod.id} style={styles.modCard}>
                <View style={styles.modHeader}>
                  <Ruler size={15} color={COLORS.sky} />
                  <Text style={styles.modTitle}>{locText(mod.title, lang)}</Text>
                </View>
                {mod.items.map((dim) => (
                  <View key={dim.id} style={styles.dimRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.dimRoom}>{locText(dim.room, lang)}</Text>
                      {!!dim.note && <Text style={styles.quoteMeta}>{dim.note}</Text>}
                    </View>
                    <View style={styles.dimPill}>
                      <Text style={styles.dimSpec}>{dim.spec}</Text>
                    </View>
                  </View>
                ))}
                <View style={styles.inlineAddRow}>
                  <TextInput
                    style={[styles.inlineInput, { flex: 1.1 }]}
                    placeholder={t.roomPlaceholder}
                    placeholderTextColor={COLORS.inkSoft}
                    value={newDimRoom}
                    onChangeText={setNewDimRoom}
                  />
                  <TextInput
                    style={[styles.inlineInput, { flex: 1 }]}
                    placeholder={t.specPlaceholder}
                    placeholderTextColor={COLORS.inkSoft}
                    value={newDimSpec}
                    onChangeText={setNewDimSpec}
                  />
                  <Pressable style={styles.inlineAddBtn} onPress={() => addDimension(mod.id)}>
                    <Plus size={15} color={COLORS.sageDark} />
                  </Pressable>
                </View>
              </View>
            );
          }

          if (mod.type === 'habit') {
            const dots = Array.from({ length: mod.targetPerWeek }, (_, i) => i < mod.completedThisWeek);
            return (
              <View key={mod.id} style={styles.modCard}>
                <View style={styles.modHeader}>
                  <TrendingUp size={15} color={COLORS.amber} />
                  <Text style={styles.modTitle}>{locText(mod.title, lang)}</Text>
                </View>
                <View style={styles.habitRow}>
                  <View style={styles.habitDots}>
                    {dots.map((filled, idx) => (
                      <View
                        key={idx}
                        style={[styles.habitDot, filled && styles.habitDotFilled]}
                      />
                    ))}
                    <Text style={styles.habitCount}>
                      {mod.completedThisWeek}/{mod.targetPerWeek}{' '}
                      {lang === 'zh-Hant' ? '次' : mod.unit}
                    </Text>
                  </View>
                  <Pressable
                    style={styles.habitBumpBtn}
                    onPress={() => bumpHabit(mod.id, 1)}
                  >
                    <Text style={styles.habitBumpText}>{t.habitBump(mod.unit)}</Text>
                  </Pressable>
                </View>
              </View>
            );
          }

          if (mod.type === 'links') {
            return (
              <View key={mod.id} style={styles.modCard}>
                <View style={styles.modHeader}>
                  <ExternalLink size={15} color={COLORS.sky} />
                  <Text style={styles.modTitle}>{locText(mod.title, lang)}</Text>
                </View>
                {mod.links.map((lk) => (
                  <Pressable
                    key={lk.id}
                    style={styles.linkRow}
                    onPress={() => Linking.openURL(lk.url).catch(() => {})}
                  >
                    <Text style={styles.linkLabel}>{locText(lk.label, lang)}</Text>
                    <ExternalLink size={13} color={COLORS.sky} />
                  </Pressable>
                ))}
              </View>
            );
          }

          return (
            <View key={mod.id} style={styles.modCard}>
              <View style={styles.modHeader}>
                <StickyNote size={15} color={COLORS.sage} />
                <Text style={styles.modTitle}>{locText(mod.title, lang)}</Text>
              </View>
              <TextInput
                style={styles.noteInput}
                multiline
                value={mod.text}
                placeholder={t.writeNotesPlaceholder}
                placeholderTextColor={COLORS.inkSoft}
                onChangeText={(txt) => updateNoteText(mod.id, txt)}
              />
            </View>
          );
        })}

        <View style={styles.helperRow}>
          <Pressable style={styles.aiBreakBtn} onPress={onAiBreakdown} disabled={loading}>
            <Sparkles size={14} color={COLORS.sageDark} />
            <Text style={styles.aiBreakText}>{t.aiBreakdownBtn}</Text>
          </Pressable>
          <Pressable
            style={styles.addModToggle}
            onPress={() => setShowAddModule((v) => !v)}
          >
            <Plus size={14} color={COLORS.inkMuted} />
            <Text style={styles.addModToggleText}>{t.addToolBtn}</Text>
          </Pressable>
        </View>

        {showAddModule && (
          <View style={styles.addModPicker}>
            {(['checklist', 'quotes', 'dimensions', 'habit', 'notes'] as const).map((mt) => (
              <Pressable key={mt} style={styles.modPickChip} onPress={() => appendModule(mt)}>
                <Text style={styles.modPickText}>+ {t.modTypes[mt]}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.footerRow}>
        {stage.status !== 'done' ? (
          <Pressable
            style={[styles.completeBtn, loading && { opacity: 0.6 }]}
            onPress={onCompleteStage}
            disabled={loading}
          >
            <Text style={styles.completeBtnText}>{t.completeStageBtn}</Text>
          </Pressable>
        ) : (
          <View style={styles.doneBanner}>
            <Text style={styles.doneBannerText}>
              {t.stageDoneBanner(locText(project.title, lang))}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxHeight: 320,
    shadowColor: '#2A2D2A',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 6,
  },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99 },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  minsText: { fontSize: 12, color: COLORS.inkSoft, fontWeight: '600' },
  stageTitle: { fontSize: 16.5, fontWeight: '800', color: COLORS.ink },
  stageSummary: { fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
  calRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
    flexWrap: 'wrap',
  },
  calChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.skyLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  calChipText: { fontSize: 11.5, color: '#2E6287', fontWeight: '600' },
  dateShiftRow: { flexDirection: 'row', gap: 5 },
  tinyBtn: {
    backgroundColor: COLORS.surfaceTint,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tinyBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.inkMuted },
  modulesScroll: { maxHeight: 138 },
  modCard: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 14,
    padding: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 7,
  },
  modHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  modTitle: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 2 },
  checkBox: {
    width: 19,
    height: 19,
    borderRadius: 6,
    borderWidth: 1.8,
    borderColor: COLORS.sage,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
  },
  checkBoxDone: { backgroundColor: COLORS.sage, borderColor: COLORS.sage },
  checkLabel: { fontSize: 13, color: COLORS.ink, flex: 1 },
  checkLabelDone: { textDecorationLine: 'line-through', color: COLORS.inkSoft },
  inlineAddRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  inlineInput: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 9,
    paddingVertical: 5,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  inlineAddBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  quoteRowChosen: { borderColor: COLORS.sage, backgroundColor: COLORS.sageLight },
  quoteVendor: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink },
  quoteMeta: { fontSize: 11, color: COLORS.inkMuted, marginTop: 1 },
  quotePrice: { fontSize: 13, fontWeight: '800', color: COLORS.sageDark },
  dimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  dimRoom: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink },
  dimPill: { backgroundColor: COLORS.skyLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  dimSpec: { fontSize: 11.5, fontWeight: '700', color: '#2E6287' },
  habitRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  habitDots: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  habitDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: COLORS.border },
  habitDotFilled: { backgroundColor: COLORS.amber },
  habitCount: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink, marginLeft: 4 },
  habitBumpBtn: {
    backgroundColor: COLORS.amberLight,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EBD3A5',
  },
  habitBumpText: { fontSize: 12, fontWeight: '700', color: '#8C5C14' },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    padding: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  linkLabel: { fontSize: 12.5, fontWeight: '600', color: '#2E6287' },
  noteInput: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 8,
    fontSize: 12.5,
    color: COLORS.ink,
    minHeight: 46,
  },
  helperRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  aiBreakBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.sageLight,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  aiBreakText: { fontSize: 12, fontWeight: '700', color: COLORS.sageDark },
  addModToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceTint,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  addModToggleText: { fontSize: 12, fontWeight: '700', color: COLORS.inkMuted },
  addModPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  modPickChip: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  modPickText: { fontSize: 11.5, fontWeight: '600', color: COLORS.ink },
  footerRow: { marginTop: 10 },
  completeBtn: {
    backgroundColor: COLORS.sage,
    borderRadius: 15,
    paddingVertical: 13,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.sageDark,
  },
  completeBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800', letterSpacing: 0.2 },
  doneBanner: {
    backgroundColor: COLORS.sageLight,
    borderRadius: 14,
    paddingVertical: 11,
    alignItems: 'center',
  },
  doneBannerText: { color: COLORS.sageDark, fontSize: 13.5, fontWeight: '700' },
});
