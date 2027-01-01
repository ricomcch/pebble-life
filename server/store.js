import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function addDays(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function createInitialData() {
  return {
    stars: 12,
    settings: {
      userName: 'Rico',
      dailyDigestTime: '08:30',
      quietHoursStart: '21:00',
      tone: 'warm_friend',
      googleCalendarConnected: true,
      googleCalendarEmail: 'rico@gmail.com',
    },
    calendarEvents: [
      {
        id: 'cal-1',
        title: 'Work Sprint Review',
        date: addDays(1),
        startTime: '14:00',
        endTime: '15:30',
        source: 'google',
      },
      {
        id: 'cal-2',
        title: 'Family Dinner',
        date: addDays(3),
        startTime: '18:30',
        endTime: '21:00',
        source: 'google',
      },
      {
        id: 'cal-3',
        title: 'Business Travel (Busy)',
        date: addDays(8),
        startTime: '09:00',
        endTime: '18:00',
        source: 'google',
      },
      {
        id: 'cal-4',
        title: 'P1 School Briefing Registration',
        date: addDays(2),
        startTime: '10:00',
        endTime: '10:30',
        source: 'pebble',
        projectId: 'proj-p1',
      },
      {
        id: 'cal-5',
        title: 'Confirm Mover Final Quote',
        date: addDays(5),
        startTime: '17:00',
        endTime: '17:45',
        source: 'pebble',
        projectId: 'proj-move',
      },
    ],
    projects: [
      {
        id: 'proj-p1',
        title: 'P1 School',
        subtitle: 'Primary One Admission (DSS + Discretionary)',
        category: 'Family & Education',
        biome: 'garden',
        accentColor: '#6E9A7D',
        targetDate: addDays(26),
        isPersonalGrowth: false,
        createdAt: new Date().toISOString(),
        stages: [
          {
            id: 'p1-s1',
            order: 1,
            title: 'Shortlist & Open Days',
            summary: 'Compare 6 target schools and bookmark briefing dates.',
            dueDate: addDays(-6),
            isHardDeadline: false,
            status: 'done',
            estimatedMins: 40,
            modules: [
              {
                id: 'm-p1-1',
                type: 'checklist',
                title: 'Shortlisted Schools',
                items: [
                  { id: 'c1', label: 'St. Paul Co-ed Primary briefing', done: true },
                  { id: 'c2', label: 'DBS Primary campus tour', done: true },
                  { id: 'c3', label: 'Check Discretionary points (20 pts)', done: true },
                ],
              },
            ],
          },
          {
            id: 'p1-s2',
            order: 2,
            title: 'Portfolio & Photos',
            summary: 'Organize child achievements, passport photos & birth cert.',
            dueDate: addDays(-2),
            isHardDeadline: false,
            status: 'done',
            estimatedMins: 30,
            modules: [
              {
                id: 'm-p1-2',
                type: 'notes',
                title: 'Portfolio Highlights',
                text: 'Keep concise (4 pages max): Lego robotics project, swimming medal, and kindergarten teacher recommendation.',
              },
            ],
          },
          {
            id: 'p1-s3',
            order: 3,
            title: 'Check Briefing & Submit Forms',
            summary: 'Verify required documents tonight before registration opens.',
            dueDate: addDays(2),
            isHardDeadline: true,
            status: 'active',
            estimatedMins: 15,
            calendarSlot: 'Today · Free after 4:00 PM',
            modules: [
              {
                id: 'm-p1-3a',
                type: 'checklist',
                title: 'Required Submission Documents',
                items: [
                  { id: 'd1', label: 'Child HK Birth Certificate copy', done: true },
                  { id: 'd2', label: '2x recent passport photos (white bg)', done: false },
                  { id: 'd3', label: 'Stamped address proof (utility bill)', done: false },
                  { id: 'd4', label: 'Parent HKID copies', done: true },
                ],
              },
              {
                id: 'm-p1-3b',
                type: 'links',
                title: 'Application Portals',
                links: [
                  { id: 'l1', label: 'EDB P1 Admission Portal', url: 'https://www.edb.gov.hk' },
                  { id: 'l2', label: 'School A Online Briefing Form', url: 'https://example.edu.hk' },
                ],
              },
            ],
          },
          {
            id: 'p1-s4',
            order: 4,
            title: 'Interview Prep & Results',
            summary: 'Playful story-telling practice & track result release.',
            dueDate: addDays(16),
            isHardDeadline: true,
            status: 'upcoming',
            estimatedMins: 30,
            modules: [
              {
                id: 'm-p1-4',
                type: 'notes',
                title: 'Calm Prep Reminders',
                text: 'Keep it fun and pressure-free — 10 min picture-book chat after dinner 3x a week.',
              },
            ],
          },
        ],
      },
      {
        id: 'proj-move',
        title: 'Move House',
        subtitle: 'Sell flat, pack storage room & move into new home',
        category: 'Home & Property',
        biome: 'build',
        accentColor: '#C98A6B',
        targetDate: addDays(19),
        isPersonalGrowth: false,
        createdAt: new Date().toISOString(),
        stages: [
          {
            id: 'mv-s1',
            order: 1,
            title: 'Quotes & Budget',
            summary: 'Gather 3 moving quotes & check building lift booking rules.',
            dueDate: addDays(-8),
            isHardDeadline: false,
            status: 'done',
            estimatedMins: 35,
            modules: [
              {
                id: 'm-mv-1',
                type: 'quotes',
                title: 'Moving Company Quotes',
                entries: [
                  { id: 'q1', vendor: 'SwiftMove HK', price: 'HK$5,800', phone: '2388-1120', note: 'Includes 30 cartons + wardrobe box', chosen: true },
                  { id: 'q2', vendor: 'Harbor Van Co.', price: 'HK$6,400', phone: '2711-8890', note: 'Extra charge for piano/stairs', chosen: false },
                ],
              },
            ],
          },
          {
            id: 'mv-s2',
            order: 2,
            title: 'Pack Storage Room',
            summary: 'Sort seasonal boxes, donate unused items & label clearly.',
            dueDate: addDays(-3),
            isHardDeadline: false,
            status: 'done',
            estimatedMins: 60,
            modules: [
              {
                id: 'm-mv-2',
                type: 'checklist',
                title: 'Storage Room Audit',
                items: [
                  { id: 'st1', label: 'Label winter clothes boxes', done: true },
                  { id: 'st2', label: 'Book charity pickup for old books', done: true },
                ],
              },
            ],
          },
          {
            id: 'mv-s3',
            order: 3,
            title: 'Confirm Movers & Sofa Size',
            summary: 'Lock moving truck slot & verify living room sofa clearance.',
            dueDate: addDays(5),
            isHardDeadline: true,
            status: 'active',
            estimatedMins: 25,
            calendarSlot: 'Wed · Free at 5:00 PM',
            modules: [
              {
                id: 'm-mv-3a',
                type: 'quotes',
                title: 'Final Mover & Furniture Quotes',
                entries: [
                  { id: 'q3', vendor: 'SwiftMove HK (Deposit)', price: 'HK$1,500', phone: '2388-1120', note: 'Confirm 9:30 AM lift reservation', chosen: true },
                  { id: 'q4', vendor: 'Nordic Living Sofa', price: 'HK$14,800', phone: '2540-3321', note: '5-week lead time · 215cm width', chosen: false },
                ],
              },
              {
                id: 'm-mv-3b',
                type: 'dimensions',
                title: 'New Home Room Measurements',
                items: [
                  { id: 'rm1', room: 'Living Room Wall', spec: '260 cm W × 95 cm D', note: 'Fits 3-seater sofa + side lamp' },
                  { id: 'rm2', room: 'Main Lift Door', spec: '88 cm W × 205 cm H', note: 'Check sofa packaging box diagonal' },
                ],
              },
            ],
          },
          {
            id: 'mv-s4',
            order: 4,
            title: 'Utilities & Address Change',
            summary: 'Transfer electricity, broadband, banks & GovHK address.',
            dueDate: addDays(14),
            isHardDeadline: false,
            status: 'upcoming',
            estimatedMins: 30,
            modules: [
              {
                id: 'm-mv-4',
                type: 'checklist',
                title: 'Address Update List',
                items: [
                  { id: 'u1', label: 'CLP / HK Electric account transfer', done: false },
                  { id: 'u2', label: 'Fiber broadband relocation appointment', done: false },
                  { id: 'u3', label: 'GovHK & banks address update', done: false },
                ],
              },
            ],
          },
          {
            id: 'mv-s5',
            order: 5,
            title: 'Handover & Move-In Day',
            summary: 'Final meter reading, key handover & cozy first night.',
            dueDate: addDays(19),
            isHardDeadline: true,
            status: 'upcoming',
            estimatedMins: 120,
            modules: [
              {
                id: 'm-mv-5',
                type: 'notes',
                title: 'First-Night Essentials Bag',
                text: 'Pack chargers, bedding, toiletries, kids pajamas, kettle & snacks in one separate carry bag.',
              },
            ],
          },
        ],
      },
      {
        id: 'proj-run',
        title: 'Run 10K',
        subtitle: 'Calm weekly running rhythm & stamina build',
        category: 'Personal Growth',
        biome: 'sanctuary',
        accentColor: '#D4A553',
        targetDate: addDays(40),
        isPersonalGrowth: true,
        createdAt: new Date().toISOString(),
        stages: [
          {
            id: 'rn-s1',
            order: 1,
            title: 'Easy 3K Foundation',
            summary: 'Build comfortable breathing pace without pushing hard.',
            dueDate: addDays(-12),
            isHardDeadline: false,
            status: 'done',
            estimatedMins: 25,
            modules: [
              {
                id: 'm-rn-1',
                type: 'habit',
                title: 'Weekly Easy Runs',
                targetPerWeek: 3,
                completedThisWeek: 3,
                unit: 'runs',
              },
            ],
          },
          {
            id: 'rn-s2',
            order: 2,
            title: 'Steady 5K Rhythm',
            summary: 'Consistent conversational-pace jogs along waterfront.',
            dueDate: addDays(-4),
            isHardDeadline: false,
            status: 'done',
            estimatedMins: 35,
            modules: [
              {
                id: 'm-rn-2',
                type: 'habit',
                title: '5K Waterfront Sessions',
                targetPerWeek: 3,
                completedThisWeek: 3,
                unit: 'runs',
              },
            ],
          },
          {
            id: 'rn-s3',
            order: 3,
            title: '7K Scenic Endurance',
            summary: '2 short weekday runs + 1 relaxed Sunday waterfront jog.',
            dueDate: addDays(7),
            isHardDeadline: false,
            status: 'active',
            estimatedMins: 45,
            calendarSlot: 'Sat · Morning open',
            modules: [
              {
                id: 'm-rn-3a',
                type: 'habit',
                title: 'This Week Running Rhythm',
                targetPerWeek: 3,
                completedThisWeek: 2,
                unit: 'runs',
              },
              {
                id: 'm-rn-3b',
                type: 'notes',
                title: 'Energy & Reflection',
                text: 'Running before breakfast clears moving stress. Keep heart rate easy (Zone 2).',
              },
            ],
          },
          {
            id: 'rn-s4',
            order: 4,
            title: '10K Celebration Run',
            summary: 'Complete a relaxed 10K loop and treat yourself to brunch.',
            dueDate: addDays(35),
            isHardDeadline: false,
            status: 'upcoming',
            estimatedMins: 65,
            modules: [
              {
                id: 'm-rn-4',
                type: 'notes',
                title: 'Race Day Joy',
                text: 'No time pressure — finish smiling with steady breath.',
              },
            ],
          },
        ],
      },
      {
        id: 'proj-japan',
        title: 'Japan Trip',
        subtitle: 'Relaxed Kyoto & Tokyo family getaway',
        category: 'Travel & Joy',
        biome: 'voyage',
        accentColor: '#C4819B',
        targetDate: addDays(45),
        isPersonalGrowth: false,
        createdAt: new Date().toISOString(),
        stages: [
          {
            id: 'jp-s1',
            order: 1,
            title: 'Flights & Dates',
            summary: 'Lock direct morning flights synced with school holidays.',
            dueDate: addDays(-5),
            isHardDeadline: false,
            status: 'done',
            estimatedMins: 30,
            modules: [
              {
                id: 'm-jp-1',
                type: 'notes',
                title: 'Flight Ref',
                text: 'CX504 · 09:05 departure. Window seats booked for family.',
              },
            ],
          },
          {
            id: 'jp-s2',
            order: 2,
            title: 'Book Ryokan & Trains',
            summary: 'Reserve family-friendly Kyoto hotel & Shinkansen seats.',
            dueDate: addDays(11),
            isHardDeadline: false,
            status: 'active',
            estimatedMins: 30,
            calendarSlot: 'Sun · Open afternoon',
            modules: [
              {
                id: 'm-jp-2',
                type: 'checklist',
                title: 'Booking Essentials',
                items: [
                  { id: 'j1', label: 'Confirm Kyoto ryokan private onsen', done: false },
                  { id: 'j2', label: 'Reserve Shinkansen oversized luggage seats', done: false },
                  { id: 'j3', label: 'Check passport expiry (> 6 months)', done: true },
                ],
              },
            ],
          },
          {
            id: 'jp-s3',
            order: 3,
            title: 'Gentle Day Plan',
            summary: 'Pick 1 main highlight per day so the trip stays unhurried.',
            dueDate: addDays(25),
            isHardDeadline: false,
            status: 'upcoming',
            estimatedMins: 25,
            modules: [
              {
                id: 'm-jp-3',
                type: 'notes',
                title: 'Must-Visit Cozy Spots',
                text: 'Arashiyama morning walk, Kyoto Railway Museum for kid, Uji matcha stop.',
              },
            ],
          },
          {
            id: 'jp-s4',
            order: 4,
            title: 'Pack & eSIM Setup',
            summary: 'Activate Japan eSIM, ICOCA cards & Visit Japan Web QR.',
            dueDate: addDays(42),
            isHardDeadline: true,
            status: 'upcoming',
            estimatedMins: 20,
            modules: [
              {
                id: 'm-jp-4',
                type: 'checklist',
                title: 'Pre-Departure Quick Check',
                items: [
                  { id: 'j4', label: 'Fill Visit Japan Web immigration QR', done: false },
                  { id: 'j5', label: 'Top up Apple Wallet Suica / ICOCA', done: false },
                ],
              },
            ],
          },
        ],
      },
    ],
    messages: [
      {
        id: 'msg-1',
        sender: 'momo',
        timestamp: 'Today · 8:30 AM',
        text: "Good morning! Today is light — just 1 key step: P1 School briefing registration opens in 2 days. Spending 15 quiet minutes checking your documents tonight will keep tomorrow effortless. Your Google Calendar is free after 4:00 PM.",
        quickActions: [
          { label: 'Mark Done', actionType: 'complete_top_step', payload: { projectId: 'proj-p1' } },
          { label: 'Block 4pm on Calendar', actionType: 'block_calendar', payload: { projectId: 'proj-p1', title: 'P1 Briefing Prep (20m)', time: '16:00' } },
          { label: 'Move to Saturday', actionType: 'shift_saturday', payload: { projectId: 'proj-p1' } },
          { label: 'Balance Busy Weeks', actionType: 'auto_balance' },
        ],
      },
      {
        id: 'msg-2',
        sender: 'momo',
        timestamp: 'Yesterday · 5:20 PM',
        text: "Quick heads-up on Move House: your moving company deposit & sofa measurement sit right before your P1 interview week. Whenever plans shift (e.g. renovation delayed 2 weeks), just tell me here and I'll smoothly reflow every connected date for you.",
      },
    ],
  };
}

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    const initial = createInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

export function readDB() {
  return ensureStore();
}

export function writeDB(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  return data;
}

export function resetDB() {
  const initial = createInitialData();
  return writeDB(initial);
}
