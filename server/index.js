import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readDB, writeDB, resetDB } from './store.js';
import {
  getAdaptiveQuestions,
  generateAdaptivePlan,
  generateStepBreakdown,
  processConversationalReflow,
} from './aiPlanner.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Health check for Railway
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'pebble-life',
    googleCalendarOAuthReady: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    liveAiEnabled: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Get complete workspace state
app.get('/api/state', (_req, res) => {
  res.json(readDB());
});

// Reset demo state
app.post('/api/reset', (_req, res) => {
  res.json(resetDB());
});

// Adaptive Planner Step 1: Questions for ANY goal
app.get('/api/planner/questions', (req, res) => {
  const title = typeof req.query.title === 'string' ? req.query.title : '';
  const db = readDB();
  res.json(getAdaptiveQuestions(title, db.calendarEvents));
});

app.get('/api/ai/questions', (req, res) => {
  const title = typeof req.query.title === 'string' ? req.query.title : '';
  const db = readDB();
  res.json(getAdaptiveQuestions(title, db.calendarEvents));
});

app.post('/api/ai/questions', (req, res) => {
  const { title } = req.body || {};
  const db = readDB();
  res.json(getAdaptiveQuestions(title || '', db.calendarEvents));
});

// AI Step 2: Generate & create new adaptive project
app.post('/api/projects', (req, res) => {
  const db = readDB();
  const { title, biome, targetDays, answers } = req.body || {};
  const newProject = generateAdaptivePlan({
    title: title || 'New Life Goal',
    biome,
    targetDays,
    answers,
    calendarEvents: db.calendarEvents,
  });

  db.projects.push(newProject);
  // Sync first hard deadline to calendar automatically
  const firstHard = newProject.stages.find((s) => s.isHardDeadline) || newProject.stages[0];
  if (firstHard) {
    db.calendarEvents.push({
      id: `cal-${Date.now()}`,
      title: `${newProject.title}: ${firstHard.title}`,
      date: firstHard.dueDate,
      startTime: '10:00',
      endTime: '10:30',
      source: 'pebble',
      projectId: newProject.id,
    });
  }
  db.messages.unshift({
    id: `msg-${Date.now()}`,
    sender: 'momo',
    timestamp: 'Just now',
    text: `Your new 3D board tile "${newProject.title}" is ready with ${newProject.stages.length} calm stages! I checked your Google Calendar and placed your first step on ${newProject.stages[0]?.dueDate}.`,
  });

  writeDB(db);
  res.status(201).json({ project: newProject, state: db });
});

// Delete a project
app.delete('/api/projects/:projectId', (req, res) => {
  const db = readDB();
  db.projects = db.projects.filter((p) => p.id !== req.params.projectId);
  db.calendarEvents = db.calendarEvents.filter((c) => c.projectId !== req.params.projectId);
  writeDB(db);
  res.json(db);
});

// Complete a stage (+1 star & unlock next stage)
app.post('/api/projects/:projectId/stages/:stageId/complete', (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const stageIdx = project.stages.findIndex((s) => s.id === req.params.stageId);
  if (stageIdx === -1) return res.status(404).json({ error: 'Stage not found' });

  const stage = project.stages[stageIdx];
  if (stage.status !== 'done') {
    stage.status = 'done';
    db.stars = (db.stars || 0) + 1;

    // Activate next upcoming stage
    const nextStage = project.stages.find((s, i) => i > stageIdx && s.status !== 'done');
    if (nextStage) {
      nextStage.status = 'active';
    }
    db.messages.unshift({
      id: `msg-${Date.now()}`,
      sender: 'momo',
      timestamp: 'Just now',
      text: nextStage
        ? `Nice work finishing "${stage.title}" on ${project.title} (+1 ★)! Your 3D tile just leveled up. Next gentle step: "${nextStage.title}" around ${nextStage.dueDate}.`
        : `Amazing!! You completed every single stage of "${project.title}"! Your 3D tile is now fully built and glowing.`,
    });
  }

  writeDB(db);
  res.json(db);
});

// Update stage date or dynamic modules (checklist toggle, quotes, dimensions, habit counter, notes)
app.patch('/api/projects/:projectId/stages/:stageId', (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  const stage = project.stages.find((s) => s.id === req.params.stageId);
  if (!stage) return res.status(404).json({ error: 'Stage not found' });

  const { dueDate, modules, title, summary, isHardDeadline } = req.body || {};
  if (dueDate) stage.dueDate = dueDate;
  if (Array.isArray(modules)) stage.modules = modules;
  if (typeof title === 'string') stage.title = title;
  if (typeof summary === 'string') stage.summary = summary;
  if (typeof isHardDeadline === 'boolean') stage.isHardDeadline = isHardDeadline;

  writeDB(db);
  res.json(db);
});

