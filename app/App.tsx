import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  ArrowLeft,
  Calendar,
  Compass,
  Globe,
  Leaf,
  MessageCircleHeart,
  PlusCircle,
  RotateCcw,
  Star,
} from 'lucide-react-native';
import { AppState, LifeProject, ProjectedAnchor, ProjectStage, StepModule } from './src/types';
import { BIOME_META, COLORS, daysUntil, getProjectProgress } from './src/theme';
import { formatShortDateLocale, Lang, locText, TRANSLATIONS } from './src/i18n';
import { api } from './src/api';
import { ThreeViewport } from './src/components/ThreeViewport';
import { buildLifeBoardScene } from './src/three/buildLifeBoardScene';
import { buildProjectPathScene } from './src/three/buildProjectPathScene';
import { StepModulesSheet } from './src/components/StepModulesSheet';
import { NewGoalWizard } from './src/components/NewGoalWizard';
import { TimelineView } from './src/components/TimelineView';
import { CheckInView } from './src/components/CheckInView';
import { BreatheModal } from './src/components/BreatheModal';

type TabKey = 'world' | 'timeline' | 'checkin' | 'new';

function getInitialLang(): Lang {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem('pebble_lang');
      if (saved === 'en' || saved === 'zh-Hant') return saved;
      if (window.navigator?.language?.toLowerCase().startsWith('zh')) return 'zh-Hant';
    } catch {
      // ignore
    }
  }
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const t = TRANSLATIONS[lang];

  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>('world');
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [breatheOpen, setBreatheOpen] = useState(false);

  const [boardAnchors, setBoardAnchors] = useState<ProjectedAnchor[]>([]);
  const [pathAnchors, setPathAnchors] = useState<ProjectedAnchor[]>([]);
  const [celebration, setCelebration] = useState<{ seq: number; targetId?: string }>({ seq: 0 });
  const [toast, setToast] = useState<string | null>(null);

  const toggleLang = () => {
    setLang((prev) => {
      const next: Lang = prev === 'en' ? 'zh-Hant' : 'en';
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('pebble_lang', next);
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2800);
  };

  const refreshState = useCallback(async () => {
    try {
      setError(null);
      const data = await api.getState();
      setState(data);
    } catch (e: any) {
      setError(e?.message || 'Unable to reach Pebble Life server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const openProject: LifeProject | null = useMemo(() => {
    if (!state || !openProjectId) return null;
    return state.projects.find((p) => p.id === openProjectId) || null;
  }, [state, openProjectId]);

  const selectedStage: ProjectStage | null = useMemo(() => {
    if (!openProject) return null;
    return (
      openProject.stages.find((s) => s.id === selectedStageId) ||
      openProject.stages.find((s) => s.status === 'active') ||
      openProject.stages[0] ||
      null
    );
  }, [openProject, selectedStageId]);

  const topFocus = useMemo(() => {
    if (!state) return null;
    const candidates: Array<{ project: LifeProject; stage: ProjectStage }> = [];
    state.projects.forEach((p) => {
      const act = p.stages.find((s) => s.status === 'active');
      if (act) candidates.push({ project: p, stage: act });
    });
    candidates.sort((a, b) => a.stage.dueDate.localeCompare(b.stage.dueDate));
    return candidates[0] || null;
  }, [state]);

  const boardDepsKey = useMemo(() => {
    if (!state) return '';
    return state.projects
      .map((p) => `${p.id}:${p.biome}:${p.stages.filter((s) => s.status === 'done').length}/${p.stages.length}`)
      .join('|');
  }, [state]);

  const pathDepsKey = useMemo(() => {
    if (!openProject) return '';
    return `${openProject.id}:${selectedStage?.id}:${openProject.stages.map((s) => s.status).join(',')}`;
  }, [openProject, selectedStage?.id]);

  const buildBoard = useCallback(() => {
    return buildLifeBoardScene(state?.projects || [], openProjectId);
  }, [boardDepsKey, openProjectId]);

  const buildPath = useCallback(() => {
    return buildProjectPathScene(openProject!, selectedStage?.id);
  }, [pathDepsKey]);

  const handleCompleteStage = async (projectId: string, stageId: string) => {
    if (busy) return;
    setBusy(true);
    setCelebration((prev) => ({ seq: prev.seq + 1, targetId: openProject ? stageId : projectId }));
    try {
      const next = await api.completeStage(projectId, stageId, lang);
      setState(next);
      showToast(t.toastCompleted);
      const updatedProj = next.projects.find((p) => p.id === projectId);
      const nextActive = updatedProj?.stages.find((s) => s.status === 'active');
      if (nextActive) setSelectedStageId(nextActive.id);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateStage = async (
    projectId: string,
    stageId: string,
    patch: { dueDate?: string; modules?: StepModule[] }
  ) => {
    const next = await api.updateStage(projectId, stageId, patch);
    setState(next);
  };

  const handleBreakdown = async (projectId: string, stageId: string) => {
    setBusy(true);
    try {
      const next = await api.breakdownStage(projectId, stageId, lang);
      setState(next);
      showToast(t.toastBreakdown);
    } finally {
      setBusy(false);
    }
  };

  const handleAutoBalance = async () => {
    setBusy(true);
    try {
      const next = await api.autoBalanceTimeline(lang);
      setState(next);
      showToast(t.toastBalanced);
    } finally {
      setBusy(false);
    }
  };

  const handleSendCheckIn = async (payload: {
    text?: string;
    actionType?: string;
    payload?: Record<string, any>;
    lang?: Lang;
  }) => {
    const next = await api.sendCheckInMessage({ ...payload, lang: payload.lang || lang });
    setState(next);
  };

  const handleResetDemo = async () => {
    setBusy(true);
    try {
      const next = await api.resetState();
      setState(next);
      setOpenProjectId(null);
      setSelectedStageId(null);
      showToast(t.toastReset);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <ActivityIndicator size="large" color={COLORS.sage} />
        <Text style={styles.loadingText}>{t.loadingWorld}</Text>
      </SafeAreaView>
    );
  }

  if (error || !state) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <Text style={styles.errorTitle}>{t.connectError}</Text>
        <Text style={styles.loadingText}>{error}</Text>
        <Pressable style={styles.retryBtn} onPress={refreshState}>
          <Text style={styles.retryBtnText}>{t.retry}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const activeStepsCount = state.projects.filter((p) =>
    p.stages.some((s) => s.status === 'active')
  ).length;

  return (
    <SafeAreaView style={styles.outerBg}>
      <StatusBar style="dark" />
      <View style={styles.shell}>
        {toast && (
          <View style={styles.toast}>
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        )}

        {/* TAB 1: MY WORLD (3D Life Board OR Zoomed-in 3D Stepping-Stone Path) */}
        {activeTab === 'world' && !openProject && (
          <View style={styles.worldScreen}>
            <View style={styles.topHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.mainTitle}>{t.appTitle}</Text>
                <View style={styles.subRow}>
                  <Calendar size={13} color={COLORS.sageDark} />
                  <Text style={styles.subText}>{t.activeStepsSynced(activeStepsCount)}</Text>
                </View>
              </View>
              <View style={styles.headerActions}>
                <Pressable
                  style={styles.langPill}
                  onPress={toggleLang}
                  accessibilityLabel="Switch language"
                >
                  <Globe size={13} color={COLORS.inkMuted} />
                  <Text style={styles.langPillText}>{lang === 'en' ? '繁體' : 'EN'}</Text>
                </Pressable>
                <View style={styles.starPill}>
                  <Star size={13} color={COLORS.amber} fill={COLORS.amber} />
                  <Text style={styles.starText}>{state.stars}</Text>
                </View>
                <Pressable style={styles.breatheBtn} onPress={() => setBreatheOpen(true)}>
                  <Leaf size={14} color={COLORS.sageDark} />
                  <Text style={styles.breatheText}>{t.breathe}</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.canvasWrap}>
              <ThreeViewport
                buildScene={buildBoard}
                deps={[boardDepsKey]}
                celebrationTrigger={celebration}
                onPick={(projectId) => {
                  const p = state.projects.find((x) => x.id === projectId);
                  if (p) {
                    setOpenProjectId(p.id);
                    const act = p.stages.find((s) => s.status === 'active') || p.stages[0];
                    setSelectedStageId(act?.id || null);
                  }
                }}
                onAnchorsUpdate={setBoardAnchors}
              />

              {boardAnchors.map((anc) => {
                if (!anc.visible) return null;
                const proj = state.projects.find((p) => p.id === anc.id);
                if (!proj) return null;
                const prog = getProjectProgress(proj.stages);
                const nextStage = proj.stages.find((s) => s.status === 'active');
                const daysLeft = nextStage ? daysUntil(nextStage.dueDate) : null;
                const meta = BIOME_META[proj.biome] || BIOME_META.garden;
                return (
                  <Pressable
                    key={anc.id}
                    style={[
                      styles.anchorPill,
                      {
                        left: anc.x,
                        top: anc.y,
                        transform: [{ translateX: -68 }, { translateY: -22 }],
                      },
                    ]}
                    onPress={() => {
                      setOpenProjectId(proj.id);
                      setSelectedStageId(nextStage?.id || proj.stages[0]?.id || null);
                    }}
                  >
                    <View style={styles.anchorTop}>
                      <Text style={styles.anchorTitle} numberOfLines={1}>
                        {locText(proj.title, lang)}
                      </Text>
                      <View style={[styles.progBadge, { backgroundColor: meta.pillBg }]}>
                        <Text style={[styles.progBadgeText, { color: meta.color }]}>
                          {proj.isPersonalGrowth ? `${prog.percent}%` : `${prog.done}/${prog.total}`}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.anchorSub,
                        daysLeft !== null && daysLeft <= 3 && { color: COLORS.coral, fontWeight: '700' },
                      ]}
                    >
                      {proj.isPersonalGrowth
                        ? t.personalGoal
                        : daysLeft !== null && daysLeft <= 3
                        ? t.dueInDays(Math.max(0, daysLeft))
                        : formatShortDateLocale(proj.targetDate, lang)}
                    </Text>
                  </Pressable>
                );
              })}

              <View style={styles.orbitHint} pointerEvents="none">
                <Text style={styles.orbitHintText}>{t.orbitHint}</Text>
              </View>
            </View>

            {topFocus && (
              <View style={styles.todayCard}>
                <View style={styles.todayTopRow}>
                  <View style={styles.todayTag}>
                    <Text style={styles.todayTagText}>
                      {t.todaysStep(locText(topFocus.project.title, lang))}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      setOpenProjectId(topFocus.project.id);
                      setSelectedStageId(topFocus.stage.id);
                    }}
                  >
                    <Text style={styles.openLink}>{t.openPath}</Text>
                  </Pressable>
                </View>
                <Text style={styles.todayTitle}>
                  {locText(topFocus.stage.title, lang)} (
                  {lang === 'zh-Hant'
                    ? `${topFocus.stage.estimatedMins} 分鐘`
                    : `${topFocus.stage.estimatedMins}m`}
                  )
                </Text>
                <Pressable
                  style={[styles.completeMainBtn, busy && { opacity: 0.65 }]}
                  onPress={() => handleCompleteStage(topFocus.project.id, topFocus.stage.id)}
                  disabled={busy}
                >
                  <Text style={styles.completeMainText}>{t.completeStepBtn}</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}

        {/* ZOOMED-IN PROJECT: 3D STEPPING-STONE PATH + DYNAMIC STEP MODULES */}
        {activeTab === 'world' && openProject && selectedStage && (
          <View style={styles.worldScreen}>
            <View style={styles.pathHeader}>
              <Pressable
                style={styles.backBtn}
                onPress={() => {
                  setOpenProjectId(null);
                  setSelectedStageId(null);
                }}
              >
                <ArrowLeft size={19} color={COLORS.ink} />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={styles.pathTitle}>
                  {BIOME_META[openProject.biome]?.emoji} {locText(openProject.title, lang)}
                </Text>
                <Text style={styles.pathSub}>
                  {t.stageOf(
                    selectedStage.order,
                    openProject.stages.length,
                    formatShortDateLocale(openProject.targetDate, lang)
                  )}
                </Text>
              </View>
              <View style={styles.progressPill}>
                <Text style={styles.progressPillText}>
                  {getProjectProgress(openProject.stages).percent}%
                </Text>
              </View>
            </View>

            <View style={styles.pathCanvasWrap}>
              <ThreeViewport
                buildScene={buildPath}
                deps={[pathDepsKey]}
                celebrationTrigger={celebration}
                onPick={(stageId) => setSelectedStageId(stageId)}
                onAnchorsUpdate={setPathAnchors}
              />

              {pathAnchors.map((anc) => {
                if (!anc.visible) return null;
                const st = openProject.stages.find((s) => s.id === anc.id);
                if (!st) return null;
                const isSelected = st.id === selectedStage.id;
                return (
                  <Pressable
                    key={anc.id}
                    style={[
                      styles.stepPin,
                      st.status === 'done' && styles.stepPinDone,
                      st.status === 'active' && styles.stepPinActive,
                      isSelected && styles.stepPinSelected,
                      {
                        left: anc.x,
                        top: anc.y,
                        transform: [{ translateX: -54 }, { translateY: -16 }],
                      },
                    ]}
                    onPress={() => setSelectedStageId(st.id)}
                  >
                    <Text style={styles.stepPinText} numberOfLines={1}>
                      {st.order}. {locText(st.title, lang)} {st.status === 'done' ? '✓' : ''}
                    </Text>
                    {st.isHardDeadline && st.status !== 'done' && (
                      <Text style={styles.stepPinDeadline}>
                        {t.dueTag(formatShortDateLocale(st.dueDate, lang))}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <StepModulesSheet
              project={openProject}
              stage={selectedStage}
              lang={lang}
              loading={busy}
              onCompleteStage={() => handleCompleteStage(openProject.id, selectedStage.id)}
              onUpdateStage={(patch) => handleUpdateStage(openProject.id, selectedStage.id, patch)}
              onAiBreakdown={() => handleBreakdown(openProject.id, selectedStage.id)}
            />
          </View>
        )}

        {/* TAB 2: CONCURRENT TIMELINE + GOOGLE CALENDAR */}
        {activeTab === 'timeline' && (
          <TimelineView
            state={state}
            lang={lang}
            loading={busy}
            onAutoBalance={handleAutoBalance}
            onSelectStage={(projectId, stageId) => {
              setOpenProjectId(projectId);
              setSelectedStageId(stageId);
              setActiveTab('world');
            }}
          />
        )}

        {/* TAB 3: 3D MOMO DAILY CHECK-IN */}
        {activeTab === 'checkin' && (
          <CheckInView
            state={state}
            lang={lang}
            onSendMessage={handleSendCheckIn}
            onAutoBalance={handleAutoBalance}
          />
        )}

        {/* TAB 4: ADAPTIVE NEW GOAL WIZARD */}
        {activeTab === 'new' && (
          <NewGoalWizard
            lang={lang}
            onCreated={async () => {
              await refreshState();
              setOpenProjectId(null);
              setActiveTab('world');
              showToast(t.toastCreated);
            }}
          />
        )}

        {/* Clean 4-Tab Bottom Navigation Bar + Quick Language Toggle */}
        <View style={styles.navBar}>
          <Pressable
            style={[styles.navItem, activeTab === 'world' && styles.navItemActive]}
            onPress={() => {
              setActiveTab('world');
              setOpenProjectId(null);
            }}
          >
            <Compass size={20} color={activeTab === 'world' ? COLORS.sageDark : COLORS.inkMuted} />
            <Text style={[styles.navLabel, activeTab === 'world' && styles.navLabelActive]}>
              {t.navWorld}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.navItem, activeTab === 'timeline' && styles.navItemActive]}
            onPress={() => setActiveTab('timeline')}
          >
            <Calendar size={20} color={activeTab === 'timeline' ? COLORS.sageDark : COLORS.inkMuted} />
            <Text style={[styles.navLabel, activeTab === 'timeline' && styles.navLabelActive]}>
              {t.navTimeline}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.navItem, activeTab === 'checkin' && styles.navItemActive]}
            onPress={() => setActiveTab('checkin')}
          >
            <MessageCircleHeart
              size={20}
              color={activeTab === 'checkin' ? COLORS.sageDark : COLORS.inkMuted}
            />
            <Text style={[styles.navLabel, activeTab === 'checkin' && styles.navLabelActive]}>
              {t.navCheckin}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.navItem, activeTab === 'new' && styles.navItemActive]}
            onPress={() => setActiveTab('new')}
          >
            <PlusCircle size={20} color={activeTab === 'new' ? COLORS.sageDark : COLORS.inkMuted} />
            <Text style={[styles.navLabel, activeTab === 'new' && styles.navLabelActive]}>
              {t.navNew}
            </Text>
          </Pressable>

          <Pressable
            style={styles.navLangBtn}
            onPress={toggleLang}
            accessibilityLabel="Toggle Traditional Chinese / English"
          >
            <Text style={styles.navLangText}>{lang === 'en' ? '繁' : 'EN'}</Text>
          </Pressable>

          <Pressable style={styles.resetBtn} onPress={handleResetDemo} accessibilityLabel="Reset demo">
            <RotateCcw size={15} color={COLORS.inkSoft} />
          </Pressable>
        </View>
      </View>

      <BreatheModal
        visible={breatheOpen}
        lang={lang}
        topFocusLabel={
          topFocus
            ? `${locText(topFocus.project.title, lang)}: ${locText(topFocus.stage.title, lang)} (${
                lang === 'zh-Hant'
                  ? `${topFocus.stage.estimatedMins} 分鐘`
                  : `${topFocus.stage.estimatedMins}m`
              })`
            : t.allCompleteFocus
        }
        onClose={() => setBreatheOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  outerBg: {
    flex: 1,
    backgroundColor: COLORS.bgTop,
    alignItems: 'center',
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 540 : undefined,
    backgroundColor: COLORS.bgBottom,
    ...(Platform.OS === 'web'
      ? {
          shadowColor: '#2A2D2A',
          shadowOpacity: 0.08,
          shadowRadius: 28,
          shadowOffset: { width: 0, height: 6 },
        }
      : {}),
  },
  centerScreen: {
    flex: 1,
    backgroundColor: COLORS.bgBottom,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  loadingText: { fontSize: 14, color: COLORS.inkMuted, textAlign: 'center' },
  errorTitle: { fontSize: 18, fontWeight: '800', color: COLORS.ink },
  retryBtn: {
    backgroundColor: COLORS.sage,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryBtnText: { color: '#FFF', fontWeight: '700' },
  toast: {
    position: 'absolute',
    top: 14,
    left: 20,
    right: 20,
    zIndex: 50,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: 'center',
  },
  toastText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  worldScreen: { flex: 1 },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    gap: 8,
  },
  mainTitle: { fontSize: 21, fontWeight: '800', color: COLORS.ink, letterSpacing: -0.3 },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  subText: { fontSize: 11.5, color: COLORS.inkMuted, fontWeight: '600' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  langPillText: { fontSize: 12, fontWeight: '800', color: COLORS.ink },
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.amberLight,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: '#EBD6A8',
  },
  starText: { fontSize: 12, fontWeight: '800', color: '#8F5E15' },
  breatheBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  breatheText: { fontSize: 12, fontWeight: '700', color: COLORS.sageDark },
  canvasWrap: {
    flex: 1,
    position: 'relative',
    minHeight: 300,
    overflow: 'hidden',
  },
  anchorPill: {
    position: 'absolute',
    width: 136,
    backgroundColor: 'rgba(255,255,255,0.93)',
    borderRadius: 13,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(218,210,196,0.9)',
    shadowColor: '#2A2D2A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  anchorTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  anchorTitle: { fontSize: 12, fontWeight: '800', color: COLORS.ink, flex: 1 },
  progBadge: { paddingHorizontal: 6, paddingVertical: 1.5, borderRadius: 99 },
  progBadgeText: { fontSize: 10.5, fontWeight: '800' },
  anchorSub: { fontSize: 10.5, color: COLORS.inkMuted, marginTop: 1.5 },
  orbitHint: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.78)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 99,
  },
  orbitHintText: { fontSize: 11, color: COLORS.inkMuted, fontWeight: '600' },
  todayCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    shadowColor: '#2A2D2A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  todayTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  todayTag: {
    backgroundColor: COLORS.sageLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
  },
  todayTagText: { fontSize: 10.5, fontWeight: '800', color: COLORS.sageDark, letterSpacing: 0.4 },
  openLink: { fontSize: 12, fontWeight: '700', color: COLORS.sage },
  todayTitle: { fontSize: 16.5, fontWeight: '800', color: COLORS.ink },
  completeMainBtn: {
    backgroundColor: COLORS.sage,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.sageDark,
  },
  completeMainText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  pathHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pathTitle: { fontSize: 19, fontWeight: '800', color: COLORS.ink },
  pathSub: { fontSize: 12, color: COLORS.inkMuted, fontWeight: '600' },
  progressPill: {
    backgroundColor: COLORS.sageLight,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
  },
  progressPillText: { fontSize: 12.5, fontWeight: '800', color: COLORS.sageDark },
  pathCanvasWrap: {
    flex: 1,
    minHeight: 245,
    position: 'relative',
    overflow: 'hidden',
  },
  stepPin: {
    position: 'absolute',
    maxWidth: 112,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepPinDone: { backgroundColor: '#ECF6EF', borderColor: '#B8DAC4' },
  stepPinActive: { backgroundColor: '#FFF8E6', borderColor: '#E8BD68' },
  stepPinSelected: { borderWidth: 2, borderColor: COLORS.sageDark },
  stepPinText: { fontSize: 10.5, fontWeight: '700', color: COLORS.ink },
  stepPinDeadline: { fontSize: 9.5, fontWeight: '800', color: COLORS.coral },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 8,
    gap: 3,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 13,
    gap: 3,
  },
  navItemActive: { backgroundColor: COLORS.sageLight },
  navLabel: { fontSize: 10.5, fontWeight: '700', color: COLORS.inkMuted },
  navLabelActive: { color: COLORS.sageDark },
  navLangBtn: {
    paddingHorizontal: 8,
    height: 32,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLangText: { fontSize: 11.5, fontWeight: '800', color: COLORS.ink },
  resetBtn: {
    width: 30,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
