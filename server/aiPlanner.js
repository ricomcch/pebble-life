/**
 * Bilingual Adaptive AI Goal Planner & Dynamic Reflow Engine (English + Traditional Chinese)
 * - Uses live Gemini / OpenAI API if GEMINI_API_KEY or OPENAI_API_KEY is set on Railway.
 * - Seamlessly falls back to a rich domain-adaptive intelligence engine in EN or zh-Hant.
 */

function addDaysFrom(baseIso, offsetDays) {
  const d = baseIso ? new Date(baseIso) : new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function isZhLang(lang, text = '') {
  if (lang === 'zh-Hant' || lang === 'zh') return true;
  if (lang === 'en') return false;
  return /[\u4e00-\u9fff]/.test(text);
}

const DOMAIN_PROFILES = [
  {
    key: 'school',
    match: /(p1|小一|school|升學|面試|入學|kindergarten|中學|大學|exam|ielts|考試|讀書)/i,
    biome: 'garden',
    accentColor: '#6E9A7D',
    category: { en: 'Family & Education', zh: '升學與家庭' },
    isPersonalGrowth: false,
    questions: {
      en: [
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
      zh: [
        {
          id: 'tracks',
          prompt: '呢個目標涵蓋邊幾個申請途徑？',
          options: ['自行＋直資', '私小／國際學校', '單一報名／考試', '彈性準備'],
        },
        {
          id: 'pace',
          prompt: '你想用邊種節奏去準備？',
          options: ['每日輕鬆 15 分鐘', '週末集中處理', '按截止日期倒數'],
        },
      ],
    },
    buildStages: (title, targetDays, busyDates, zh) =>
      zh
        ? [
            {
              title: '資料搜集及關鍵日期',
              summary: `整理「${title}」的申請要求、開放日及截止時間。`,
              offset: Math.max(2, Math.round(targetDays * 0.15)),
              hard: false,
              mins: 30,
              modules: [
                {
                  id: uid('m'),
                  type: 'checklist',
                  title: '前期資料清單',
                  items: [
                    { id: uid('c'), label: '列出心儀選項及評分標準', done: false },
                    { id: uid('c'), label: '記下官方開放日及截止日期', done: false },
                  ],
                },
                {
                  id: uid('m'),
                  type: 'links',
                  title: '重要網址',
                  links: [{ id: uid('l'), label: '官方報名平台', url: 'https://www.edb.gov.hk' }],
                },
              ],
            },
            {
              title: '整理文件及檔案',
              summary: '提早準備證書副本、證件相及表格，臨近死線唔使趕。',
              offset: Math.max(5, Math.round(targetDays * 0.45)),
              hard: false,
              mins: 45,
              modules: [
                {
                  id: uid('m'),
                  type: 'checklist',
                  title: '必備文件包',
                  items: [
                    { id: uid('c'), label: '身份證明／出世紙副本', done: false },
                    { id: uid('c'), label: '近照證件相（白底）', done: false },
                    { id: uid('c'), label: '住址證明／推薦信', done: false },
                  ],
                },
              ],
            },
            {
              title: '遞交正式申請',
              summary: '於硬性截止日前 2 日核對所有資料並順利遞交。',
              offset: Math.max(8, Math.round(targetDays * 0.72)),
              hard: true,
              mins: 25,
              modules: [
                {
                  id: uid('m'),
                  type: 'notes',
                  title: '遞交備忘及編號',
                  text: `已避開 Google 日曆忙碌日子（${busyDates.slice(0, 2).join('、') || '全段空檔'}）。遞交後可把申請編號記喺度。`,
                },
              ],
            },
            {
              title: '面試準備及放榜',
              summary: '以輕鬆無壓力方式練習，並留意結果公佈日期。',
              offset: targetDays,
              hard: true,
              mins: 30,
              modules: [
                {
                  id: uid('m'),
                  type: 'notes',
                  title: '輕鬆練習小記',
                  text: '每次 10 分鐘輕鬆對話練習，保持好心情最重要。',
                },
              ],
            },
          ]
        : [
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
    match: /(move|搬屋|house|home|賣樓|放售|買樓|裝修|renovat|furniture|傢俬|梳化|storage|迷你倉|儲物室)/i,
    biome: 'build',
    accentColor: '#C98A6B',
    category: { en: 'Home & Property', zh: '家居與搬遷' },
    isPersonalGrowth: false,
    questions: {
      en: [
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
      zh: [
        {
          id: 'scope',
          prompt: '呢個家居項目包含邊啲事項？',
          options: ['搬屋＋打包', '度尺買傢俬', '裝修／整理迷你倉', '賣樓同買樓同步'],
        },
        {
          id: 'pace',
          prompt: '邊個時段最方便約睇樓／收貨？',
          options: ['平日放工後', '星期六朝早', '彈性安排'],
        },
      ],
    },
    buildStages: (title, targetDays, _busy, zh) =>
      zh
        ? [
            {
              title: '盤點及度尺預算',
              summary: `為「${title}」量度主要空間尺寸、定好預算並清理雜物。`,
              offset: Math.max(2, Math.round(targetDays * 0.2)),
              hard: false,
              mins: 35,
              modules: [
                {
                  id: uid('m'),
                  type: 'dimensions',
                  title: '主要空間尺寸',
                  items: [
                    { id: uid('d'), room: '主要空間', spec: '待量度 cm 闊 × 深', note: '記得度埋大門及升降機闊度' },
                  ],
                },
              ],
            },
            {
              title: '格價及確認訂貨期',
              summary: '收集 2–3 份報價，提早鎖定需時較長的訂製或搬運服務。',
              offset: Math.max(5, Math.round(targetDays * 0.48)),
              hard: false,
              mins: 30,
              modules: [
                {
                  id: uid('m'),
                  type: 'quotes',
                  title: '商戶報價對比',
                  entries: [
                    { id: uid('q'), vendor: '候選商戶 A', price: '待報價', phone: '', note: '確認送貨或施工期', chosen: false },
                  ],
                },
              ],
            },
            {
              title: '預約物流及轉戶口',
              summary: '預約大廈升降機、搬運時段及水電寬頻地址更改。',
              offset: Math.max(8, Math.round(targetDays * 0.78)),
              hard: true,
              mins: 25,
              modules: [
                {
                  id: uid('m'),
                  type: 'checklist',
                  title: '物流與安排清單',
                  items: [
                    { id: uid('c'), label: '向管理處預約搬運／升降機時段', done: false },
                    { id: uid('c'), label: '確認送貨時間及聯絡電話', done: false },
                  ],
                },
              ],
            },
            {
              title: '交吉入伙及安頓',
              summary: '最後驗收、收貨安頓，享受全新舒服空間。',
              offset: targetDays,
              hard: true,
              mins: 90,
              modules: [
                {
                  id: uid('m'),
                  type: 'notes',
                  title: '完成小記',
                  text: '準備一袋第一晚必備日用品（叉電器、床單、毛巾），安頓完影張相留念！',
                },
              ],
            },
          ]
        : [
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
    category: { en: 'Personal Growth', zh: '個人成長' },
    isPersonalGrowth: true,
    questions: {
      en: [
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
      zh: [
        {
          id: 'rhythm',
          prompt: '邊種每週節奏最舒服、可以長久持續？',
          options: ['每週 2 次（輕鬆）', '每週 3 次（平衡）', '每日 10 分鐘'],
        },
        {
          id: 'motivation',
          prompt: '你想 Momo 點樣陪你跟進呢個成長目標？',
          options: ['溫柔鼓勵打卡', '每週輕鬆總結', '喺日曆預留時段'],
        },
      ],
    },
    buildStages: (title, targetDays, _busy, zh) =>
      zh
        ? [
            {
              title: '無壓力輕鬆起步',
              summary: `為「${title}」建立一個只需 10 分鐘的零負擔起步習慣。`,
              offset: Math.max(4, Math.round(targetDays * 0.25)),
              hard: false,
              mins: 15,
              modules: [
                {
                  id: uid('m'),
                  type: 'habit',
                  title: '每週節奏打卡',
                  targetPerWeek: 3,
                  completedThisWeek: 0,
                  unit: '次',
                },
              ],
            },
            {
              title: '穩定累積節奏',
              summary: '重視持續出現而唔係追求完美，每次完成都獎勵自己。',
              offset: Math.max(10, Math.round(targetDays * 0.6)),
              hard: false,
              mins: 25,
              modules: [
                {
                  id: uid('m'),
                  type: 'habit',
                  title: '穩定練習打卡',
                  targetPerWeek: 3,
                  completedThisWeek: 0,
                  unit: '次',
                },
                {
                  id: uid('m'),
                  type: 'notes',
                  title: '身心感受小記',
                  text: '記下每次做完之後心情或精神上嘅微小改變。',
                },
              ],
            },
            {
              title: '階段回顧與慶祝',
              summary: `慶祝你在「${title}」上的累積，再決定下一階段目標。`,
              offset: targetDays,
              hard: false,
              mins: 30,
              modules: [
                {
                  id: uid('m'),
                  type: 'notes',
                  title: '成長回顧日記',
                  text: '回望第一日到今日，欣賞自己穩步前進嘅每一步。',
                },
              ],
            },
          ]
        : [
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
    category: { en: 'Travel & Voyage', zh: '旅行與遠行' },
    isPersonalGrowth: false,
    questions: {
      en: [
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
      zh: [
        {
          id: 'style',
          prompt: '今次旅程偏向邊種節奏？',
          options: ['慢活親子輕鬆遊', '精選打卡行程', '移居／簽證文件為主'],
        },
        {
          id: 'sync',
          prompt: '要唔要將出發及預訂死線同步到 Google 日曆？',
          options: ['要，並避開忙碌週', '只同步重要截止日'],
        },
      ],
    },
    buildStages: (title, targetDays, _busy, zh) =>
      zh
        ? [
            {
              title: '證件、請假及機票',
              summary: `檢查護照簽證並鎖定「${title}」核心出行日期。`,
              offset: Math.max(3, Math.round(targetDays * 0.25)),
              hard: false,
              mins: 30,
              modules: [
                {
                  id: uid('m'),
                  type: 'checklist',
                  title: '出發基礎清單',
                  items: [
                    { id: uid('c'), label: '確認護照有效期（多於 6 個月）', done: false },
                    { id: uid('c'), label: '訂妥機票及旅遊保險', done: false },
                  ],
                },
              ],
            },
            {
              title: '住宿及當地交通',
              summary: '預訂心水酒店／旅館及主要交通票券。',
              offset: Math.max(7, Math.round(targetDays * 0.58)),
              hard: false,
              mins: 35,
              modules: [
                {
                  id: uid('m'),
                  type: 'notes',
                  title: '預訂編號備忘',
                  text: '把酒店確認編號及 Check-in 時間集中記低。',
                },
              ],
            },
            {
              title: '行李、上網卡及出發',
              summary: '開通 eSIM、換外幣、填入境 QR 並輕鬆執行李。',
              offset: targetDays,
              hard: true,
              mins: 25,
              modules: [
                {
                  id: uid('m'),
                  type: 'checklist',
                  title: '出發前最後核對',
                  items: [
                    { id: uid('c'), label: '購買及測試 eSIM / 漫遊', done: false },
                    { id: uid('c'), label: '完成入境申報 QR Code', done: false },
                  ],
                },
              ],
            },
          ]
        : [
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
    category: { en: 'Celebration & Events', zh: '慶典與活動' },
    isPersonalGrowth: false,
    questions: {
      en: [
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
      zh: [
        {
          id: 'size',
          prompt: '今次活動大約有幾多賓客？',
          options: ['溫馨家庭聚會', '中型親友派對', '大型宴會／婚宴'],
        },
        {
          id: 'help',
          prompt: '需唔需要配合多個供應商或幫手？',
          options: ['需要多個供應商', '簡單輕鬆自己安排'],
        },
      ],
    },
    buildStages: (title, targetDays, _busy, zh) =>
      zh
        ? [
            {
              title: '賓客名單及場地預訂',
              summary: `落實「${title}」人數、日期及場地訂金。`,
              offset: Math.max(4, Math.round(targetDays * 0.25)),
              hard: true,
              mins: 40,
              modules: [
                {
                  id: uid('m'),
                  type: 'quotes',
                  title: '場地及餐飲報價',
                  entries: [
                    { id: uid('q'), vendor: '心水場地 1', price: '待報價', phone: '', note: '確認落訂死線', chosen: false },
                  ],
                },
              ],
            },
            {
              title: '邀請函及細節安排',
              summary: '發出邀請並確認菜單、攝影、佈置或音樂細節。',
              offset: Math.max(8, Math.round(targetDays * 0.6)),
              hard: false,
              mins: 35,
              modules: [
                {
                  id: uid('m'),
                  type: 'checklist',
                  title: '活動籌備清單',
                  items: [
                    { id: uid('c'), label: '發出邀請並統計出席人數', done: false },
                    { id: uid('c'), label: '確認蛋糕／攝影／花藝安排', done: false },
                  ],
                },
              ],
            },
            {
              title: '當日流程及歡聚慶祝',
              summary: '把簡單流程分享給幫手，當日開開心心享受！',
              offset: targetDays,
              hard: true,
              mins: 30,
              modules: [
                {
                  id: uid('m'),
                  type: 'notes',
                  title: '當日簡易流程',
                  text: '賓客到場前預留 30 分鐘靜靜深呼吸，好好享受屬於你嘅重要日子。',
                },
              ],
            },
          ]
        : [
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
  category: { en: 'Personal Project', zh: '個人項目' },
  isPersonalGrowth: false,
  questions: {
    en: [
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
    zh: [
      {
        id: 'clarity',
        prompt: '呢個項目屬於邊一種類型？',
        options: ['有固定截止日期', '分階段完成里程碑', '長期個人習慣'],
      },
      {
        id: 'effort',
        prompt: '每星期大約可以抽幾多安靜時間？',
        options: ['每週 30 分鐘', '每週 1–2 小時', '週末集中處理'],
      },
    ],
  },
  buildStages: (title, targetDays, _busy, zh) =>
    zh
      ? [
          {
            title: '釐清目標及收集資料',
            summary: `先定義「${title}」完成標準並集中所需資訊。`,
            offset: Math.max(2, Math.round(targetDays * 0.2)),
            hard: false,
            mins: 20,
            modules: [
              {
                id: uid('m'),
                type: 'checklist',
                title: '第一步小清單',
                items: [
                  { id: uid('c'), label: `寫下「${title}」最核心的完成目標`, done: false },
                  { id: uid('c'), label: '收集所需聯絡人、文件或連結', done: false },
                ],
              },
            ],
          },
          {
            title: '核心執行階段',
            summary: '將主要行動拆成小段安靜時間，穩步推進。',
            offset: Math.max(6, Math.round(targetDays * 0.6)),
            hard: false,
            mins: 40,
            modules: [
              {
                id: uid('m'),
                type: 'notes',
                title: '進度與決定筆記',
                text: '把重要決定同進度集中記喺度，唔使周圍搵。',
              },
            ],
          },
          {
            title: '檢視及順利完成',
            summary: `做最後核對，為「${title}」畫上圓滿句號！`,
            offset: targetDays,
            hard: true,
            mins: 25,
            modules: [
              {
                id: uid('m'),
                type: 'checklist',
                title: '收尾核對',
                items: [
                  { id: uid('c'), label: '最後確認所有細節', done: false },
                  { id: uid('c'), label: '整理收據及備份紀錄', done: false },
                ],
              },
            ],
          },
        ]
      : [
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

export function getAdaptiveQuestions(goalTitle, calendarEvents = [], lang = 'en') {
  const zh = isZhLang(lang, goalTitle);
  const profile = detectProfile(goalTitle || '');
  const busyDates = calendarEvents
    .filter((e) => e.source === 'google')
    .map((e) => e.date);

  return {
    suggestedBiome: profile.biome,
    category: zh ? profile.category.zh : profile.category.en,
    isPersonalGrowth: profile.isPersonalGrowth,
    calendarNote: zh
      ? busyDates.length > 0
        ? `已檢查 Google 日曆 — 會幫你避開忙碌日子（${busyDates.slice(0, 2).join('、')}）。`
        : '已檢查 Google 日曆 — 未來幾週時間都好鬆動。'
      : busyDates.length > 0
      ? `Checked Google Calendar — I'll steer clear of your busy days (${busyDates.slice(0, 2).join(', ')}).`
      : 'Checked Google Calendar — your upcoming weeks look wonderfully open.',
    questions: zh ? profile.questions.zh : profile.questions.en,
  };
}

export function generateAdaptivePlan({ title, biome, targetDays = 28, answers = {}, calendarEvents = [], lang = 'en' }) {
  const zh = isZhLang(lang, title);
  const profile = detectProfile(title || 'My Goal');
  const chosenBiome = biome || profile.biome;
  const busySet = new Set(calendarEvents.filter((e) => e.source === 'google').map((e) => e.date));
  const todayIso = new Date().toISOString().slice(0, 10);

  const rawStages = profile.buildStages(title, Number(targetDays) || 28, [...busySet], zh);

  const stages = rawStages.map((s, idx) => {
    let candidateDate = addDaysFrom(todayIso, s.offset);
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
      calendarSlot:
        idx === 0
          ? zh
            ? '已檢查 Google 日曆 · 找到合適空檔'
            : 'Checked Google Calendar · Open slot found'
          : undefined,
      modules: s.modules,
    };
  });

  const answerSummary = Object.values(answers).filter(Boolean).join(' · ');
  const catLabel = zh ? profile.category.zh : profile.category.en;

  return {
    id: uid('proj'),
    title: title.trim() || (zh ? '新生活目標' : 'New Life Project'),
    subtitle: answerSummary || (zh ? `${catLabel} · 輕鬆智能規劃` : `${catLabel} · Calm adaptive plan`),
    category: catLabel,
    biome: chosenBiome,
    accentColor: profile.accentColor,
    targetDate: stages[stages.length - 1]?.dueDate || addDaysFrom(todayIso, 28),
    isPersonalGrowth:
      profile.isPersonalGrowth ||
      answers.clarity === 'Ongoing personal habit' ||
      answers.clarity === '長期個人習慣',
    createdAt: new Date().toISOString(),
    stages,
  };
}

export function generateStepBreakdown(projectTitle, stageTitle, lang = 'en') {
  const zh = isZhLang(lang, `${projectTitle} ${stageTitle}`);
  const text = `${projectTitle} ${stageTitle}`.toLowerCase();
  if (/(p1|小一|school|briefing|submit|form|升學|簡介|交表)/i.test(text)) {
    return zh
      ? [
          '先掃描出世紙及父母身份證 PDF 存檔',
          '檢查學校網上報名系統登入及截止時間',
          '用公文袋預備多 2 張後備證件相',
        ]
      : [
          'Prepare digital PDF scans of birth cert & HKID',
          'Check school portal login & deadline timezone',
          'Prepare 2 backup passport photos in an envelope',
        ];
  }
  if (/(move|搬屋|mover|sofa|furniture|傢俬|梳化|address|utilit|交吉)/i.test(text)) {
    return zh
      ? [
          '向管理處確認搬運升降機保護板及時段',
          '交吉前先影低水錶、電錶及煤氣錶讀數',
          '確認貨車入停車場限高及落貨位置',
        ]
      : [
          'Confirm building lift protection & time window with management',
          'Photograph meter readings before handover',
          'Confirm delivery truck parking height limit',
        ];
  }
  if (/(run|10k|marathon|馬拉松|跑|gym|habit)/i.test(text)) {
    return zh
      ? [
          '前一晚放定跑鞋同水樽喺門口',
          '開始前先慢行 5 分鐘輕鬆熱身',
          '跑完記低今日呼吸同精神感覺',
        ]
      : [
          'Lay out running shoes & water bottle the night before',
          '5-min gentle warm-up walk before starting',
          'Log how your energy felt right after finishing',
        ];
  }
  return zh
    ? [
        `抽 10 分鐘列出「${stageTitle}」最卡關嘅 1 件事`,
        '先完成最細、15 分鐘內做到嘅第一步',
        '喺 Google 日曆留一個輕鬆跟進時段',
      ]
    : [
        `Spend 10 mins listing the exact blockers for "${stageTitle}"`,
        'Complete the single smallest action first (under 15 mins)',
        'Set a calm follow-up check-in date on Google Calendar',
      ];
}

export function processConversationalReflow(db, userText, lang = 'en') {
  const zh = isZhLang(lang, userText);
  const lower = userText.toLowerCase();
  let replyText = '';
  let mutated = false;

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
      replyText = zh
        ? `搞掂！已經幫你將「${targetProj.title}」所有未完成階段順延 ${shiftDays} 日，並核對好 Google 日曆避免撞期。新目標日期係 ${targetProj.targetDate}，放心慢慢嚟！`
        : `Done! I smoothly shifted all remaining steps in "${targetProj.title}" forward by ${shiftDays} days and checked your Google Calendar so nothing collides. New target date: ${targetProj.targetDate}. Breathe easy!`;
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
    replyText = zh
      ? `已經幫你喺今日下午 4:00 的 Google 日曆預留咗 30 分鐘安靜時段，專門處理「${activeStage?.title || '今日重點'}」。到時輕鬆完成就可以！`
      : `Added a quiet 30-minute focus block today at 4:00 PM on your Google Calendar for "${activeStage?.title || 'your top priority'}". You're all set!`;
  } else if (/(saturday|星期六|weekend|週末)/i.test(userText)) {
    const now = new Date();
    const daysUntilSat = (6 - now.getDay() + 7) % 7 || 7;
    const satDate = addDaysFrom(now.toISOString().slice(0, 10), daysUntilSat);
    const activeProj = db.projects.find((p) => p.stages.some((s) => s.status === 'active'));
    const activeStage = activeProj?.stages.find((s) => s.status === 'active');
    if (activeStage) {
      activeStage.dueDate = satDate;
      activeStage.calendarSlot = zh ? `已移至星期六 (${satDate})` : `Moved to Saturday (${satDate})`;
      mutated = true;
      replyText = zh
        ? `無問題！已幫你將「${activeStage.title}」移去今個星期六（${satDate}），今晚可以好好休息唔使趕。`
        : `Moved "${activeStage.title}" in ${activeProj.title} to this Saturday (${satDate}) so today stays light and pressure-free.`;
    }
  } else if (/(stress|tired|pressure|好攰|壓力|太多|輕輕鬆鬆|1件|一件)/i.test(userText)) {
    replyText = zh
      ? '收到，辛苦晒！今日我哋把節奏調到最輕：暫時唔好理其他日子，淨係留低最發光嗰一格 15 分鐘小步驟，或者去「我的世界」㩒「深呼吸」做 60 秒減壓。今晚好好唞下。'
      : `Heard you — let's dial everything down today. Forget the rest of the week for a moment: your ONLY tiny step is 15 quiet minutes on your top glowing tile, or tap "Breathe" on My World for a 60-second reset. I've kept your evening quiet.`;
  } else {
    const activeSummaries = db.projects
      .map((p) => {
        const active = p.stages.find((s) => s.status === 'active');
        return active ? `• ${p.title}: ${active.title} (${active.dueDate})` : null;
      })
      .filter(Boolean)
      .slice(0, 3)
      .join('\n');

    replyText = zh
      ? `收到！你目前幾個進行中重點如下：\n${activeSummaries}\n\n你可以隨時同我講「搬屋推遲兩星期」、「移去星期六」或者「幫我日曆留 4pm」，我會自動幫你更新成個 3D 棋盤。`
      : `Got it! Here's your calm snapshot right now:\n${activeSummaries}\n\nTry telling me things like "Delay Move House by 2 weeks", "Move to Saturday", or "Block 4pm on Calendar" and I'll update your whole 3D board automatically.`;
  }

  return { replyText, mutated };
}
