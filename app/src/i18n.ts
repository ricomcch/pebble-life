import { BiomeType } from './types';

export type Lang = 'en' | 'zh-Hant';

export const TRANSLATIONS = {
  en: {
    appTitle: 'My Life Projects',
    loadingWorld: 'Loading your 3D Life Board...',
    connectError: 'Could not connect to server',
    retry: 'Retry',
    activeStepsSynced: (n: number) => `${n} active steps · Synced with Google Calendar`,
    breathe: 'Breathe',
    orbitHint: 'Drag to rotate 3D board · Tap any tile to play stages',
    personalGoal: 'Personal Goal',
    dueInDays: (d: number) => `Due in ${d}d`,
    todaysStep: (projectTitle: string) => `TODAY'S STEP · ${projectTitle.toUpperCase()}`,
    openPath: 'Open Path →',
    completeStepBtn: 'Complete Step ★ +1',
    stageOf: (order: number, total: number, targetDate: string) =>
      `Stage ${order} of ${total} · Target ${targetDate}`,
    dueTag: (date: string) => `${date} · Due`,
    navWorld: 'My World',
    navTimeline: 'Timeline',
    navCheckin: 'Check-in',
    navNew: 'New Goal',
    toastCompleted: 'Stage completed! ★ +1 — Your 3D world leveled up',
    toastBreakdown: 'AI added helpful sub-steps to this stage',
    toastBalanced: 'Balanced your crowded week cleanly',
    toastReset: 'Demo world restored',
    toastCreated: 'New 3D tile added to your Life Board ★',
    allCompleteFocus: 'All your active steps are complete — enjoy the calm!',

    // StepModulesSheet
    completedBadge: 'Completed ✓',
    hardDeadline: (date: string) => `Hard Deadline · ${date}`,
    flexibleDate: (date: string) => `Flexible · ${date}`,
    stagePrefix: (order: number, title: string) => `Stage ${order}: ${title}`,
    gcalSyncedDate: (date: string) => `Google Calendar synced · ${date}`,
    addChecklistPlaceholder: 'Add a checklist item...',
    vendorPlaceholder: 'Vendor name',
    pricePlaceholder: 'HK$',
    roomPlaceholder: 'Room / spot',
    specPlaceholder: 'e.g. 220 × 90 cm',
    chosenTag: '· Chosen ✓',
    writeNotesPlaceholder: 'Write notes for this step...',
    aiBreakdownBtn: 'AI Break Down Step',
    addToolBtn: 'Add Tool',
    completeStageBtn: 'Complete Stage ★ +1',
    stageDoneBanner: (title: string) => `✓ Stage completed on ${title}`,
    modTypes: {
      checklist: 'Checklist',
      quotes: 'Quotes',
      dimensions: 'Dimensions',
      habit: 'Habit',
      notes: 'Notes',
      links: 'Links',
    },
    habitBump: (unit: string) => `+1 ${unit.endsWith('s') ? unit.slice(0, -1) : unit || 'Log'}`,

    // TimelineView
    timelineTitle: 'Concurrent Timeline',
    timelineSubtitle: (n: number) => `${n} active life projects · Synced with Google Calendar`,
    gcalOn: 'Google Cal On',
    crowdedTitle: (weekLabel: string, count: number) =>
      `${weekLabel} has ${count} overlapping milestones`,
    crowdedBody:
      'We can softly move a flexible step earlier into an open Google Calendar slot so your hard deadlines stay calm.',
    autoBalanceBtn: 'Auto-Balance Busy Week',
    fullWeek: 'Full Week',
    googleTag: 'Google',
    syncedTag: 'Synced',
    calmSkiesEmpty: 'Calm skies — no project deadlines here.',
    deadlinePrefix: 'Deadline · ',
    stageShort: (n: number) => `Stage ${n}`,
    weeks: [
      { label: 'This Week', hint: 'Next 7 days' },
      { label: 'Next Week', hint: 'Days 8–14' },
      { label: 'Week 3', hint: 'Days 15–21' },
      { label: 'Week 4 & Beyond', hint: 'Days 22+' },
    ],

    // CheckInView
    checkinPill: (stars: number) => `Daily Check-in · Tap Momo to wave · ${stars} ★`,
    momoName: 'Momo',
    chatPlaceholder: 'Tell Momo to shift dates, block calendar, or simplify...',
    promptSuggestions: [
      'Delay Move House by 2 weeks',
      'Block 4pm on Calendar',
      'Move to Saturday',
      'I feel stressed today',
    ],

    // NewGoalWizard
    newGoalHeading: 'Add Any Life Goal',
    newGoalSubheading:
      'Type any personal project or habit — AI adapts the questions, stages, and 3D tile for you.',
    dragToSpin: 'Drag to spin 3D tile',
    goalInputPlaceholder: 'e.g. Sell my flat, Plan wedding, Run 10K, 報 P1...',
    adaptBtn: 'Adapt',
    chooseStyleLabel: 'Choose 3D Board Style (Auto-matched)',
    targetTimeframeLabel: 'Target Timeframe',
    buildTileBtn: 'Build 3D Tile & Plan ★',
    exampleGoals: [
      'Sell current flat',
      'Buy living room sofa',
      'Run Tokyo Marathon 2027',
      'Plan Wedding',
      'Learn Japanese N4',
      'Move Storage Room',
    ],
    horizons: [
      { label: '2 weeks', days: 14 },
      { label: '1 month', days: 30 },
      { label: '6 weeks', days: 42 },
      { label: '2 months', days: 60 },
    ],

    // BreatheModal
    breatheKicker: '60-Second Calm Reset',
    breatheIn: 'Breathe In',
    breatheHold: 'Hold Softly',
    breatheOut: 'Breathe Out',
    onlyThingToday: 'THE ONLY THING THAT MATTERS TODAY',
    returnCalmly: 'Return Calmly',

    // Biomes
    biomes: {
      garden: { label: 'School & Family', shortDesc: 'Education, P1, parenting' },
      build: { label: 'Home & Build', shortDesc: 'Moving, furniture, house' },
      sanctuary: { label: 'Personal Growth', shortDesc: 'Fitness, habits, mindfulness' },
      voyage: { label: 'Travel & Voyage', shortDesc: 'Trips, visas, career' },
      observatory: { label: 'Study & Goals', shortDesc: 'Finance, exams, creative' },
      celebration: { label: 'Celebration', shortDesc: 'Weddings, parties, milestones' },
    } as Record<BiomeType, { label: string; shortDesc: string }>,
  },

  'zh-Hant': {
    appTitle: '我的人生項目',
    loadingWorld: '正在載入你的 3D 生活棋盤...',
    connectError: '暫時未能連接伺服器',
    retry: '重試',
    activeStepsSynced: (n: number) => `${n} 個進行中步驟 · 已同步 Google 日曆`,
    breathe: '深呼吸',
    orbitHint: '拖曳旋轉 3D 棋盤 · 點擊地塊進入關卡',
    personalGoal: '個人成長',
    dueInDays: (d: number) => `尚餘 ${d} 日`,
    todaysStep: (projectTitle: string) => `今日焦點 · ${projectTitle}`,
    openPath: '打開關卡 →',
    completeStepBtn: '完成此步 ★ +1',
    stageOf: (order: number, total: number, targetDate: string) =>
      `第 ${order} / ${total} 關 · 目標 ${targetDate}`,
    dueTag: (date: string) => `${date} · 死線`,
    navWorld: '我的世界',
    navTimeline: '時間線',
    navCheckin: '每日關心',
    navNew: '新增目標',
    toastCompleted: '完成本關！★ +1 — 你的 3D 世界升級了',
    toastBreakdown: 'AI 已為這一步補充實用細項',
    toastBalanced: '已為你自動平衡較忙碌的一週',
    toastReset: '已重設示範世界',
    toastCreated: '新的 3D 地塊已加入你的生活棋盤 ★',
    allCompleteFocus: '今日所有重點步驟都完成了 — 好好放鬆一下！',

    // StepModulesSheet
    completedBadge: '已完成 ✓',
    hardDeadline: (date: string) => `硬性死線 · ${date}`,
    flexibleDate: (date: string) => `彈性日期 · ${date}`,
    stagePrefix: (order: number, title: string) => `第 ${order} 關：${title}`,
    gcalSyncedDate: (date: string) => `已同步 Google 日曆 · ${date}`,
    addChecklistPlaceholder: '新增清單項目...',
    vendorPlaceholder: '公司 / 商戶名稱',
    pricePlaceholder: '港幣 HK$',
    roomPlaceholder: '房間 / 位置',
    specPlaceholder: '例如 220 × 90 cm',
    chosenTag: '· 已選用 ✓',
    writeNotesPlaceholder: '記下這一步的重點或備忘...',
    aiBreakdownBtn: 'AI 幫我拆細步驟',
    addToolBtn: '加入工具',
    completeStageBtn: '完成本關 ★ +1',
    stageDoneBanner: (title: string) => `✓ 已完成「${title}」此階段`,
    modTypes: {
      checklist: '清單',
      quotes: '報價對比',
      dimensions: '尺寸記錄',
      habit: '每週打卡',
      notes: '筆記',
      links: '連結',
    },
    habitBump: () => '+1 次打卡',

    // TimelineView
    timelineTitle: '跨項目時間線',
    timelineSubtitle: (n: number) => `${n} 個進行中項目 · 已同步 Google 日曆`,
    gcalOn: 'Google 日曆已連',
    crowdedTitle: (weekLabel: string, count: number) =>
      `${weekLabel}有 ${count} 個項目里程碑撞期`,
    crowdedBody:
      '我們可以幫你把彈性步驟輕輕移前到 Google 日曆的空檔，讓重要死線更有喘息空間。',
    autoBalanceBtn: '一鍵平衡忙碌週',
    fullWeek: '較忙一週',
    googleTag: 'Google',
    syncedTag: '已同步',
    calmSkiesEmpty: '風平浪靜 — 本週沒有項目死線。',
    deadlinePrefix: '死線 · ',
    stageShort: (n: number) => `第 ${n} 關`,
    weeks: [
      { label: '本週', hint: '未來 7 日' },
      { label: '下週', hint: '第 8–14 日' },
      { label: '第 3 週', hint: '第 15–21 日' },
      { label: '第 4 週及之後', hint: '22 日後' },
    ],

    // CheckInView
    checkinPill: (stars: number) => `每日關心 · 點擊 Momo 揮手 · ${stars} ★`,
    momoName: 'Momo',
    chatPlaceholder: '同 Momo 講推遲日期、預留日曆或減輕節奏...',
    promptSuggestions: [
      '搬屋推遲兩星期',
      '幫我日曆留 4pm',
      '移去星期六做',
      '今日覺得好大壓力',
    ],

    // NewGoalWizard
    newGoalHeading: '新增任何人生目標',
    newGoalSubheading:
      '輸入任何個人項目或習慣 — AI 會自動調整問題、階段、步驟工具同 3D 地塊。',
    dragToSpin: '拖曳旋轉 3D 地塊',
    goalInputPlaceholder: '例如：放售現居、買梳化、跑馬拉松、報 P1 小一...',
    adaptBtn: '智能分析',
    chooseStyleLabel: '選擇 3D 棋盤風格（已自動配對）',
    targetTimeframeLabel: '預計完成時間',
    buildTileBtn: '建立 3D 地塊及計劃 ★',
    exampleGoals: [
      '放售現居',
      '買客廳梳化',
      '跑東京馬拉松 2027',
      '籌備婚禮',
      '學日文 N4',
      '整理搬迷你倉',
    ],
    horizons: [
      { label: '2 星期', days: 14 },
      { label: '1 個月', days: 30 },
      { label: '6 星期', days: 42 },
      { label: '2 個月', days: 60 },
    ],

    // BreatheModal
    breatheKicker: '60 秒靜心減壓',
    breatheIn: '慢慢吸氣',
    breatheHold: '輕輕屏息',
    breatheOut: '緩緩呼氣',
    onlyThingToday: '今日唯一最重要的事',
    returnCalmly: '平靜返回',

    // Biomes
    biomes: {
      garden: { label: '升學與家庭', shortDesc: '報學校、P1、育兒安排' },
      build: { label: '家居與搬遷', shortDesc: '搬屋、裝修、買傢俬' },
      sanctuary: { label: '個人成長', shortDesc: '運動、習慣、靜心' },
      voyage: { label: '旅行與遠行', shortDesc: '旅遊、簽證、轉工' },
      observatory: { label: '進修與規劃', shortDesc: '理財、考試、創作' },
      celebration: { label: '慶典與活動', shortDesc: '婚禮、派對、紀念日' },
    } as Record<BiomeType, { label: string; shortDesc: string }>,
  },
} as const;