// On-demand AI step breakdown
app.post('/api/projects/:projectId/stages/:stageId/breakdown', (req, res) => {
  const db = readDB();
  const project = db.projects.find((p) => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  const stage = project.stages.find((s) => s.id === req.params.stageId);
  if (!stage) return res.status(404).json({ error: 'Stage not found' });

  const suggestions = generateStepBreakdown(project.title, stage.title);
  let checklist = stage.modules.find((m) => m.type === 'checklist');
  if (!checklist) {
    checklist = {
      id: `mod-${Date.now()}`,
      type: 'checklist',
      title: 'AI Suggested Steps',
      items: [],
    };
    stage.modules.unshift(checklist);
  }
  suggestions.forEach((label, idx) => {
    if (!checklist.items.some((it) => it.label === label)) {
      checklist.items.push({ id: `ai-${Date.now()}-${idx}`, label, done: false });
    }
  });

  writeDB(db);
  res.json(db);
});

// Auto-balance crowded weeks across concurrent projects
app.post('/api/timeline/auto-balance', (_req, res) => {
  const db = readDB();
  const byWeek = new Map();
  const activeStages = [];

  db.projects.forEach((p) => {
    p.stages.forEach((s) => {
      if (s.status !== 'done') {
        activeStages.push({ project: p, stage: s });
        const d = new Date(s.dueDate);
        const weekKey = Math.floor(d.getTime() / (7 * 86400000));
        byWeek.set(weekKey, (byWeek.get(weekKey) || 0) + 1);
      }
    });
  });

  let shiftedTitle = '';
  for (const { project, stage } of activeStages) {
    const d = new Date(stage.dueDate);
    const weekKey = Math.floor(d.getTime() / (7 * 86400000));
    if (!stage.isHardDeadline && (byWeek.get(weekKey) || 0) >= 2) {
      d.setDate(d.getDate() - 4);
      stage.dueDate = d.toISOString().slice(0, 10);
      shiftedTitle = `${project.title} · ${stage.title}`;
      break;
    }
  }

  db.messages.unshift({
    id: `msg-${Date.now()}`,
    sender: 'momo',
    timestamp: 'Just now',
    text: shiftedTitle
      ? `Balanced your busy week! I gently moved "${shiftedTitle}" 4 days earlier into an open Google Calendar window so your hard deadlines have breathing room.`
      : 'Good news — your upcoming weeks already look nicely balanced with plenty of breathing room!',
  });

  writeDB(db);
  res.json(db);
});

// Conversational Check-in & Quick Actions with Momo
app.post('/api/checkin/message', (req, res) => {
  const db = readDB();
  const { text, actionType, payload } = req.body || {};

  if (actionType === 'complete_top_step' && payload?.projectId) {
    const proj = db.projects.find((p) => p.id === payload.projectId);
    const active = proj?.stages.find((s) => s.status === 'active');
    if (proj && active) {
      active.status = 'done';
      db.stars = (db.stars || 0) + 1;
      const next = proj.stages.find((s) => s.status === 'upcoming');
      if (next) next.status = 'active';
      db.messages.unshift({
        id: `msg-u-${Date.now()}`,
        sender: 'user',
        timestamp: 'Just now',
        text: `Marked "${active.title}" as done!`,
      });
      db.messages.unshift({
        id: `msg-m-${Date.now() + 1}`,
        sender: 'momo',
        timestamp: 'Just now',
        text: `Awesome! "${active.title}" is checked off (+1 ★) and your 3D ${proj.title} tile just grew! Enjoy the rest of your day.`,
      });
      writeDB(db);
      return res.json(db);
    }
  }

  if (actionType === 'block_calendar') {
    const today = new Date().toISOString().slice(0, 10);
    db.calendarEvents.push({
      id: `cal-${Date.now()}`,
      title: payload?.title || 'Calm Focus Session',
      date: today,
      startTime: payload?.time || '16:00',
      endTime: '16:30',
      source: 'pebble',
      projectId: payload?.projectId,
    });
    db.messages.unshift({
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      timestamp: 'Just now',
      text: `Block ${payload?.time || '4:00 PM'} on Google Calendar`,
    });
    db.messages.unshift({
      id: `msg-m-${Date.now() + 1}`,
      sender: 'momo',
      timestamp: 'Just now',
      text: `All set! I reserved a quiet focus slot at ${payload?.time || '16:00'} today on your synced Google Calendar.`,
    });
    writeDB(db);
    return res.json(db);
  }

  if (actionType === 'shift_saturday') {
    const now = new Date();
    const daysUntilSat = (6 - now.getDay() + 7) % 7 || 7;
    now.setDate(now.getDate() + daysUntilSat);
    const satIso = now.toISOString().slice(0, 10);
    const proj = db.projects.find((p) => p.id === payload?.projectId) || db.projects[0];
    const active = proj?.stages.find((s) => s.status === 'active');
    if (active) {
      active.dueDate = satIso;
    }
    db.messages.unshift({
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      timestamp: 'Just now',
      text: 'Move this step to Saturday',
    });
    db.messages.unshift({
      id: `msg-m-${Date.now() + 1}`,
      sender: 'momo',
      timestamp: 'Just now',
      text: `Done! Shifted "${active?.title || 'your step'}" to Saturday (${satIso}) so tonight stays restful.`,
    });
    writeDB(db);
    return res.json(db);
  }

  if (text && text.trim()) {
    db.messages.unshift({
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      timestamp: 'Just now',
      text: text.trim(),
    });
    const { replyText } = processConversationalReflow(db, text.trim());
    db.messages.unshift({
      id: `msg-m-${Date.now() + 1}`,
      sender: 'momo',
      timestamp: 'Just now',
      text: replyText,
    });
    writeDB(db);
  }

  res.json(db);
});

// Add a calendar event manually
app.post('/api/calendar/events', (req, res) => {
  const db = readDB();
  const { title, date, startTime = '10:00', endTime = '10:30', source = 'pebble', projectId } = req.body || {};
  db.calendarEvents.push({
    id: `cal-${Date.now()}`,
    title: title || 'Focus Block',
    date: date || new Date().toISOString().slice(0, 10),
    startTime,
    endTime,
    source,
    projectId,
  });
  writeDB(db);
  res.json(db);
});

// Serve compiled Expo Web static bundle when deployed on Railway
const publicDir = path.join(__dirname, 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(publicDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Pebble Life server running on http://0.0.0.0:${PORT}`);
});
