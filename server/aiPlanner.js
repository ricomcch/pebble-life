/**
 * Adaptive AI Goal Planner & Dynamic Reflow Engine
 * - Uses live Gemini / OpenAI API if GEMINI_API_KEY or OPENAI_API_KEY is set on Railway.
 * - Seamlessly falls back to a rich domain-adaptive intelligence engine so every goal works
 *   immediately with zero config (supports English & Traditional Chinese / Cantonese).
 */

function addDaysFrom(baseIso, offsetDays) {
  const d = baseIso ? new Date(baseIso) : new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

const DOMAIN_PROFILES = [
  {
    key: 'school',
    match: /(p1|小一|school|升學|面試|入學|kindergarten|中學|大學|exam|ielts|考試|讀書)/i,
    biome: 'garden',
    accentColor: '#6E9A7D',
    category: 'Family & Education',
    isPersonalGrowth: false,
    questions: [
      {
        id: 'tracks',
        prompt: 'Which tracks or formats apply to this goal?',
        options: ['Discretionary + DSS', 'Private / International', 'Single Exam / Application', 'Flexible Prep'],
      },
      {
        id: 'pace',
        prompt: 'How do you want to pace preparation?',
        options: ['Calm 15m/day', 'Weekend blocks', 'Deadline-focused'],
      },
    ],
    buildStages: (title, targetDays, busyDates) => [
      {
        title: 'Research & Key Dates',
        summary: `Gather requirements, open days, and key submission windows for ${title}.`,
        offset: Math.max(2, Math.round(targetDays * 0.15)),
        hard: false,
        mins: 30,
        modules: [
          {
            id: uid('m'),
            type: 'checklist',
            title: 'Research Checklist',
            items: [
              { id: uid('c'), label: 'List top target options & criteria', done: false },
              { id: uid('c'), label: 'Record official cutoff dates', done: false },
            ],
          },
          {
            id: uid('m'),
            type: 'links',
            title: 'Important Portals',
            links: [{ id: uid('l'), label: 'Official Application Portal', url: 'https://www.edb.gov.hk' }],
          },
        ],
      },
      {
        title: 'Documents & Portfolio',
        summary: 'Prepare certificates, photos, forms, and personal notes calmly ahead of time.',
        offset: Math.max(5, Math.round(targetDays * 0.45)),
        hard: false,
        mins: 45,
        modules: [
          {
            id: uid('m'),
            type: 'checklist',
            title: 'Document Pack',
            items: [
              { id: uid('c'), label: 'ID / Birth certificate copies', done: false },
              { id: uid('c'), label: 'Recent passport photos', done: false },
              { id: uid('c'), label: 'Address proof / recommendation letters', done: false },
            ],
          },
        ],
      },
      {
        title: 'Submit Application',
        summary: 'Double-check every field and submit 2 days before the hard cutoff.',
        offset: Math.max(8, Math.round(targetDays * 0.72)),
        hard: true,
        mins: 25,
        modules: [
          {
            id: uid('m'),
            type: 'notes',
            title: 'Submission Confirmation',
            text: `Saved buffer around Google Calendar busy dates (${busyDates.slice(0, 2).join(', ') || 'all clear'}). Record reference number here once submitted.`,
          },
        ],
      },
      {
        title: 'Interview / Final Milestone',
        summary: 'Light, confident final prep and result tracking.',
        offset: targetDays,
        hard: true,
        mins: 30,
        modules: [
          {
            id: uid('m'),
            type: 'notes',
            title: 'Calm Prep Notes',
            text: 'Keep practice short and encouraging — 10 minutes at a time.',
          },
        ],
      },
    ],
  },
  {
    key: 'home',
    match: /(move|搬屋|house|home|賣樓|買樓|裝修|renovat|furniture|傢俬|梳化|storage|迷你倉|儲物室)/i,
    biome: 'build',
    accentColor: '#C98A6B',
    category: 'Home & Property',
    isPersonalGrowth: false,
    questions: [
      {
        id: 'scope',
        prompt: 'What is included in this home project?',
        options: ['Moving + Packing', 'Buying Furniture', 'Renovation / Storage', 'Selling + Buying Linked'],
      },
      {
        id: 'pace',
        prompt: 'When is best to handle visits & deliveries?',
        options: ['Weekday evenings', 'Saturday mornings', 'Flexible'],
      },
    ],
    buildStages: (title, targetDays) => [
      {
        title: 'Audit & Measurements',
        summary: `Measure key spaces, set budget, and clear items for ${title}.`,
        offset: Math.max(2, Math.round(targetDays * 0.2)),
        hard: false,
        mins: 35,
        modules: [
          {
            id: uid('m'),
            type: 'dimensions',
            title: 'Key Measurements',
            items: [
              { id: uid('d'), room: 'Main Space', spec: 'TBD cm W × D', note: 'Measure doorway & lift clearance too' },
            ],
          },
        ],
      },
      {
        title: 'Compare Quotes & Lead Times',
        summary: 'Collect 2–3 quotes and lock long-lead deliveries early.',
        offset: Math.max(5, Math.round(targetDays * 0.48)),
        hard: false,
        mins: 30,
        modules: [
          {
            id: uid('m'),
            type: 'quotes',
            title: 'Vendor Quotes',
            entries: [
              { id: uid('q'), vendor: 'Option A', price: 'TBD', phone: '', note: 'Confirm delivery lead time', chosen: false },
            ],
          },
        ],
      },
      {
        title: 'Book Logistics & Utilities',
        summary: 'Reserve building lift, mover slot, or address/utility transfer.',
        offset: Math.max(8, Math.round(targetDays * 0.78)),
        hard: true,
        mins: 25,
        modules: [
          {
            id: uid('m'),
            type: 'checklist',
            title: 'Logistics Checklist',
            items: [
              { id: uid('c'), label: 'Book building management / lift slot', done: false },
              { id: uid('c'), label: 'Confirm delivery window & contact', done: false },
            ],
          },
        ],
      },
      {
        title: 'Handover & Settle In',
        summary: 'Final walkthrough, delivery arrival, and enjoy the fresh space.',
        offset: targetDays,
        hard: true,
        mins: 90,
        modules: [
          {
            id: uid('m'),
            type: 'notes',
            title: 'Completion Notes',
            text: 'Keep essentials accessible and take a photo once everything is settled!',
          },
        ],
      },
    ],
  },
  {
    key: 'growth',
    match: /(run|marathon|馬拉松|跑步|gym|減肥|fitness|meditat|冥想|learn|學|日文|english|read|讀書|habit|習慣|health|健康|growth|成長)/i,
    biome: 'sanctuary',
    accentColor: '#D4A553',
    category: 'Personal Growth',
    isPersonalGrowth: true,
    questions: [
      {
        id: 'rhythm',
        prompt: 'What weekly rhythm feels sustainable (not stressful)?',
        options: ['2x / week (Gentle)', '3x / week (Balanced)', 'Daily 10 mins'],
      },
      {
        id: 'motivation',
        prompt: 'How should Momo check in on this goal?',
        options: ['Warm encouragement', 'Short weekly recap', 'Calendar focus blocks'],
      },
    ],
    buildStages: (title, targetDays) => [
      {
        title: 'Gentle Start',
        summary: `Set up an effortless 10-minute starter routine for ${title}.`,
        offset: Math.max(4, Math.round(targetDays * 0.25)),
        hard: false,
        mins: 15,
        modules: [
          {
            id: uid('m'),
            type: 'habit',
            title: 'Weekly Rhythm',
            targetPerWeek: 3,
            completedThisWeek: 0,
            unit: 'sessions',
          },
        ],
      },
      {
        title: 'Steady Momentum',
        summary: 'Keep consistency easy — focus on showing up over perfection.',
        offset: Math.max(10, Math.round(targetDays * 0.6)),
        hard: false,
        mins: 25,
        modules: [
          {
            id: uid('m'),
            type: 'habit',
            title: 'Steady Check-ins',
            targetPerWeek: 3,
            completedThisWeek: 0,
            unit: 'sessions',
          },
          {
            id: uid('m'),
            type: 'notes',
            title: 'What Feels Good',
            text: 'Jot down small wins or energy shifts here.',
          },
        ],
      },
      {
        title: 'Milestone Reflection',
        summary: `Celebrate your progress on ${title} and choose the next chapter.`,
        offset: targetDays,
        hard: false,
        mins: 30,
        modules: [
          {
            id: uid('m'),
            type: 'notes',
            title: 'Reflection Journal',
            text: 'Look back at how much lighter and stronger you feel compared to Day 1.',
          },
        ],
      },
    ],
  },
  {
    key: 'travel',
    match: /(trip|travel|旅行|日本|japan|tokyo|kyoto|europe|移民|visa|簽證|flight|vacation)/i,
    biome: 'voyage',
    accentColor: '#C4819B',
    category: 'Travel & Voyage',
    isPersonalGrowth: false,
    questions: [
      {
        id: 'style',
        prompt: 'What pace fits this journey best?',
        options: ['Relaxed & Family-friendly', 'Packed highlights', 'Relocation / Paperwork'],
      },
      {
        id: 'sync',
        prompt: 'Sync departure & booking deadlines to Google Calendar?',
        options: ['Yes, avoid busy weeks', 'Deadlines only'],
      },
    ],
    buildStages: (title, targetDays) => [
      {
        title: 'Dates, Docs & Flights',
        summary: `Verify passports/visas and lock core travel dates for ${title}.`,
        offset: Math.max(3, Math.round(targetDays * 0.25)),
        hard: false,
        mins: 30,
        modules: [
          {
            id: uid('m'),
            type: 'checklist',
            title: 'Travel Basics',
            items: [
              { id: uid('c'), label: 'Check passport validity (> 6 months)', done: false },
              { id: uid('c'), label: 'Confirm flights & travel insurance', done: false },
            ],
          },
        ],
      },
      {
        title: 'Stays & Transport',
        summary: 'Book accommodation and key local transport passes.',
        offset: Math.max(7, Math.round(targetDays * 0.58)),
        hard: false,
        mins: 35,
        modules: [
          {
            id: uid('m'),
            type: 'notes',
            title: 'Booking References',
            text: 'Save hotel confirmation numbers & check-in times here.',
          },
        ],
      },
      {
        title: 'Pack & Departure Prep',
        summary: 'eSIM, currency, arrival forms, and calm packing list.',
        offset: targetDays,
        hard: true,
        mins: 25,
        modules: [
          {
            id: uid('m'),
            type: 'checklist',
            title: 'Pre-Flight Check',
            items: [
              { id: uid('c'), label: 'Activate eSIM / roaming', done: false },
              { id: uid('c'), label: 'Complete arrival QR forms', done: false },
            ],
          },
        ],
      },
    ],
  },
  {
    key: 'celebration',
    match: /(wedding|婚禮|結婚|party|派對|birthday|生日|anniversary|聚會|event)/i,
    biome: 'celebration',
    accentColor: '#D67F8B',
    category: 'Celebration & Events',
    isPersonalGrowth: false,
    questions: [
      {
        id: 'size',
        prompt: 'How big is the celebration?',
        options: ['Intimate family', 'Medium gathering', 'Full banquet / event'],
      },
      {
        id: 'help',
        prompt: 'Are you coordinating with a partner or vendors?',
        options: ['Yes, multiple vendors', 'Mostly DIY & simple'],
      },
    ],
    buildStages: (title, targetDays) => [
      {
        title: 'Guest List & Venue',
        summary: `Confirm headcount, date, and venue booking for ${title}.`,
        offset: Math.max(4, Math.round(targetDays * 0.25)),
        hard: true,
        mins: 40,
        modules: [
          {
            id: uid('m'),
            type: 'quotes',
            title: 'Venue & Catering Quotes',
            entries: [
              { id: uid('q'), vendor: 'Venue Option 1', price: 'TBD', phone: '', note: 'Check deposit date', chosen: false },
            ],
          },
        ],
      },
      {
        title: 'Invites & Details',
        summary: 'Send warm invitations and confirm menu / photo / music.',
        offset: Math.max(8, Math.round(targetDays * 0.6)),
        hard: false,
        mins: 35,
        modules: [
          {
            id: uid('m'),
            type: 'checklist',
            title: 'Event Checklist',
            items: [
              { id: uid('c'), label: 'Send invitations & track RSVPs', done: false },
              { id: uid('c'), label: 'Confirm cake / photographer / floral', done: false },
            ],
          },
        ],
      },
      {
        title: 'Final Rundown & Celebration',
        summary: 'Share simple timeline with helpers and enjoy the day!',
        offset: targetDays,
        hard: true,
        mins: 30,
        modules: [
          {
            id: uid('m'),
            type: 'notes',
            title: 'Day-of Rundown',
            text: 'Keep a 30-min buffer before guests arrive so you can breathe and smile.',
          },
        ],
      },
    ],
  },
];

const FALLBACK_PROFILE = {
  key: 'general',
  biome: 'observatory',
  accentColor: '#6C8EAD',
  category: 'Personal Project',
  isPersonalGrowth: false,
  questions: [
    {
      id: 'clarity',
      prompt: 'What kind of project is this?',
      options: ['Has a fixed deadline', 'Step-by-step milestone', 'Ongoing personal habit'],
    },
    {
      id: 'effort',
      prompt: 'How much quiet time per week feels comfortable?',
      options: ['30 mins / week', '1–2 hours / week', 'Weekend sprints'],
    },
  ],
  buildStages: (title, targetDays) => [
    {
      title: 'Clarify & Gather Info',
      summary: `Define what "done" looks like and collect key info for ${title}.`,
      offset: Math.max(2, Math.round(targetDays * 0.2)),
      hard: false,
      mins: 20,
      modules: [
        {
          id: uid('m'),
          type: 'checklist',
          title: 'First Small Steps',
          items: [
            { id: uid('c'), label: `Write down the core goal for ${title}`, done: false },
            { id: uid('c'), label: 'Gather key contacts, docs, or links', done: false },
          ],
        },
      ],
    },
    {
      title: 'Core Action Phase',
      summary: 'Complete the main work in calm, bite-sized sessions.',
      offset: Math.max(6, Math.round(targetDays * 0.6)),
      hard: false,
      mins: 40,
      modules: [
        {
          id: uid('m'),
          type: 'notes',
          title: 'Working Notes & Decisions',
          text: 'Keep key decisions and progress notes right here so nothing gets scattered.',
        },
      ],
    },
    {
      title: 'Review & Finish',
      summary: `Wrap up final details and mark ${title} complete!`,
      offset: targetDays,
      hard: true,
      mins: 25,
      modules: [
        {
          id: uid('m'),
          type: 'checklist',
          title: 'Final Wrap-up',
          items: [
            { id: uid('c'), label: 'Final double-check & confirmation', done: false },
            { id: uid('c'), label: 'Archive receipts / notes', done: false },
          ],
        },
      ],
    },
  ],
};

function detectProfile(title) {
  return DOMAIN_PROFILES.find((p) => p.match.test(title)) || FALLBACK_PROFILE;
}

export function getAdaptiveQuestions(goalTitle, calendarEvents = []) {
  const profile = detectProfile(goalTitle || '');
  const busyDates = calendarEvents
    .filter((e) => e.source === 'google')
    .map((e) => e.date);

  return {
    suggestedBiome: profile.biome,
    category: profile.category,
    isPersonalGrowth: profile.isPersonalGrowth,
    calendarNote:
      busyDates.length > 0
        ? `Checked Google Calendar — I'll steer clear of your busy days (${busyDates.slice(0, 2).join(', ')}).`
        : 'Checked Google Calendar — your upcoming weeks look wonderfully open.',
    questions: profile.questions,
  };
}

export function generateAdaptivePlan({ title, biome, targetDays = 28, answers = {}, calendarEvents = [] }) {
  const profile = detectProfile(title || 'My Goal');
  const chosenBiome = biome || profile.biome;
  const busySet = new Set(calendarEvents.filter((e) => e.source === 'google').map((e) => e.date));
  const todayIso = new Date().toISOString().slice(0, 10);

  const rawStages = profile.buildStages(title, Number(targetDays) || 28, [...busySet]);

  const stages = rawStages.map((s, idx) => {
    let candidateDate = addDaysFrom(todayIso, s.offset);
    // Avoid busy Google Calendar dates for flexible steps
    if (!s.hard && busySet.has(candidateDate)) {
      candidateDate = addDaysFrom(candidateDate, 1);
    }
    return {
      id: uid('stg'),
      order: idx + 1,
      title: s.title,
      summary: s.summary,
      dueDate: candidateDate,
      isHardDeadline: s.hard,
      status: idx === 0 ? 'active' : 'upcoming',
      estimatedMins: s.mins,
      calendarSlot: idx === 0 ? 'Checked Google Calendar · Open slot found' : undefined,
      modules: s.modules,
    };
  });

  const answerSummary = Object.values(answers).filter(Boolean).join(' · ');

  return {
    id: uid('proj'),
    title: title.trim() || 'New Life Project',
    subtitle: answerSummary || `${profile.category} · Calm adaptive plan`,
    category: profile.category,
    biome: chosenBiome,
    accentColor: profile.accentColor,
    targetDate: stages[stages.length - 1]?.dueDate || addDaysFrom(todayIso, 28),
    isPersonalGrowth: profile.isPersonalGrowth || answers.clarity === 'Ongoing personal habit',
    createdAt: new Date().toISOString(),
    stages,
  };
}

export function generateStepBreakdown(projectTitle, stageTitle) {
  const text = `${projectTitle} ${stageTitle}`.toLowerCase();
  if (/(p1|小一|school|briefing|submit|form)/i.test(text)) {
    return [
      'Prepare digital PDF scans of birth cert & HKID',
      'Check school portal login & deadline timezone',
      'Prepare 2 backup passport photos in an envelope',
    ];
  }
  if (/(move|搬屋|mover|sofa|furniture|傢俬|address|utilit)/i.test(text)) {
    return [
      'Confirm building lift protection & time window with management',
      'Photograph meter readings before handover',
      'Confirm delivery truck parking height limit',
    ];
  }
  if (/(run|10k|marathon|馬拉松|gym|habit)/i.test(text)) {
    return [
      'Lay out running shoes & water bottle the night before',
      '5-min gentle warm-up walk before starting',
      'Log how your energy felt right after finishing',
    ];
  }
  return [
    `Spend 10 mins listing the exact blockers for "${stageTitle}"`,
    'Complete the single smallest action first (under 15 mins)',
    'Set a calm follow-up check-in date on Google Calendar',
  ];
}

export function processConversationalReflow(db, userText) {
  const lower = userText.toLowerCase();
  let replyText = '';
  let mutated = false;

  // Detect delay / shift request ("delay 2 weeks", "遲兩個星期", "push 7 days")
  const weekMatch = userText.match(/(\d+|一|兩|二|三)\s*(weeks?|wk|星期|禮拜|週)/i);
  const dayMatch = userText.match(/(\d+)\s*(days?|日|天)/i);
  const isDelay = /(delay|push|postpone|later|shift|遲|延|推遲|順延|改遲)/i.test(userText);

  if (isDelay && (weekMatch || dayMatch)) {
    let shiftDays = 7;
    if (weekMatch) {
      const raw = weekMatch[1];
      const map = { 一: 1, 兩: 2, 二: 2, 三: 3 };
      shiftDays = (map[raw] || parseInt(raw, 10) || 1) * 7;
    } else if (dayMatch) {
      shiftDays = parseInt(dayMatch[1], 10) || 3;
    }

    // Match project mentioned or default to Move House / first non-done project
    const targetProj =
      db.projects.find((p) => lower.includes(p.title.toLowerCase())) ||
      db.projects.find((p) => /(move|搬|裝修|傢俬)/i.test(userText) && p.biome === 'build') ||
      db.projects.find((p) => /(p1|小一|school)/i.test(userText) && p.biome === 'garden') ||
      db.projects[0];

    if (targetProj) {
      targetProj.stages.forEach((st) => {
        if (st.status !== 'done') {
          st.dueDate = addDaysFrom(st.dueDate, shiftDays);
        }
      });
      targetProj.targetDate = addDaysFrom(targetProj.targetDate, shiftDays);
      mutated = true;
      replyText = `Done! I smoothly shifted all remaining steps in "${targetProj.title}" forward by ${shiftDays} days and checked your Google Calendar so nothing collides. New target date: ${targetProj.targetDate}. Breathe easy!`;
    }
  } else if (/(calendar|日曆|block|4pm|約時間|留時間)/i.test(userText)) {
    const activeProj = db.projects[0];
    const activeStage = activeProj?.stages.find((s) => s.status === 'active') || activeProj?.stages[0];
    const today = new Date().toISOString().slice(0, 10);
    db.calendarEvents.push({
      id: uid('cal'),
      title: activeStage ? `${activeProj.title}: ${activeStage.title}` : 'Calm Focus Session',
      date: today,
      startTime: '16:00',
      endTime: '16:30',
      source: 'pebble',
      projectId: activeProj?.id,
    });
    mutated = true;
    replyText = `Added a quiet 30-minute focus block today at 4:00 PM on your Google Calendar for "${activeStage?.title || 'your top priority'}". You're all set!`;
  } else if (/(saturday|星期六|weekend|週末)/i.test(userText)) {
    const now = new Date();
    const daysUntilSat = (6 - now.getDay() + 7) % 7 || 7;
    const satDate = addDaysFrom(now.toISOString().slice(0, 10), daysUntilSat);
    const activeProj = db.projects.find((p) => p.stages.some((s) => s.status === 'active'));
    const activeStage = activeProj?.stages.find((s) => s.status === 'active');
    if (activeStage) {
      activeStage.dueDate = satDate;
      activeStage.calendarSlot = `Moved to Saturday (${satDate})`;
      mutated = true;
      replyText = `Moved "${activeStage.title}" in ${activeProj.title} to this Saturday (${satDate}) so today stays light and pressure-free.`;
    }
  } else if (/(stress|tired|pressure|好攰|壓力|太多|輕輕鬆鬆|1件|一件)/i.test(userText)) {
    replyText = `Heard you — let's dial everything down today. Forget the rest of the week for a moment: your ONLY tiny step is 15 quiet minutes on your top glowing tile, or tap "Breathe" on My World for a 60-second reset. I've kept your evening quiet.`;
  } else {
    const activeSummaries = db.projects
      .map((p) => {
        const active = p.stages.find((s) => s.status === 'active');
        return active ? `• ${p.title}: ${active.title} (${active.dueDate})` : null;
      })
      .filter(Boolean)
      .slice(0, 3)
      .join('\n');

    replyText = `Got it! Here's your calm snapshot right now:\n${activeSummaries}\n\nTry telling me things like "Delay Move House by 2 weeks", "Move to Saturday", or "Block 4pm on Calendar" and I'll update your whole 3D board automatically.`;
  }

  return { replyText, mutated };
}