export function formatShortDateLocale(iso: string, lang: Lang): string {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  if (lang === 'zh-Hant') {
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Localizes the built-in seeded demo projects/messages cleanly when viewing in Traditional Chinese,
 * while preserving user-created custom project titles as-is.
 */
const DEMO_ZH_MAP: Record<string, string> = {
  'P1 School': '小一入學申請',
  'Primary One Admission (DSS + Discretionary)': '小一入學（直資＋自行分配學位）',
  'Shortlist & Open Days': '心儀學校及開放日',
  'Compare 6 target schools and bookmark briefing dates.': '比較 6 間心儀小學並記下簡介會日期。',
  'Portfolio & Photos': '個人檔案及證件相',
  'Organize child achievements, passport photos & birth cert.': '整理小朋友獎狀、證件相及出世紙。',
  'Check Briefing & Submit Forms': '核對簡介會文件及遞交申請',
  'Verify required documents tonight before registration opens.': '今晚先核對所需文件，讓明天報名更輕鬆。',
  'Today · Free after 4:00 PM': '今日 · 下午 4:00 後有空檔',
  'Interview Prep & Results': '面試準備及放榜',
  'Playful story-telling practice & track result release.': '輕鬆說故事練習並留意放榜日期。',
  'Required Submission Documents': '遞交必備文件清單',
  'Child HK Birth Certificate copy': '小朋友香港出世紙副本',
  '2x recent passport photos (white bg)': '近照證件相 2 張（白底）',
  'Stamped address proof (utility bill)': '有效住址證明（水電煤單）',
  'Parent HKID copies': '父母身份證副本',
  'Application Portals': '報名網站連結',
  'EDB P1 Admission Portal': '教育局小一入學電子平台',
  'School A Online Briefing Form': '心儀小學簡介會網上報名',

  'Move House': '搬屋大計',
  'Sell flat, pack storage room & move into new home': '放售現居、整理儲物室及搬入新居',
  'Quotes & Budget': '搬屋報價及預算',
  'Gather 3 moving quotes & check building lift booking rules.': '比較 3 間搬屋公司報價並查詢大廈預約升降機規定。',
  'Pack Storage Room': '整理及打包儲物室',
  'Sort seasonal boxes, donate unused items & label clearly.': '分類換季物品、捐贈舊物並貼好箱頭標籤。',
  'Confirm Movers & Sofa Size': '落實搬屋公司及度梳化尺寸',
  'Lock moving truck slot & verify living room sofa clearance.': '確認搬運時段並核對客廳與電梯門尺寸。',
  'Wed · Free at 5:00 PM': '週三 · 下午 5:00 有空檔',
  'Final Mover & Furniture Quotes': '搬屋及傢俬報價對比',
  'New Home Room Measurements': '新居空間尺寸記錄',
  'Living Room Wall': '客廳主牆',
  'Main Lift Door': '大廈升降機門',
  'Utilities & Address Change': '水電上網及更改地址',
  'Transfer electricity, broadband, banks & GovHK address.': '安排電費、寬頻搬遷及銀行／政府部門改地址。',
  'Handover & Move-In Day': '收樓交吉及入伙日',
  'Final meter reading, key handover & cozy first night.': '抄水電錶、交收鎖匙，輕鬆迎接新居第一晚。',

  'Run 10K': '跑 10 公里目標',
  'Calm weekly running rhythm & stamina build': '輕鬆每週跑步節奏，循序建立耐力',
  'Easy 3K Foundation': '輕鬆 3K 起步',
  'Steady 5K Rhythm': '穩定 5K 節奏',
  '7K Scenic Endurance': '7K 海濱耐力跑',
  '2 short weekday runs + 1 relaxed Sunday waterfront jog.': '平日兩次輕鬆短跑＋星期日海濱慢跑。',
  'Sat · Morning open': '週六 · 早上時間充裕',
  'This Week Running Rhythm': '本週跑步節奏',
  'Energy & Reflection': '身心狀態小記',
  '10K Celebration Run': '10K 達標慶祝跑',

  'Japan Trip': '日本親子旅行',
  'Relaxed Kyoto & Tokyo family getaway': '慢活京都與東京家庭之旅',
  'Flights & Dates': '機票及請假日期',
  'Book Ryokan & Trains': '預訂溫泉旅館及新幹線',
  'Reserve family-friendly Kyoto hotel & Shinkansen seats.': '預訂親子友善京都旅館及新幹線行李位。',
  'Sun · Open afternoon': '週日 · 下午有空檔',
  'Booking Essentials': '預訂必備清單',
  'Confirm Kyoto ryokan private onsen': '確認京都旅館私人風呂',
  'Reserve Shinkansen oversized luggage seats': '預訂新幹線大型行李座位',
  'Check passport expiry (> 6 months)': '檢查護照有效期（多於 6 個月）',
  'Gentle Day Plan': '輕鬆每日行程',
  'Pack & eSIM Setup': '行李、eSIM 及入境 QR',

  'Mark Done': '標記完成',
  'Block 4pm on Calendar': '日曆留 4pm',
  'Move to Saturday': '移去星期六',
  'Balance Busy Weeks': '平衡忙碌週',
  'Today · 8:30 AM': '今日 · 早上 8:30',
  'Yesterday · 5:20 PM': '昨日 · 下午 5:20',
  'Just now': '剛剛',
  "Good morning! Today is light — just 1 key step: P1 School briefing registration opens in 2 days. Spending 15 quiet minutes checking your documents tonight will keep tomorrow effortless. Your Google Calendar is free after 4:00 PM.":
    '早安！今日節奏好輕鬆 — 只需要留意 1 件重點：「小一入學申請」簡介會仲有 2 日就開放報名。今晚抽 15 分鐘安靜核對一下文件，聽日就會輕鬆好多。你嘅 Google 日曆喺下午 4:00 後都有空檔。',
  "Quick heads-up on Move House: your moving company deposit & sofa measurement sit right before your P1 interview week. Whenever plans shift (e.g. renovation delayed 2 weeks), just tell me here and I'll smoothly reflow every connected date for you.":
    '提提你關於「搬屋大計」：落實搬屋訂金同度梳化尺寸剛好排喺小一面試週前夕。如果現實計劃有變（例如裝修遲兩星期），隨時直接喺度同我講，我會自動幫你順延所有相關日期！',
};

export function locText(text: string, lang: Lang): string {
  if (lang !== 'zh-Hant' || !text) return text;
  return DEMO_ZH_MAP[text] || text;
}
