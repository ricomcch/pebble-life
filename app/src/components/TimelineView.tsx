import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AlertCircle, Calendar, Sparkles } from 'lucide-react-native';
import { AppState, LifeProject, ProjectStage } from '../types';
import { BIOME_META, COLORS, daysUntil, formatShortDate } from '../theme';

interface TimelineViewProps {
  state: AppState;
  onSelectStage: (projectId: string, stageId: string) => void;
  onAutoBalance: () => void;
  loading?: boolean;
}

interface WeekBucket {
  key: string;
  label: string;
  rangeHint: string;
  milestones: Array<{ project: LifeProject; stage: ProjectStage }>;
  calEvents: AppState['calendarEvents'];
}

function buildWeekBuckets(state: AppState): WeekBucket[] {
  const buckets: WeekBucket[] = [
    { key: 'w0', label: 'This Week', rangeHint: 'Next 7 days', milestones: [], calEvents: [] },
    { key: 'w1', label: 'Next Week', rangeHint: 'Days 8–14', milestones: [], calEvents: [] },
    { key: 'w2', label: 'Week 3', rangeHint: 'Days 15–21', milestones: [], calEvents: [] },
    { key: 'w3', label: 'Week 4 & Beyond', rangeHint: 'Days 22+', milestones: [], calEvents: [] },
  ];

  const pickBucket = (iso: string) => {
    const diff = daysUntil(iso);
    if (diff <= 7) return buckets[0];
    if (diff <= 14) return buckets[1];
    if (diff <= 21) return buckets[2];
    return buckets[3];
  };

  state.projects.forEach((project) => {
    project.stages.forEach((stage) => {
      if (stage.status !== 'done') {
        pickBucket(stage.dueDate).milestones.push({ project, stage });
      }
    });
  });

  state.calendarEvents.forEach((ev) => {
    if (daysUntil(ev.date) >= -1) {
      pickBucket(ev.date).calEvents.push(ev);
    }
  });

  buckets.forEach((b) => {
    b.milestones.sort((a, c) => a.stage.dueDate.localeCompare(c.stage.dueDate));
    b.calEvents.sort((a, c) => a.date.localeCompare(c.date));
  });

  return buckets;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  state,
  onSelectStage,
  onAutoBalance,
  loading,
}) => {
  const buckets = buildWeekBuckets(state);
  const crowdedBucket = buckets.find((b) => b.milestones.length >= 2);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Concurrent Timeline</Text>
          <Text style={styles.subtitle}>
            {state.projects.length} active life projects · Synced with Google Calendar
          </Text>
        </View>
        <View style={styles.gcalPill}>
          <Calendar size={13} color={COLORS.sky} />
          <Text style={styles.gcalPillText}>Google Cal On</Text>
        </View>
      </View>

      {/* Breathing Room Suggestion Card */}
      {crowdedBucket && (
        <View style={styles.balanceCard}>
          <View style={styles.balanceTop}>
            <AlertCircle size={17} color={COLORS.amber} />
            <Text style={styles.balanceTitle}>
              {crowdedBucket.label} has {crowdedBucket.milestones.length} overlapping milestones
            </Text>
          </View>
          <Text style={styles.balanceBody}>
            We can softly move a flexible step earlier into an open Google Calendar slot so your hard deadlines stay calm.
          </Text>
          <Pressable
            style={[styles.balanceBtn, loading && { opacity: 0.6 }]}
            onPress={onAutoBalance}
            disabled={loading}
          >
            <Sparkles size={14} color="#FFF" />
            <Text style={styles.balanceBtnText}>Auto-Balance Busy Week</Text>
          </Pressable>
        </View>
      )}

      {/* Weekly Buckets */}
      {buckets.map((bucket) => {
        const isBusy = bucket.milestones.length >= 2;
        return (
          <View
            key={bucket.key}
            style={[styles.weekCard, isBusy && styles.weekCardBusy]}
          >
            <View style={styles.weekHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.weekTitle}>{bucket.label}</Text>
                <Text style={styles.weekRange}>{bucket.rangeHint}</Text>
              </View>
              {isBusy && (
                <View style={styles.busyTag}>
                  <Text style={styles.busyTagText}>Full Week</Text>
                </View>
              )}
            </View>

            {/* Google Calendar events in this week */}
            {bucket.calEvents.length > 0 && (
              <View style={styles.calEventsWrap}>
                {bucket.calEvents.map((ev) => (
                  <View
                    key={ev.id}
                    style={[
                      styles.calRow,
                      ev.source === 'google' ? styles.calRowGoogle : styles.calRowPebble,
                    ]}
                  >
                    <Calendar
                      size={12}
                      color={ev.source === 'google' ? COLORS.sky : COLORS.sageDark}
                    />
                    <Text style={styles.calEventText} numberOfLines={1}>
                      {formatShortDate(ev.date)} {ev.startTime} · {ev.title}
                    </Text>
                    <Text style={styles.calSourceTag}>
                      {ev.source === 'google' ? 'Google' : 'Synced'}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Project milestones in this week */}
            {bucket.milestones.length === 0 ? (
              <Text style={styles.emptyText}>Calm skies — no project deadlines here.</Text>
            ) : (
              <View style={{ gap: 8, marginTop: 6 }}>
                {bucket.milestones.map(({ project, stage }) => {
                  const meta = BIOME_META[project.biome] || BIOME_META.garden;
                  const diff = daysUntil(stage.dueDate);
                  return (
                    <Pressable
                      key={stage.id}
                      style={styles.milestoneRow}
                      onPress={() => onSelectStage(project.id, stage.id)}
                    >
                      <View
                        style={[
                          styles.colorBar,
                          { backgroundColor: project.accentColor || meta.color },
                        ]}
                      />
                      <View style={{ flex: 1 }}>
                        <View style={styles.mTopRow}>
                          <Text style={styles.mProject}>
                            {meta.emoji} {project.title} · Stage {stage.order}
                          </Text>
                          <View
                            style={[
                              styles.mDateBadge,
                              stage.isHardDeadline
                                ? { backgroundColor: COLORS.coralLight }
                                : { backgroundColor: COLORS.surfaceTint },
                            ]}
                          >
                            <Text
                              style={[
                                styles.mDateText,
                                stage.isHardDeadline
                                  ? { color: COLORS.coral }
                                  : { color: COLORS.inkMuted },
                              ]}
                            >
                              {stage.isHardDeadline ? 'Deadline · ' : ''}
                              {formatShortDate(stage.dueDate)}
                              {diff >= 0 && diff <= 3 ? ` (${diff}d)` : ''}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.mStageTitle}>{stage.title}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 32, gap: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.ink },
  subtitle: { fontSize: 12.5, color: COLORS.inkMuted, marginTop: 2 },
  gcalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.skyLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  gcalPillText: { fontSize: 11.5, fontWeight: '700', color: '#2B5E82' },
  balanceCard: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1.5,
    borderColor: '#EAD6B2',
    gap: 8,
  },
  balanceTop: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  balanceTitle: { fontSize: 14, fontWeight: '800', color: COLORS.ink, flex: 1 },
  balanceBody: { fontSize: 12.5, color: COLORS.inkMuted, lineHeight: 18 },
  balanceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.sage,
    borderRadius: 12,
    paddingVertical: 10,
    marginTop: 2,
  },
  balanceBtnText: { color: '#FFF', fontSize: 13.5, fontWeight: '800' },
  weekCard: {
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  weekCardBusy: { backgroundColor: '#FFFCF5', borderColor: '#ECD7B3' },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  weekTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.ink },
  weekRange: { fontSize: 11.5, color: COLORS.inkSoft, fontWeight: '600' },
  busyTag: {
    backgroundColor: COLORS.amberLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
  },
  busyTagText: { fontSize: 11, fontWeight: '800', color: '#996415' },
  calEventsWrap: { gap: 5, marginTop: 4 },
  calRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
  },
  calRowGoogle: { backgroundColor: COLORS.skyLight },
  calRowPebble: { backgroundColor: COLORS.sageLight },
  calEventText: { flex: 1, fontSize: 12, fontWeight: '600', color: COLORS.ink },
  calSourceTag: { fontSize: 10.5, fontWeight: '700', color: COLORS.inkMuted },
  emptyText: { fontSize: 12.5, color: COLORS.inkSoft, fontStyle: 'italic', marginTop: 4 },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 13,
    padding: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  colorBar: { width: 4.5, borderRadius: 99 },
  mTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  mProject: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkMuted },
  mDateBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  mDateText: { fontSize: 11, fontWeight: '700' },
  mStageTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink, marginTop: 2 },
});
