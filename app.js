(() => {
  'use strict';

  // ================================================================
  // 1. Constants & Categories
  // ================================================================
  const STORAGE_KEY = 'kakeibo_pwa_v1';
  const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

  const EXPENSE_CATEGORIES = [
    { id: 'food', name: '食費', colorVar: '--chart-1', defaultBudget: 45000, icon: '🛒' },
    { id: 'dining', name: '外食・カフェ', colorVar: '--chart-2', defaultBudget: 18000, icon: '☕' },
    { id: 'daily', name: '日用品', colorVar: '--chart-3', defaultBudget: 12000, icon: '🧴' },
    { id: 'transport', name: '交通費', colorVar: '--chart-4', defaultBudget: 10000, icon: '🚃' },
    { id: 'medical', name: '医療・健康', colorVar: '--chart-5', defaultBudget: 8000, icon: '💊' },
    { id: 'hobby', name: '娯楽・趣味', colorVar: '--chart-6', defaultBudget: 15000, icon: '🎬' },
    { id: 'clothes', name: '衣服・美容', colorVar: '--primary', defaultBudget: 15000, icon: '👕' },
    { id: 'utility', name: '光熱・通信', colorVar: '--warning', defaultBudget: 22000, icon: '💡' },
    { id: 'other', name: 'その他', colorVar: '--text-muted', defaultBudget: 10000, icon: '📦' }
  ];

  const INCOME_CATEGORIES = [
    { id: 'salary', name: '給与', colorVar: '--success', icon: '💴' },
    { id: 'bonus', name: '賞与・臨時', colorVar: '--chart-1', icon: '✨' },
    { id: 'other_in', name: 'その他収入', colorVar: '--text-muted', icon: '📥' }
  ];

  const PAYMENT_METHODS = [
    'クレジットカード', 'PayPay', '現金', 'Suica / 交通系IC', '楽天ペイ', 'd払い', 'iD / QUICPay', '銀行振込'
  ];

  const STORE_CATEGORY_HINT = [
    { pattern: /セブン|ファミマ|ファミリーマート|ローソン|ミニストップ|イオン|ライフ|西友|マルエツ|イトーヨーカドー|業務スーパー|オーケー|成城石井|まいばすけっと|スーパー/, cat: 'food' },
    { pattern: /スターバックス|スタバ|ドトール|タリーズ|コメダ|マクドナルド|モスバーガー|サイゼリヤ|吉野家|すき家|松屋|ガスト|スシロー|くら寿司|大戸屋|カフェ|喫茶|食堂|レストラン|ラーメン|焼肉|居酒屋/, cat: 'dining' },
    { pattern: /マツモトキヨシ|マツキヨ|ウエルシア|スギ薬局|ツルハ|サンドラッグ|ココカラ|ダイソー|セリア|キャンドゥ|無印良品|ニトリ|ホームセンター|カインズ/, cat: 'daily' },
    { pattern: /薬局|調剤|クリニック|病院|医院|歯科|眼科|内科/, cat: 'medical' },
    { pattern: /JR|メトロ|東急|小田急|京王|阪急|新幹線|タクシー|ENEOS|出光|パーキング|駐車場/, cat: 'transport' },
    { pattern: /ユニクロ|GU|ジーユー|ZARA|H&M|ABCマート|美容院|美容室|ヘアサロン/, cat: 'clothes' },
    { pattern: /TOHO|映画|書店|紀伊國屋|TSUTAYA|ブックオフ|ヨドバシ|ビックカメラ|ゲーム|任天堂|カラオケ/, cat: 'hobby' },
    { pattern: /東京電力|関西電力|東京ガス|水道|NTT|ドコモ|au|ソフトバンク|楽天モバイル/, cat: 'utility' }
  ];

  const ITEM_KEYWORDS = [
    { cat: 'dining', pattern: /ラテ|フラペチーノ|アメリカーノ|ドリップ|エスプレッソ|ブレンドコーヒー|カプチーノ|ランチ|定食|セット|丼|ラーメン|うどん|そば|パスタ|カレー|モーニング|カフェ|テイクアウト/ },
    { cat: 'medical', pattern: /風邪薬|胃腸薬|頭痛薬|目薬|絆創膏|バンドエイド|マスク|うがい|消毒|湿布|ビタミン|サプリ|体温計|ロキソニン|バファリン|パブロン|処方/ },
    { cat: 'daily', pattern: /ティッシュ|トイレットペーパー|洗剤|シャンプー|コンディショナー|リンス|ボディソープ|石鹸|歯ブラシ|歯磨き|ハミガキ|ラップ|アルミホイル|ゴミ袋|スポンジ|消臭|芳香|電池|文具|ノート|レジ袋|袋代|柔軟剤|キッチンペーパー|除菌|ウェットティッシュ/ },
    { cat: 'transport', pattern: /切符|運賃|定期|乗車券|特急|タクシー|ガソリン|駐車|チャージ/ },
    { cat: 'clothes', pattern: /シャツ|パンツ|靴下|ソックス|ジャケット|コート|スニーカー|タオルハンカチ|化粧水|乳液|リップ|コスメ|ヒートテック/ },
    { cat: 'hobby', pattern: /書籍|雑誌|コミック|単行本|映画|ゲーム|CD|DVD|チケット|フラワー|花束/ },
    { cat: 'food', pattern: /おにぎり|おむすび|弁当|サンドイッチ|パン|食パン|クロワッサン|牛乳|ミルク|卵|たまご|玉子|ヨーグルト|チーズ|バター|豆腐|納豆|もやし|キャベツ|レタス|トマト|玉ねぎ|たまねぎ|人参|にんじん|じゃがいも|白菜|ほうれん草|ねぎ|りんご|バナナ|みかん|いちご|ぶどう|鶏肉|豚肉|牛肉|ひき肉|ささみ|ハム|ソーセージ|ウインナー|ベーコン|鮭|サケ|マグロ|刺身|魚|米|うどん|パスタ|カップ麺|味噌|醤油|砂糖|塩|油|マヨネーズ|ケチャップ|ソース|お茶|緑茶|麦茶|水|ミネラルウォーター|炭酸|ジュース|コーラ|チョコ|クッキー|ポテトチップス|アイス|スイーツ|プリン|ケーキ|ドーナツ|シュークリーム|スコーン|マフィン|ビール|缶チューハイ|野菜|果物|冷凍/ }
  ];

  const SAMPLE_RECEIPTS = {
    seven: {
      label: 'セブン-イレブン',
      rawText: `セブン-イレブン 渋谷道玄坂店
TEL 03-5555-0192
2026年12月22日(火) 12:38  レジ 002
責No. 0148

領 収 書

おにぎり 紀州南高梅      ※¥168
おにぎり 紅しゃけ        ※¥189
炭火焼チキン弁当         ※¥626
緑茶 600ml              ※¥118
セブンカフェ ラテL       ※¥240
ティッシュ 5箱           ¥382
レジ袋 大                 ¥5

小計                     ¥1,728
（8%対象額               ¥1,341）
（10%対象額                ¥387）
合計                     ¥1,728
（内消費税8%               ¥99）
（内消費税10%              ¥35）
PayPay支払               ¥1,728
お釣り                       ¥0
※は軽減税率対象商品です`
    },
    life: {
      label: 'ライフスーパー',
      rawText: `ライフ 中目黒店
2026/12/20 18:15
レジ#04 担当:佐藤

特選牛乳 1000ml          ¥238 軽
国産若鶏もも肉 450g      ¥598 軽
たまご 10個入            ¥278 軽
ほうれん草 1袋           ¥158 軽
食パン 6枚切             ¥198 軽
トマト 1パック           ¥398 軽
食器用洗剤 詰替          ¥328 外
キッチンペーパー 4ロール  ¥298 外

小計                     ¥2,494
外税8%                     ¥149
外税10%                     ¥62
合計                     ¥2,705
クレジット決済(VISA)     ¥2,705`
    },
    matsukiyo: {
      label: 'マツモトキヨシ',
      rawText: `マツモトキヨシ 新宿三丁目店
2026年12月18日(金) 19:22

立体マスク 30枚入        ¥548
パブロンゴールドA微粒    ¥1,408
目薬 クールタイプ        ¥498
トイレットペーパー 12R   ¥658
シャンプー 詰替用        ¥768
クーポン値引             -¥200

小計                     ¥3,680
（内消費税10%             ¥334）
合計                     ¥3,680
Suica支払                ¥3,680`
    },
    starbucks: {
      label: 'スターバックス',
      rawText: `スターバックス コーヒー
表参道ヒルズ店
2026/12/21(月) 09:12

ドリップコーヒー T       ¥420
カフェ ラテ T            ¥495
シュガードーナツ         ¥280
ハム＆マリボーチーズ     ¥480

小計                     ¥1,675
外税10%                    ¥167
合計                     ¥1,842
楽天ペイ支払             ¥1,842`
    }
  };

  // ================================================================
  // 2. Initial Data & State
  // ================================================================
  function createInitialState() {
    return {
      totalBudget: 150000,
      categoryBudgets: EXPENSE_CATEGORIES.reduce((a, c) => {
        a[c.id] = c.defaultBudget;
        return a;
      }, {}),
      transactions: [
        { id: 'tx-inc-1', type: 'income', date: '2026-12-20', category: 'salary', store: '株式会社サンプル 給与', amount: 315000, payment: '銀行振込', memo: '12月分給与振込', source: 'manual' },
        { id: 'tx-dec-1', type: 'expense', date: '2026-12-01', category: 'utility', store: '東京電力 電気代', amount: 7420, payment: 'クレジットカード', memo: '11月使用分', source: 'manual' },
        { id: 'tx-dec-2', type: 'expense', date: '2026-12-02', category: 'food', store: 'オーケー 銀座店', amount: 4280, payment: 'PayPay', memo: '鶏むね肉、野菜、牛乳、米2kg', source: 'receipt' },
        { id: 'tx-dec-3', type: 'expense', date: '2026-12-03', category: 'transport', store: 'モバイルSuica チャージ', amount: 5000, payment: 'クレジットカード', memo: '通勤・移動用', source: 'manual' },
        { id: 'tx-dec-4', type: 'expense', date: '2026-12-04', category: 'dining', store: '大戸屋 ごはん処', amount: 1280, payment: 'PayPay', memo: 'チキンかあさん煮定食', source: 'receipt' },
        { id: 'tx-dec-5', type: 'expense', date: '2026-12-05', category: 'utility', store: 'NTTドコモ スマホ代', amount: 4980, payment: 'クレジットカード', memo: '月額通信費', source: 'manual' },
        { id: 'tx-dec-6', type: 'expense', date: '2026-12-06', category: 'hobby', store: 'TOHOシネマズ', amount: 2000, payment: 'クレジットカード', memo: '映画鑑賞', source: 'manual' },
        { id: 'tx-dec-7', type: 'expense', date: '2026-12-07', category: 'food', store: 'ライフ 中目黒店', amount: 3640, payment: 'クレジットカード', memo: '豚バラ、豆腐、たまご、バナナほか', source: 'receipt' },
        { id: 'tx-dec-8', type: 'expense', date: '2026-12-08', category: 'daily', store: '無印良品 渋谷西武', amount: 2890, payment: '楽天ペイ', memo: '収納ボックス、スポンジ、ハンドソープ', source: 'receipt' },
        { id: 'tx-dec-9', type: 'expense', date: '2026-12-09', category: 'dining', store: 'ドトールコーヒー', amount: 680, payment: 'Suica / 交通系IC', memo: 'ブレンドS、ミラノサンド', source: 'receipt' },
        { id: 'tx-dec-10', type: 'expense', date: '2026-12-10', category: 'utility', store: '東京ガス', amount: 5210, payment: 'クレジットカード', memo: '11月使用分', source: 'manual' },
        { id: 'tx-dec-11', type: 'expense', date: '2026-12-11', category: 'clothes', store: 'ユニクロ 原宿店', amount: 5980, payment: 'クレジットカード', memo: 'ヒートテック×2、セーター', source: 'receipt' },
        { id: 'tx-dec-12', type: 'expense', date: '2026-12-12', category: 'food', store: 'セブン-イレブン', amount: 890, payment: 'PayPay', memo: 'おにぎり、サラダチキン、緑茶', source: 'receipt' },
        { id: 'tx-dec-14', type: 'expense', date: '2026-12-14', category: 'medical', store: 'ウエルシア薬局', amount: 1980, payment: 'PayPay', memo: 'ビタミン剤、マスク30枚', source: 'receipt' },
        { id: 'tx-dec-15', type: 'expense', date: '2026-12-15', category: 'food', store: 'ライフ 中目黒店', amount: 5120, payment: 'クレジットカード', memo: '週末まとめ買い', source: 'receipt' },
        { id: 'tx-dec-17', type: 'expense', date: '2026-12-17', category: 'daily', store: 'ダイソー', amount: 770, payment: 'PayPay', memo: '電池、キッチン袋', source: 'receipt' },
        { id: 'tx-dec-20', type: 'expense', date: '2026-12-20', category: 'food', store: '成城石井', amount: 2340, payment: 'クレジットカード', memo: 'チーズ、パン、コーヒー豆', source: 'receipt' },
        { id: 'tx-dec-21', type: 'expense', date: '2026-12-21', category: 'transport', store: 'JR東日本', amount: 1460, payment: 'Suica / 交通系IC', memo: '往復移動', source: 'manual' },
        // Nov 2026
        { id: 'tx-nov-inc', type: 'income', date: '2026-11-20', category: 'salary', store: '株式会社サンプル 給与', amount: 315000, payment: '銀行振込', memo: '11月分給与', source: 'manual' },
        { id: 'tx-nov-1', type: 'expense', date: '2026-11-05', category: 'food', store: 'ライフ 中目黒店', amount: 29400, payment: 'クレジットカード', memo: '11月 食費', source: 'manual' },
        { id: 'tx-nov-2', type: 'expense', date: '2026-11-12', category: 'dining', store: '外食・カフェ', amount: 14200, payment: 'PayPay', memo: '11月 外食', source: 'manual' },
        { id: 'tx-nov-3', type: 'expense', date: '2026-11-15', category: 'daily', store: 'ドラッグストア', amount: 6800, payment: 'PayPay', memo: '11月 日用品', source: 'manual' },
        { id: 'tx-nov-4', type: 'expense', date: '2026-11-20', category: 'utility', store: '光熱・通信費', amount: 16900, payment: 'クレジットカード', memo: '電気・ガス・スマホ', source: 'manual' }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions)) return createInitialState();
      return {
        totalBudget: Number(parsed.totalBudget) || 150000,
        categoryBudgets: Object.assign(
          EXPENSE_CATEGORIES.reduce((a, c) => { a[c.id] = c.defaultBudget; return a; }, {}),
          parsed.categoryBudgets || {}
        ),
        transactions: parsed.transactions
      };
    } catch {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('保存容量の上限に近づきました。画像添付を減らしてください。');
    }
  }

  const todayNow = new Date();
  let state = loadState();
  let currentTab = 'overview';
  let currentYear = todayNow.getFullYear();
  let currentMonth = todayNow.getMonth() + 1;
  let historyFilterCategory = 'all';
  let historyFilterPayment = 'all';
  let historyFilterType = 'all';
  let historySearchQuery = '';
  let activeDonutCategory = null;
  let lastDeletedTx = null;
  let pendingResetAction = null;

  let scanItems = [];
  let scanSourceImage = null;
  let scanEnhanced = true;
  let scanRotation = 0;
  let scanCompressedDataUrl = null;
  let chartBarRects = [];
  let ocrWorker = null;
  let ocrBusy = false;
  let deferredInstallPrompt = null;

  // ================================================================
  // 3. Utilities
  // ================================================================
  const pad2 = n => String(n).padStart(2, '0');
  const todayStr = () => `${todayNow.getFullYear()}-${pad2(todayNow.getMonth() + 1)}-${pad2(todayNow.getDate())}`;
  const currentMonthKey = () => `${currentYear}-${pad2(currentMonth)}`;
  const prevMonthKey = () => {
    const y = currentMonth === 1 ? currentYear - 1 : currentYear;
    const m = currentMonth === 1 ? 12 : currentMonth - 1;
    return `${y}-${pad2(m)}`;
  };
  const getDaysInMonth = (y, m) => new Date(y, m, 0).getDate();
  const formatYen = n => {
    const v = Math.round(Number(n) || 0);
    return (v < 0 ? '-¥' : '¥') + Math.abs(v).toLocaleString('ja-JP');
  };
  const escapeHtml = s => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#0f766e';
  const uid = (p = 'tx') => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  function getCategoryMeta(id, type = 'expense') {
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    return list.find(c => c.id === id) || list[list.length - 1];
  }

  function formatDateJp(dateStr) {
    const parts = (dateStr || '').split('-').map(Number);
    if (parts.length !== 3) return dateStr;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const wd = ['日', '月', '火', '水', '木', '金', '土'];
    return `${parts[1]}月${parts[2]}日（${wd[d.getDay()]}）`;
  }

  let toastTimer = null;
  function showToast(msg, actionLabel = null, onAction = null) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    const actEl = document.getElementById('toast-action');
    msgEl.textContent = msg;
    if (actionLabel && onAction) {
      actEl.textContent = actionLabel;
      actEl.classList.remove('hidden');
      actEl.onclick = () => { onAction(); toast.classList.add('hidden'); };
    } else {
      actEl.classList.add('hidden');
      actEl.onclick = null;
    }
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), actionLabel ? 5000 : 3200);
  }

  // ================================================================
  // 4. Japanese Receipt Parser (tuned for noisy Tesseract OCR too)
  // ================================================================
  function normalizeText(str) {
    return String(str || '')
      .replace(/[！-～]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
      .replace(/　/g, ' ')
      .replace(/￥/g, '¥')
      .replace(/[−―‐]/g, '-')
      .replace(/[＊]/g, '*')
      // Fix common Tesseract OCR mistakes before yen digits: \123 or Y123 at end of line
      .replace(/(^|\s)[\\¥Y](\d{1,3}(?:,\d{3})*(?:\s*$|\s+[※*軽外内]))/gm, '$1¥$2')
      .replace(/[|｜\]｝}]+$/gm, '')
      .trim();
  }

  function detectCategory(itemName, storeName = '') {
    const storeHint = STORE_CATEGORY_HINT.find(h => h.pattern.test(storeName))?.cat || null;
    if (storeHint === 'dining') return 'dining';
    for (const rule of ITEM_KEYWORDS) {
      if (rule.pattern.test(itemName || '')) return rule.cat;
    }
    return storeHint || 'other';
  }

  function parseJapaneseReceipt(rawText) {
    const lines = normalizeText(rawText)
      .split(/\r?\n/)
      .map(l => l.replace(/\s{2,}/g, '  ').trim())
      .filter(Boolean);

    let store = '';
    let date = todayStr();
    let payment = 'クレジットカード';
    let printedTotal = 0;
    let tax8Base = 0;
    let tax10Base = 0;
    const items = [];

    // Store detection
    for (let i = 0; i < Math.min(lines.length, 6); i++) {
      const l = lines[i].replace(/\s+/g, ' ');
      if (/^(TEL|FAX|〒|20\d{2}|令和|R\d|領\s*収|レジ(?:\s|#|\d|No|担当|:|$)|責No|担当|\d{2}:\d{2})/i.test(l)) continue;
      if (/¥|\d{3,}\s*円/.test(l)) continue;
      if (!store) {
        store = l;
        if (/店$/.test(l)) break;
      } else if (/店$/.test(l) && store.length < 22) {
        store = `${store} ${l}`;
        break;
      } else {
        break;
      }
    }
    store = store.trim();

    // Date detection
    for (const rawL of lines) {
      const l = rawL.replace(/\s+/g, '');
      let m;
      if ((m = l.match(/(20\d{2})[\/\-年\.](\d{1,2})[\/\-月\.](\d{1,2})/))) {
        date = `${m[1]}-${pad2(Number(m[2]))}-${pad2(Number(m[3]))}`;
        break;
      }
      if ((m = l.match(/(?:令和|R)(\d{1,2})[\/\-年\.](\d{1,2})[\/\-月\.](\d{1,2})/i))) {
        date = `${2018 + Number(m[1])}-${pad2(Number(m[2]))}-${pad2(Number(m[3]))}`;
        break;
      }
      if ((m = l.match(/(\d{1,2})\/(\d{1,2})\([日月火水木金土]\)/))) {
        date = `${currentYear}-${pad2(Number(m[1]))}-${pad2(Number(m[2]))}`;
        break;
      }
    }

    // Payment method detection
    const joined = lines.join(' ').replace(/\s+/g, '');
    if (/PayPay/i.test(joined)) payment = 'PayPay';
    else if (/楽天ペイ|RakutenPay/i.test(joined)) payment = '楽天ペイ';
    else if (/d払い/i.test(joined)) payment = 'd払い';
    else if (/Suica|PASMO|ICOCA|交通系/i.test(joined)) payment = 'Suica / 交通系IC';
    else if (/QUICPay|iD支払/i.test(joined)) payment = 'iD / QUICPay';
    else if (/クレジット|VISA|Master|JCB|AMEX|カード/i.test(joined)) payment = 'クレジットカード';
    else if (/現金|お預り|お預かり/.test(joined)) payment = '現金';

    const skipSummaryRegex = /^(小\s*計|外\s*税|内\s*税|消\s*費\s*税|お\s*預\s*り|お預かり|お\s*釣\s*り|おつり|釣銭|現計|クレジット|PayPay|Suica|PASMO|楽天ペイ|d払い|iD|QUICPay|ポイント|残高|累計|対象額|合計点数|お買上点数|※は|＊は|軽減税率|登録番号|T\d{13}|領\s*収|TEL|〒|レジ(?:\s|#|\d|No|担当|:|$)|責No|担当)/i;

    for (const line of lines) {
      const compact = line.replace(/\s+/g, '');
      let tm;
      if ((tm = compact.match(/8%(?:対象額?)?[:：]?¥?([\d,]+)/))) {
        tax8Base = Number(tm[1].replace(/,/g, ''));
        continue;
      }
      if ((tm = compact.match(/10%(?:対象額?)?[:：]?¥?([\d,]+)/))) {
        tax10Base = Number(tm[1].replace(/,/g, ''));
        continue;
      }
      if (/^合\s*計(?!\s*点数)/.test(line) || /^お買上金額/.test(compact) || /^請求金額/.test(compact)) {
        const m = line.match(/[¥]?\s*([\d,]+)\s*円?\s*$/);
        if (m) printedTotal = Number(m[1].replace(/,/g, ''));
        continue;
      }

      if (skipSummaryRegex.test(line)) continue;
      if (/^20\d{2}[\/\-年]/.test(compact)) continue;
      if ((line.startsWith('（') && line.endsWith('）')) || (line.startsWith('(') && line.endsWith(')'))) continue;

      // Support both "品目 ¥168" and no-space OCR output "品目¥168" or "品目 168 軽"
      let itemMatch = line.match(/^(.+?)\s+([※*])?\s*(-|▲)?\s*(?:¥\s*)?([\d,]+)\s*(?:円)?\s*([※*軽外内])?\s*$/);
      if (!itemMatch) {
        itemMatch = line.match(/^(.+?)([※*])?(-|▲)?¥\s*([\d,]+)\s*(?:円)?\s*([※*軽外内])?\s*$/);
      }
      if (!itemMatch) continue;

      let name = itemMatch[1].replace(/\s{2,}/g, ' ').trim();
      const markBefore = itemMatch[2] || '';
      const negSign = itemMatch[3] || '';
      const rawAmount = Number(itemMatch[4].replace(/,/g, ''));
      const markAfter = itemMatch[5] || '';

      if (!name || name === store || rawAmount === 0 || rawAmount > 999999) continue;
      if (/^(No\.|TEL|\d{2}:\d{2}|20\d{2})/i.test(name)) continue;

      const amount = negSign ? -rawAmount : rawAmount;
      const isReduced = /[※*軽]/.test(markBefore + markAfter);
      const isOuterTax = /外/.test(markAfter);
      name = name.replace(/[※*軽外内]\s*$/, '').trim();

      const isDiscount = Boolean(negSign);
      const category = isDiscount
        ? (items.length ? items[items.length - 1].category : 'other')
        : detectCategory(name, store);

      items.push({
        id: uid('it'),
        name,
        amount,
        category,
        taxRate: isReduced ? 8 : (isOuterTax && category === 'food' ? 8 : 10),
        taxExcluded: isOuterTax
      });
    }

    const itemsSum = items.reduce((s, it) => s + it.amount, 0);
    if (!printedTotal && itemsSum > 0) printedTotal = itemsSum;

    const hasOuterTaxLine = lines.some(l => /外\s*税/.test(l));
    if (hasOuterTaxLine && printedTotal > itemsSum && printedTotal - itemsSum <= Math.ceil(itemsSum * 0.12)) {
      items.push({
        id: uid('it'),
        name: '消費税（外税）',
        amount: printedTotal - itemsSum,
        category: items.length ? items[0].category : 'other',
        taxRate: 10,
        taxExcluded: false
      });
    }

    return {
      store: store || '名称未設定の店舗',
      date,
      payment,
      printedTotal,
      tax8Base,
      tax10Base,
      items
    };
  }

  // ================================================================
  // 5. Real In-Browser Japanese Photo OCR (Tesseract.js v5)
  // ================================================================
  function loadTesseractScript() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${TESSERACT_CDN}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(window.Tesseract));
        existing.addEventListener('error', () => reject(new Error('OCRライブラリの読み込みに失敗しました。')));
        return;
      }
      const s = document.createElement('script');
      s.src = TESSERACT_CDN;
      s.async = true;
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => reject(new Error('OCRライブラリの読み込みに失敗しました（ネット接続を確認してください）。'));
      document.head.appendChild(s);
    });
  }

  function setOcrProgress(message, pct) {
    document.getElementById('ocr-status-msg').textContent = message;
    document.getElementById('ocr-progress-bar').style.width = `${Math.max(5, Math.min(100, pct))}%`;
  }

  function buildOcrCanvas() {
    if (!scanSourceImage) return null;
    const srcW = scanSourceImage.naturalWidth || scanSourceImage.width;
    const srcH = scanSourceImage.naturalHeight || scanSourceImage.height;
    // Higher resolution for OCR clarity (cap 1600px max side for mobile memory safety)
    const scale = Math.min(1.5, 1600 / Math.max(srcW, srcH));
    const drawW = Math.round(srcW * scale);
    const drawH = Math.round(srcH * scale);
    const rotated = scanRotation % 180 !== 0;

    const c = document.createElement('canvas');
    c.width = rotated ? drawH : drawW;
    c.height = rotated ? drawW : drawH;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.filter = scanEnhanced ? 'grayscale(100%) contrast(155%) brightness(106%)' : 'none';
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate((scanRotation * Math.PI) / 180);
    ctx.drawImage(scanSourceImage, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return c;
  }

  async function runPhotoOcr() {
    if (!scanSourceImage || ocrBusy) return;
    ocrBusy = true;
    const overlay = document.getElementById('scan-overlay');
    const btnOcr = document.getElementById('btn-run-ocr');
    overlay.classList.remove('hidden');
    btnOcr.disabled = true;

    try {
      setOcrProgress('OCRエンジンを読込中…', 10);
      const Tesseract = await loadTesseractScript();

      if (!ocrWorker) {
        setOcrProgress('日本語モデルを準備中（初回のみ数秒かかります）…', 20);
        ocrWorker = await Tesseract.createWorker('jpn', 1, {
          logger: m => {
            if (!m || !m.status) return;
            const p = Math.round((m.progress || 0) * 100);
            if (m.status.includes('loading language')) setOcrProgress(`日本語モデルを読込中… ${p}%`, 20 + p * 0.35);
            else if (m.status.includes('initializing')) setOcrProgress('OCRエンジンを初期化中…', 60);
            else if (m.status.includes('recognizing')) setOcrProgress(`文字を認識中… ${p}%`, 60 + p * 0.38);
          }
        });
        await ocrWorker.setParameters({
          tessedit_pageseg_mode: '6',
          preserve_interword_spaces: '1'
        });
      }

      setOcrProgress('レシート画像を解析中…', 62);
      const ocrCanvas = buildOcrCanvas();
      const { data } = await ocrWorker.recognize(ocrCanvas);
      const rawText = (data?.text || '').trim();
      const confidence = Math.round(data?.confidence || 0);

      document.getElementById('ocr-text-input').value = rawText;

      if (!rawText) {
        showToast('文字を読み取れませんでした。画像を明るく撮るか回転して再試行してください。');
        document.getElementById('parse-status-text').textContent = '文字を検出できませんでした。補正切替や回転をお試しください。';
      } else {
        const parsed = parseJapaneseReceipt(rawText);
        applyParsedReceipt(parsed, `写真OCR完了（信頼度 ${confidence}%）`);
        showToast(`写真から ${parsed.items.length}品目を読み取りました`);
      }
    } catch (err) {
      showToast(err?.message || 'OCR処理中にエラーが発生しました。');
      document.getElementById('parse-status-text').textContent = 'OCRに失敗しました。ネット接続を確認するか、テキストを貼り付けて解析してください。';
    } finally {
      overlay.classList.add('hidden');
      btnOcr.disabled = false;
      ocrBusy = false;
    }
  }

  // ================================================================
  // 6. Thermal Sample Renderer & Preview Canvas
  // ================================================================
  function renderThermalReceiptToCanvas(rawText) {
    const lines = rawText.split(/\r?\n/);
    const width = 420;
    const lineHeight = 25;
    const padX = 28;
    const padTop = 34;
    const padBottom = 64;
    const off = document.createElement('canvas');
    off.width = width;
    off.height = padTop + lines.length * lineHeight + padBottom;
    const ctx = off.getContext('2d');

    ctx.fillStyle = '#fcfbf6';
    ctx.fillRect(0, 0, off.width, off.height);
    ctx.strokeStyle = '#e5e2d9';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, off.width - 2, off.height - 2);
    ctx.fillStyle = '#1f2937';
    ctx.textBaseline = 'top';

    lines.forEach((line, idx) => {
      const y = padTop + idx * lineHeight;
      const t = line.trim();
      if (idx === 0 || t === '領 収 書') {
        ctx.font = `bold ${idx === 0 ? 19 : 15}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(t, width / 2, y);
        ctx.textAlign = 'left';
      } else if (/^合計/.test(t)) {
        ctx.font = 'bold 17px monospace';
        const parts = t.split(/\s{2,}/);
        ctx.fillText(parts[0], padX, y);
        if (parts.length > 1) {
          ctx.textAlign = 'right';
          ctx.fillText(parts[parts.length - 1], width - padX, y);
          ctx.textAlign = 'left';
        }
      } else if (t) {
        ctx.font = '14px monospace';
        const parts = t.split(/\s{2,}/);
        if (parts.length >= 2 && !/^20\d{2}/.test(t)) {
          ctx.fillText(parts[0], padX, y);
          ctx.textAlign = 'right';
          ctx.fillText(parts.slice(1).join(' '), width - padX, y);
          ctx.textAlign = 'left';
        } else {
          ctx.fillText(t, padX, y);
        }
      }
    });
    return off;
  }

  function drawReceiptPreview() {
    const canvas = document.getElementById('receipt-canvas');
    const wrap = document.getElementById('receipt-preview-wrap');
    const dropzone = document.getElementById('receipt-dropzone');
    const btnEnh = document.getElementById('btn-img-enhance');
    const btnRot = document.getElementById('btn-img-rotate');
    const btnClr = document.getElementById('btn-img-clear');
    const btnOcr = document.getElementById('btn-run-ocr');
    const attachLbl = document.getElementById('attach-img-label');

    if (!scanSourceImage) {
      wrap.classList.add('hidden');
      dropzone.classList.remove('hidden');
      [btnEnh, btnRot, btnClr, btnOcr].forEach(el => el.classList.add('hidden'));
      attachLbl.style.display = 'none';
      scanCompressedDataUrl = null;
      return;
    }

    dropzone.classList.add('hidden');
    wrap.classList.remove('hidden');
    [btnEnh, btnRot, btnClr, btnOcr].forEach(el => el.classList.remove('hidden'));
    attachLbl.style.display = 'inline-flex';
    btnEnh.textContent = scanEnhanced ? '補正オフ' : '補正オン';

    const srcW = scanSourceImage.naturalWidth || scanSourceImage.width;
    const srcH = scanSourceImage.naturalHeight || scanSourceImage.height;
    const scale = Math.min(1, 720 / Math.max(srcW, srcH));
    const drawW = Math.round(srcW * scale);
    const drawH = Math.round(srcH * scale);
    const rotated = scanRotation % 180 !== 0;

    canvas.width = rotated ? drawH : drawW;
    canvas.height = rotated ? drawW : drawH;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.filter = scanEnhanced ? 'grayscale(100%) contrast(155%) brightness(106%)' : 'none';
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((scanRotation * Math.PI) / 180);
    ctx.drawImage(scanSourceImage, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    try {
      const ts = Math.min(1, 360 / canvas.width);
      const th = document.createElement('canvas');
      th.width = Math.round(canvas.width * ts);
      th.height = Math.round(canvas.height * ts);
      th.getContext('2d').drawImage(canvas, 0, 0, th.width, th.height);
      scanCompressedDataUrl = th.toDataURL('image/jpeg', 0.65);
    } catch {
      scanCompressedDataUrl = null;
    }
  }

  // ================================================================
  // 7. Rendering
  // ================================================================
  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === tab));
    });
    ['overview', 'scanner', 'history', 'settings'].forEach(name => {
      document.getElementById(`view-${name}`).classList.toggle('hidden', name !== tab);
    });
    if (tab === 'overview') renderOverview();
    if (tab === 'history') renderHistory();
    if (tab === 'settings') renderSettings();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  const monthTransactions = ym => state.transactions.filter(t => (t.date || '').startsWith(ym));

  function renderHeader() {
    document.getElementById('current-month-label').textContent = `${currentYear}年${currentMonth}月`;
    document.getElementById('tab-history-count').textContent = String(monthTransactions(currentMonthKey()).length);
  }

  function renderOverview() {
    renderHeader();
    const txs = monthTransactions(currentMonthKey());
    const prevTxs = monthTransactions(prevMonthKey());
    const expenses = txs.filter(t => t.type === 'expense');
    const incomes = txs.filter(t => t.type === 'income');
    const totalExpense = expenses.reduce((s, t) => s + Number(t.amount || 0), 0);
    const totalIncome = incomes.reduce((s, t) => s + Number(t.amount || 0), 0);
    const prevExpense = prevTxs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);

    const remaining = state.totalBudget - totalExpense;
    const pct = state.totalBudget > 0 ? Math.round((totalExpense / state.totalBudget) * 100) : 0;
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const isCurrentMonth = currentYear === todayNow.getFullYear() && currentMonth === todayNow.getMonth() + 1;
    const elapsed = isCurrentMonth ? Math.max(1, todayNow.getDate()) : daysInMonth;
    const dailyAvg = Math.round(totalExpense / elapsed);
    const dailyGoal = Math.round(state.totalBudget / daysInMonth);

    document.getElementById('kpi-total-expense').textContent = formatYen(totalExpense);
    document.getElementById('kpi-tx-count').textContent = `${expenses.length}件の支出記録`;

    const mom = document.getElementById('kpi-mom-badge');
    if (prevExpense > 0) {
      const diffPct = Math.round(((totalExpense - prevExpense) / prevExpense) * 100);
      mom.textContent = `前月比 ${diffPct >= 0 ? '+' : ''}${diffPct}%`;
      mom.style.color = diffPct > 0 ? cssVar('--warning') : cssVar('--success');
    } else {
      mom.textContent = '';
    }

    const remEl = document.getElementById('kpi-budget-remaining');
    remEl.textContent = formatYen(remaining);
    remEl.style.color = remaining < 0 ? cssVar('--error') : '';
    document.getElementById('kpi-budget-pct').textContent = `${pct}% 消化`;
    const bar = document.getElementById('kpi-budget-bar');
    bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    bar.style.background = pct > 100 ? cssVar('--error') : (pct >= 80 ? cssVar('--warning') : cssVar('--primary'));

    document.getElementById('kpi-total-income').textContent = formatYen(totalIncome);
    const bal = totalIncome - totalExpense;
    const balEl = document.getElementById('kpi-balance');
    balEl.textContent = `収支: ${bal >= 0 ? '+' : ''}${formatYen(bal)}`;
    balEl.style.color = bal >= 0 ? cssVar('--success') : cssVar('--error');

    document.getElementById('kpi-daily-avg').textContent = formatYen(dailyAvg);
    document.getElementById('kpi-daily-pace-label').textContent = `目安 ${formatYen(dailyGoal)}`;
    document.getElementById('kpi-receipt-count').textContent = `レシート取込: ${expenses.filter(t => t.source === 'receipt').length}件`;

    const catTotals = {};
    expenses.forEach(t => { catTotals[t.category] = (catTotals[t.category] || 0) + Number(t.amount || 0); });

    renderDonut(catTotals, totalExpense);
    renderDailyChart(expenses, daysInMonth, dailyGoal);

    const recent = [...txs].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.id > a.id ? 1 : -1)).slice(0, 6);
    const recentEl = document.getElementById('recent-list');
    recentEl.innerHTML = recent.length
      ? recent.map(txRowHtml).join('')
      : `<div class="empty-state">まだ記録がありません。「レシート読取」または「+ 入力」から追加できます。</div>`;
    bindTxRowClicks(recentEl);

    const bItems = EXPENSE_CATEGORIES.map(c => ({ ...c, spent: catTotals[c.id] || 0, budget: Number(state.categoryBudgets[c.id] || 0) }))
      .filter(c => c.spent > 0 || c.budget >= 10000)
      .sort((a, b) => (b.budget ? b.spent / b.budget : 0) - (a.budget ? a.spent / a.budget : 0))
      .slice(0, 6);
    document.getElementById('overview-budget-list').innerHTML = bItems.map(it => {
      const p = it.budget > 0 ? Math.round((it.spent / it.budget) * 100) : 0;
      const col = p > 100 ? cssVar('--error') : (p >= 80 ? cssVar('--warning') : cssVar(it.colorVar));
      return `
        <div>
          <div class="row-between" style="font-size:12px;">
            <span>${it.icon} <strong>${escapeHtml(it.name)}</strong></span>
            <span class="tabular-nums muted"><strong style="color:var(--text);">${formatYen(it.spent)}</strong> / ${formatYen(it.budget)}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, p)}%; background:${col};"></div></div>
        </div>`;
    }).join('');
  }

  function renderDonut(catTotals, total) {
    const box = document.getElementById('donut-container');
    const legend = document.getElementById('category-legend');
    const rows = EXPENSE_CATEGORIES.map(c => ({ ...c, amount: catTotals[c.id] || 0 })).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);
    if (!rows.length || total <= 0) {
      box.innerHTML = `<div style="width:152px;height:152px;border-radius:999px;border:16px solid var(--secondary);display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text-muted);">支出なし</div>`;
      legend.innerHTML = `<div class="muted" style="font-size:12px;">この月の支出はまだありません。</div>`;
      return;
    }
    const r = 64;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const slices = rows.map(row => {
      const frac = row.amount / total;
      const dash = frac * circ;
      const sel = activeDonutCategory === row.id;
      const op = activeDonutCategory && !sel ? 0.35 : 1;
      const seg = `<circle class="donut-slice" data-cat="${row.id}" cx="86" cy="86" r="${r}" fill="none" stroke="${cssVar(row.colorVar)}" stroke-width="${sel ? 24 : 20}" stroke-dasharray="${dash} ${circ}" stroke-dashoffset="${-offset}" transform="rotate(-90 86 86)" opacity="${op}"></circle>`;
      offset += dash;
      return seg;
    }).join('');
    const active = activeDonutCategory ? rows.find(x => x.id === activeDonutCategory) : null;
    box.innerHTML = `<svg viewBox="0 0 172 172">${slices}</svg>
      <div class="donut-center">
        <span class="muted" style="font-size:12px;">${escapeHtml(active ? active.name : '合計')}</span>
        <strong class="tabular-nums" style="font-size:15px;">${formatYen(active ? active.amount : total)}</strong>
      </div>`;
    legend.innerHTML = rows.slice(0, 6).map(row => `
      <button type="button" data-cat="${row.id}" class="legend-row ${activeDonutCategory === row.id ? 'active' : ''}">
        <span style="display:flex;align-items:center;gap:8px;min-width:0;">
          <span class="dot" style="background:${cssVar(row.colorVar)};"></span>
          <span class="truncate">${escapeHtml(row.name)}</span>
        </span>
        <span class="tabular-nums" style="display:flex;gap:8px;flex-shrink:0;">
          <span class="muted">${Math.round((row.amount / total) * 100)}%</span>
          <strong>${formatYen(row.amount)}</strong>
        </span>
      </button>`).join('');
    box.querySelectorAll('.donut-slice').forEach(el => {
      el.addEventListener('click', () => {
        activeDonutCategory = activeDonutCategory === el.dataset.cat ? null : el.dataset.cat;
        renderDonut(catTotals, total);
      });
    });
    legend.querySelectorAll('.legend-row').forEach(el => {
      el.addEventListener('click', () => {
        historyFilterCategory = el.dataset.cat;
        historyFilterType = 'expense';
        switchTab('history');
      });
    });
  }

  function renderDailyChart(expenses, daysInMonth, dailyGoal) {
    const canvas = document.getElementById('daily-chart-canvas');
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(260, Math.floor(rect.width));
    const height = Math.max(200, Math.floor(rect.height));
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const totals = Array(daysInMonth).fill(0);
    expenses.forEach(t => {
      const day = Number((t.date || '').split('-')[2]);
      if (day >= 1 && day <= daysInMonth) totals[day - 1] += Number(t.amount || 0);
    });

    const maxVal = Math.max(...totals, dailyGoal * 1.4, 3000);
    const padL = 44, padR = 8, padT = 14, padB = 26;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const fgMuted = cssVar('--text-muted');
    const borderCol = cssVar('--border');
    const primaryCol = cssVar('--primary');
    const warnCol = cssVar('--warning');

    ctx.font = '12px sans-serif';
    ctx.fillStyle = fgMuted;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 3; i++) {
      const v = (maxVal / 3) * i;
      const y = padT + plotH - (v / maxVal) * plotH;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(width - padR, y); ctx.stroke();
      ctx.fillText(v >= 1000 ? `${Math.round(v / 1000)}k` : `${Math.round(v)}`, padL - 6, y);
    }

    if (dailyGoal > 0 && dailyGoal <= maxVal) {
      const gy = padT + plotH - (dailyGoal / maxVal) * plotH;
      ctx.save();
      ctx.strokeStyle = warnCol;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(width - padR, gy); ctx.stroke();
      ctx.restore();
    }

    const step = plotW / daysInMonth;
    const barW = Math.max(4, Math.min(18, step * 0.68));
    chartBarRects = [];
    totals.forEach((val, idx) => {
      const x = padL + idx * step + (step - barW) / 2;
      const h = (val / maxVal) * plotH;
      const y = padT + plotH - h;
      if (val > 0) {
        ctx.fillStyle = val > dailyGoal * 2 ? warnCol : primaryCol;
        ctx.fillRect(x, y, barW, h);
      }
      chartBarRects.push({ day: idx + 1, val, x: padL + idx * step, w: step, y: padT, h: plotH });
      const d = idx + 1;
      if (d === 1 || d % 5 === 0 || d === daysInMonth) {
        ctx.fillStyle = fgMuted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(String(d), padL + idx * step + step / 2, padT + plotH + 8);
      }
    });
  }

  function txRowHtml(tx) {
    const meta = getCategoryMeta(tx.category, tx.type);
    const isInc = tx.type === 'income';
    return `
      <button type="button" data-tx-id="${escapeHtml(tx.id)}" class="tx-row">
        <div class="tx-left">
          <div class="tx-icon">${meta.icon}</div>
          <div class="tx-meta">
            <div class="tx-title-line">
              <span class="truncate">${escapeHtml(tx.store)}</span>
              ${tx.receiptImage ? '<span title="レシート画像あり">📎</span>' : ''}
              ${tx.source === 'receipt' ? '<span class="tag">レシート</span>' : ''}
            </div>
            <div class="tx-sub truncate">${escapeHtml(tx.date.slice(5).replace('-', '/'))} ・ ${escapeHtml(meta.name)} ・ ${escapeHtml(tx.payment || '')}</div>
          </div>
        </div>
        <div class="tx-amount tabular-nums" style="color:${isInc ? cssVar('--success') : cssVar('--text')}">${isInc ? '+' : ''}${formatYen(tx.amount)}</div>
      </button>`;
  }

  function bindTxRowClicks(container) {
    container.querySelectorAll('.tx-row').forEach(btn => {
      btn.addEventListener('click', () => {
        const tx = state.transactions.find(t => t.id === btn.dataset.txId);
        if (tx) openTxModal(tx);
      });
    });
  }

  function renderHistory() {
    renderHeader();
    document.getElementById('history-category-filter').value = historyFilterCategory;
    document.getElementById('history-payment-filter').value = historyFilterPayment;
    document.getElementById('history-type-filter').value = historyFilterType;
    document.getElementById('history-search').value = historySearchQuery;
    const q = historySearchQuery.trim().toLowerCase();

    const filtered = monthTransactions(currentMonthKey()).filter(tx => {
      if (historyFilterCategory !== 'all' && tx.category !== historyFilterCategory) return false;
      if (historyFilterPayment !== 'all' && tx.payment !== historyFilterPayment) return false;
      if (historyFilterType === 'expense' && tx.type !== 'expense') return false;
      if (historyFilterType === 'income' && tx.type !== 'income') return false;
      if (historyFilterType === 'receipt' && tx.source !== 'receipt') return false;
      if (q) {
        const hay = `${tx.store} ${tx.memo || ''} ${getCategoryMeta(tx.category, tx.type).name} ${tx.payment || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.id > a.id ? 1 : -1));

    const exp = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
    const inc = filtered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
    document.getElementById('history-summary-count').textContent = `${filtered.length}件`;
    document.getElementById('history-summary-expense').textContent = `支出: ${formatYen(exp)}`;
    document.getElementById('history-summary-income').textContent = `収入: ${formatYen(inc)}`;
    document.getElementById('btn-clear-filters').classList.toggle('hidden', !(historyFilterCategory !== 'all' || historyFilterPayment !== 'all' || historyFilterType !== 'all' || q));

    const listEl = document.getElementById('history-list');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="card empty-state" style="border-style:solid;">該当する記録がありません。</div>`;
      return;
    }

    const groups = {};
    filtered.forEach(tx => { (groups[tx.date] ||= []).push(tx); });
    listEl.innerHTML = Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(dateStr => {
      const items = groups[dateStr];
      const dayOut = items.filter(i => i.type === 'expense').reduce((s, i) => s + Number(i.amount || 0), 0);
      const dayIn = items.filter(i => i.type === 'income').reduce((s, i) => s + Number(i.amount || 0), 0);
      return `
        <div class="card">
          <div class="day-group-header">
            <span>${escapeHtml(formatDateJp(dateStr))}</span>
            <span class="tabular-nums muted">
              ${dayIn > 0 ? `<span style="color:var(--success); margin-right:8px;">+${formatYen(dayIn)}</span>` : ''}
              ${dayOut > 0 ? `支出 ${formatYen(dayOut)}` : ''}
            </span>
          </div>
          <div class="tx-list">${items.map(txRowHtml).join('')}</div>
        </div>`;
    }).join('');
    bindTxRowClicks(listEl);
  }

  function renderScanItems() {
    const listEl = document.getElementById('scan-items-list');
    const emptyEl = document.getElementById('scan-items-empty');
    if (!scanItems.length) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
    } else {
      emptyEl.classList.add('hidden');
      listEl.innerHTML = scanItems.map(it => `
        <div class="scan-item-row" data-id="${escapeHtml(it.id)}">
          <input type="text" data-field="name" class="input item-name" style="padding:7px 10px; font-size:13px;" value="${escapeHtml(it.name)}" placeholder="品目名" />
          <select data-field="category" class="select" style="padding:7px 8px; font-size:12px;">
            ${EXPENSE_CATEGORIES.map(c => `<option value="${c.id}" ${c.id === it.category ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('')}
          </select>
          <div class="input-prefix">
            <span>¥</span>
            <input type="number" data-field="amount" class="input tabular-nums" style="padding:7px 8px 7px 22px; font-size:13px; font-weight:700;" value="${escapeHtml(it.amount)}" />
          </div>
          <button type="button" data-action="remove" class="icon-btn" aria-label="削除">✕</button>
          <div class="scan-item-footer">
            <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
              <input type="checkbox" data-field="reduced" ${it.taxRate === 8 ? 'checked' : ''} style="accent-color:var(--primary);" />
              <span>軽減税率 8%</span>
            </label>
            <span>${it.amount < 0 ? '値引' : ''}</span>
          </div>
        </div>`).join('');

      listEl.querySelectorAll('.scan-item-row').forEach(row => {
        const target = scanItems.find(x => x.id === row.dataset.id);
        if (!target) return;
        row.querySelector('[data-field="name"]').addEventListener('input', e => { target.name = e.target.value; });
        row.querySelector('[data-field="category"]').addEventListener('change', e => { target.category = e.target.value; updateScanSummary(); });
        row.querySelector('[data-field="amount"]').addEventListener('input', e => { target.amount = Number(e.target.value) || 0; updateScanSummary(); });
        row.querySelector('[data-field="reduced"]').addEventListener('change', e => { target.taxRate = e.target.checked ? 8 : 10; updateScanSummary(); });
        row.querySelector('[data-action="remove"]').addEventListener('click', () => { scanItems = scanItems.filter(x => x.id !== target.id); renderScanItems(); });
      });
    }
    updateScanSummary();
  }

  function updateScanSummary() {
    const itemsSum = scanItems.reduce((s, i) => s + Number(i.amount || 0), 0);
    const t8 = scanItems.filter(i => i.taxRate === 8).reduce((s, i) => s + Number(i.amount || 0), 0);
    const t10 = scanItems.filter(i => i.taxRate !== 8).reduce((s, i) => s + Number(i.amount || 0), 0);
    const printed = Number(document.getElementById('scan-printed-total').value) || 0;
    const mode = document.querySelector('input[name="reg-mode"]:checked')?.value || 'category';
    const eff = mode === 'single' && printed > 0 && !scanItems.length ? printed : (itemsSum || printed);

    document.getElementById('scan-items-sum').textContent = formatYen(itemsSum);
    document.getElementById('scan-tax-breakdown').textContent = `8%対象: ${formatYen(t8)} / 10%対象: ${formatYen(t10)}`;
    document.getElementById('scan-register-total').textContent = formatYen(eff);

    const diffAlert = document.getElementById('scan-diff-alert');
    if (printed > 0 && scanItems.length && printed !== itemsSum) {
      const diff = printed - itemsSum;
      document.getElementById('scan-diff-msg').textContent = `品目合計（${formatYen(itemsSum)}）とレシート合計（${formatYen(printed)}）に ${diff > 0 ? '+' : ''}${formatYen(diff)} の差額があります。`;
      diffAlert.classList.remove('hidden');
    } else {
      diffAlert.classList.add('hidden');
    }

    let count = 0;
    if (mode === 'single') count = eff > 0 ? 1 : 0;
    else if (mode === 'category') count = new Set(scanItems.map(i => i.category)).size || (printed > 0 ? 1 : 0);
    else count = scanItems.filter(i => Number(i.amount) !== 0).length;

    document.getElementById('scan-entry-preview').textContent = `${count}件の支出として登録されます`;
    document.getElementById('btn-save-scan').disabled = count === 0;
  }

  function applyParsedReceipt(parsed, label = '解析完了') {
    document.getElementById('scan-store').value = parsed.store;
    document.getElementById('scan-date').value = parsed.date;
    document.getElementById('scan-payment').value = parsed.payment;
    document.getElementById('scan-printed-total').value = parsed.printedTotal || '';
    scanItems = parsed.items;
    document.getElementById('parse-status-text').textContent = `${label}：内容を確認・編集して登録してください。`;
    const b = document.getElementById('parse-confidence-badge');
    b.textContent = `${parsed.items.length}品目を抽出`;
    b.classList.remove('hidden');
    renderScanItems();
  }

  function resetScanner() {
    scanItems = [];
    scanSourceImage = null;
    scanRotation = 0;
    scanEnhanced = true;
    scanCompressedDataUrl = null;
    document.getElementById('receipt-file-input').value = '';
    document.getElementById('receipt-camera-input').value = '';
    document.getElementById('ocr-text-input').value = '';
    document.getElementById('scan-store').value = '';
    document.getElementById('scan-date').value = todayStr();
    document.getElementById('scan-printed-total').value = '';
    document.getElementById('parse-status-text').textContent = '写真を選ぶかサンプルを押すと自動で入力されます。';
    document.getElementById('parse-confidence-badge').classList.add('hidden');
    drawReceiptPreview();
    renderScanItems();
  }

  function saveScannedExpenses() {
    const store = document.getElementById('scan-store').value.trim() || 'レシート支出';
    const date = document.getElementById('scan-date').value || todayStr();
    const payment = document.getElementById('scan-payment').value || 'クレジットカード';
    const printed = Number(document.getElementById('scan-printed-total').value) || 0;
    const mode = document.querySelector('input[name="reg-mode"]:checked')?.value || 'category';
    const attach = document.getElementById('scan-attach-image').checked && scanCompressedDataUrl ? scanCompressedDataUrl : null;
    const created = [];

    if (mode === 'single') {
      const amt = scanItems.reduce((s, i) => s + Number(i.amount || 0), 0) || printed;
      if (amt <= 0) return;
      const cs = {};
      scanItems.forEach(i => { cs[i.category] = (cs[i.category] || 0) + Math.max(0, Number(i.amount || 0)); });
      const topCat = Object.entries(cs).sort((a, b) => b[1] - a[1])[0]?.[0] || detectCategory('', store);
      created.push({
        id: uid('tx'), type: 'expense', date, category: topCat, store, amount: Math.round(amt), payment,
        memo: scanItems.map(i => `・${i.name} ${formatYen(i.amount)}${i.taxRate === 8 ? ' (8%)' : ''}`).join('\n'),
        source: 'receipt', receiptImage: attach
      });
    } else if (mode === 'category') {
      if (!scanItems.length && printed > 0) {
        created.push({ id: uid('tx'), type: 'expense', date, category: detectCategory('', store), store, amount: Math.round(printed), payment, memo: 'レシートOCR', source: 'receipt', receiptImage: attach });
      } else {
        const g = {};
        scanItems.forEach(i => { (g[i.category] ||= []).push(i); });
        Object.entries(g).forEach(([cat, arr], idx) => {
          const sum = Math.round(arr.reduce((s, i) => s + Number(i.amount || 0), 0));
          if (sum <= 0) return;
          created.push({
            id: uid('tx'), type: 'expense', date, category: cat, store, amount: sum, payment,
            memo: arr.map(i => `・${i.name} ${formatYen(i.amount)}${i.taxRate === 8 ? ' (8%)' : ''}`).join('\n'),
            source: 'receipt', receiptImage: idx === 0 ? attach : null
          });
        });
      }
    } else {
      scanItems.forEach((i, idx) => {
        const amt = Math.round(Number(i.amount || 0));
        if (!amt) return;
        created.push({
          id: uid('tx'), type: 'expense', date, category: i.category, store: `${store}（${i.name}）`,
          amount: amt, payment, memo: `税率 ${i.taxRate}%`, source: 'receipt', receiptImage: idx === 0 ? attach : null
        });
      });
    }

    if (!created.length) return;
    state.transactions.push(...created);
    saveState();
    const parts = date.split('-').map(Number);
    if (parts.length === 3 && parts[0] && parts[1]) { currentYear = parts[0]; currentMonth = parts[1]; }
    showToast(`${created.length}件の支出を登録しました`);
    resetScanner();
    switchTab('overview');
  }

  function renderSettings() {
    document.getElementById('budget-total-input').value = state.totalBudget;
    document.getElementById('category-budget-inputs').innerHTML = EXPENSE_CATEGORIES.map(c => `
      <div class="field">
        <label for="b-${c.id}">${c.icon} ${escapeHtml(c.name)}</label>
        <div class="input-prefix">
          <span>¥</span>
          <input id="b-${c.id}" data-cat="${c.id}" type="number" min="0" step="500" class="input budget-cat-input tabular-nums" value="${Number(state.categoryBudgets[c.id] || 0)}" />
        </div>
      </div>`).join('');
  }

  // ================================================================
  // 8. Modal & Exports
  // ================================================================
  let modalTxType = 'expense', modalTxCategory = 'food', modalReceiptImage = null;

  function renderModalCats() {
    const list = modalTxType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!list.some(c => c.id === modalTxCategory)) modalTxCategory = list[0].id;
    const chips = document.getElementById('tx-category-chips');
    chips.innerHTML = list.map(c => `<button type="button" data-cat="${c.id}" class="chip ${c.id === modalTxCategory ? 'active' : ''}">${c.icon} ${escapeHtml(c.name)}</button>`).join('');
    chips.querySelectorAll('.chip').forEach(btn => btn.addEventListener('click', () => { modalTxCategory = btn.dataset.cat; renderModalCats(); }));
    document.querySelectorAll('[data-tx-type]').forEach(btn => btn.classList.toggle('active', btn.dataset.txType === modalTxType));
  }

  function openTxModal(tx = null) {
    document.getElementById('tx-modal-title').textContent = tx ? '記録を編集' : '収支を記録';
    document.getElementById('tx-id').value = tx ? tx.id : '';
    modalTxType = tx ? tx.type : 'expense';
    modalTxCategory = tx ? tx.category : 'food';
    modalReceiptImage = tx ? (tx.receiptImage || null) : null;
    document.getElementById('tx-amount').value = tx ? tx.amount : '';
    document.getElementById('tx-date').value = tx ? tx.date : todayStr();
    document.getElementById('tx-store').value = tx ? tx.store : '';
    document.getElementById('tx-payment').value = tx ? (tx.payment || PAYMENT_METHODS[0]) : PAYMENT_METHODS[0];
    document.getElementById('tx-memo').value = tx ? (tx.memo || '') : '';
    document.getElementById('btn-delete-tx').classList.toggle('hidden', !tx);
    const box = document.getElementById('tx-receipt-preview-box');
    const img = document.getElementById('tx-receipt-img');
    if (modalReceiptImage) { img.src = modalReceiptImage; box.classList.remove('hidden'); }
    else { img.removeAttribute('src'); box.classList.add('hidden'); }
    renderModalCats();
    document.getElementById('tx-modal').classList.remove('hidden');
  }

  const closeTxModal = () => document.getElementById('tx-modal').classList.add('hidden');

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function exportCsv(all = false) {
    const rows = (all ? state.transactions : monthTransactions(currentMonthKey())).slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = ['日付', '種別', 'カテゴリ', '店名・内容', '金額', '支払方法', '入力元', 'メモ'].map(esc).join(',');
    const body = rows.map(t => [t.date, t.type === 'income' ? '収入' : '支出', getCategoryMeta(t.category, t.type).name, t.store, t.amount, t.payment || '', t.source === 'receipt' ? 'レシートOCR' : '手入力', (t.memo || '').replace(/\r?\n/g, ' / ')].map(esc).join(','));
    const fname = all ? 'kakeibo_all.csv' : `kakeibo_${currentMonthKey()}.csv`;
    downloadFile(fname, '\uFEFF' + [head, ...body].join('\r\n'), 'text/csv;charset=utf-8');
    showToast(`${fname} を出力しました`);
  }

  // ================================================================
  // 9. Events & Boot
  // ================================================================
  function handleImageFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('画像ファイル（JPG/PNG/WEBP）を選択してください。');
      return;
    }
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        scanSourceImage = img;
        scanRotation = 0;
        scanEnhanced = true;
        drawReceiptPreview();
        if (document.getElementById('chk-auto-ocr').checked) {
          runPhotoOcr();
        } else {
          document.getElementById('parse-status-text').textContent = '画像を読み込みました。「この写真からOCRで読み取る」を押してください。';
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function populateSelects() {
    const payHtml = PAYMENT_METHODS.map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');
    document.getElementById('scan-payment').innerHTML = payHtml;
    document.getElementById('tx-payment').innerHTML = payHtml;
    document.getElementById('history-payment-filter').innerHTML = `<option value="all">すべての支払方法</option>` + payHtml;
    document.getElementById('history-category-filter').innerHTML =
      `<option value="all">すべてのカテゴリ</option>` +
      [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map(c => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)}</option>`).join('');
  }

  function bindEvents() {
    document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
    document.getElementById('btn-prev-month').addEventListener('click', () => {
      if (currentMonth === 1) { currentYear--; currentMonth = 12; } else currentMonth--;
      activeDonutCategory = null;
      if (currentTab === 'overview') renderOverview();
      else if (currentTab === 'history') renderHistory();
      else renderHeader();
    });
    document.getElementById('btn-next-month').addEventListener('click', () => {
      if (currentMonth === 12) { currentYear++; currentMonth = 1; } else currentMonth++;
      activeDonutCategory = null;
      if (currentTab === 'overview') renderOverview();
      else if (currentTab === 'history') renderHistory();
      else renderHeader();
    });

    ['btn-header-add', 'btn-mobile-add'].forEach(id => document.getElementById(id).addEventListener('click', () => openTxModal()));
    ['btn-header-scan', 'btn-mobile-scan', 'btn-banner-scan'].forEach(id => document.getElementById(id).addEventListener('click', () => switchTab('scanner')));
    document.getElementById('btn-go-history').addEventListener('click', () => switchTab('history'));
    document.getElementById('btn-go-settings').addEventListener('click', () => switchTab('settings'));

    // Scanner inputs
    const camIn = document.getElementById('receipt-camera-input');
    const fileIn = document.getElementById('receipt-file-input');
    const dz = document.getElementById('receipt-dropzone');
    document.getElementById('btn-open-camera').addEventListener('click', e => { e.stopPropagation(); camIn.click(); });
    document.getElementById('btn-open-album').addEventListener('click', e => { e.stopPropagation(); fileIn.click(); });
    dz.addEventListener('click', () => fileIn.click());
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('dragover'); handleImageFile(e.dataTransfer.files?.[0]); });
    camIn.addEventListener('change', e => handleImageFile(e.target.files?.[0]));
    fileIn.addEventListener('change', e => handleImageFile(e.target.files?.[0]));

    document.getElementById('btn-img-enhance').addEventListener('click', () => { scanEnhanced = !scanEnhanced; drawReceiptPreview(); });
    document.getElementById('btn-img-rotate').addEventListener('click', () => { scanRotation = (scanRotation + 90) % 360; drawReceiptPreview(); });
    document.getElementById('btn-img-clear').addEventListener('click', () => { scanSourceImage = null; camIn.value = ''; fileIn.value = ''; drawReceiptPreview(); });
    document.getElementById('btn-run-ocr').addEventListener('click', runPhotoOcr);

    document.querySelectorAll('.sample-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sample = SAMPLE_RECEIPTS[btn.dataset.sample];
        if (!sample) return;
        scanSourceImage = renderThermalReceiptToCanvas(sample.rawText);
        scanRotation = 0;
        scanEnhanced = false;
        drawReceiptPreview();
        document.getElementById('ocr-text-input').value = sample.rawText;
        const parsed = parseJapaneseReceipt(sample.rawText);
        applyParsedReceipt(parsed, `サンプル「${sample.label}」解析完了`);
        showToast(`${parsed.store} から ${parsed.items.length}品目を抽出しました`);
      });
    });

    document.getElementById('btn-parse-text').addEventListener('click', () => {
      const raw = document.getElementById('ocr-text-input').value.trim();
      if (!raw) { showToast('解析するテキストを入力してください。'); return; }
      const parsed = parseJapaneseReceipt(raw);
      applyParsedReceipt(parsed, 'テキスト解析完了');
      showToast(`${parsed.items.length}品目を解析しました`);
    });
    document.getElementById('btn-clear-ocr-text').addEventListener('click', () => { document.getElementById('ocr-text-input').value = ''; });
    document.getElementById('btn-add-scan-item').addEventListener('click', () => {
      scanItems.push({ id: uid('it'), name: '', amount: 0, category: detectCategory('', document.getElementById('scan-store').value), taxRate: 10 });
      renderScanItems();
    });
    document.getElementById('scan-printed-total').addEventListener('input', updateScanSummary);
    document.querySelectorAll('input[name="reg-mode"]').forEach(r => r.addEventListener('change', updateScanSummary));
    document.getElementById('btn-fix-diff').addEventListener('click', () => {
      const sum = scanItems.reduce((s, i) => s + Number(i.amount || 0), 0);
      const diff = (Number(document.getElementById('scan-printed-total').value) || 0) - sum;
      if (!diff) return;
      scanItems.push({ id: uid('it'), name: diff > 0 ? '調整額（外税等）' : '調整額（値引等）', amount: diff, category: scanItems[0]?.category || 'other', taxRate: 10 });
      renderScanItems();
    });
    document.getElementById('btn-reset-scan').addEventListener('click', resetScanner);
    document.getElementById('btn-save-scan').addEventListener('click', saveScannedExpenses);

    // History filters
    document.getElementById('btn-toggle-filters').addEventListener('click', () => document.getElementById('history-filter-controls').classList.toggle('open'));
    document.getElementById('history-search').addEventListener('input', e => { historySearchQuery = e.target.value; renderHistory(); });
    document.getElementById('history-category-filter').addEventListener('change', e => { historyFilterCategory = e.target.value; renderHistory(); });
    document.getElementById('history-payment-filter').addEventListener('change', e => { historyFilterPayment = e.target.value; renderHistory(); });
    document.getElementById('history-type-filter').addEventListener('change', e => { historyFilterType = e.target.value; renderHistory(); });
    document.getElementById('btn-clear-filters').addEventListener('click', () => {
      historyFilterCategory = 'all'; historyFilterPayment = 'all'; historyFilterType = 'all'; historySearchQuery = '';
      renderHistory();
    });

    // Settings
    document.getElementById('btn-save-budgets').addEventListener('click', () => {
      state.totalBudget = Math.max(0, Number(document.getElementById('budget-total-input').value) || 0);
      document.querySelectorAll('.budget-cat-input').forEach(inp => { state.categoryBudgets[inp.dataset.cat] = Math.max(0, Number(inp.value) || 0); });
      saveState();
      showToast('予算設定を保存しました');
    });
    document.getElementById('btn-export-csv').addEventListener('click', () => exportCsv(false));
    document.getElementById('btn-export-csv-all').addEventListener('click', () => exportCsv(true));
    document.getElementById('btn-export-json').addEventListener('click', () => { downloadFile('kakeibo_backup.json', JSON.stringify(state, null, 2), 'application/json'); showToast('バックアップを保存しました'); });
    document.getElementById('import-json-input').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = ev => {
        try {
          const p = JSON.parse(ev.target.result);
          if (!Array.isArray(p.transactions)) throw new Error();
          state = { totalBudget: Number(p.totalBudget) || 150000, categoryBudgets: p.categoryBudgets || state.categoryBudgets, transactions: p.transactions };
          saveState(); renderHeader(); renderSettings();
          showToast(`${state.transactions.length}件を復元しました`);
        } catch { showToast('JSON形式が正しくありません。'); }
      };
      r.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btn-restore-demo').addEventListener('click', () => {
      pendingResetAction = 'demo';
      document.getElementById('confirm-reset-text').textContent = 'サンプルデータを復元しますか？';
      document.getElementById('confirm-reset-bar').classList.remove('hidden');
    });
    document.getElementById('btn-clear-all').addEventListener('click', () => {
      pendingResetAction = 'clear';
      document.getElementById('confirm-reset-text').textContent = 'すべての記録を削除しますか？';
      document.getElementById('confirm-reset-bar').classList.remove('hidden');
    });
    document.getElementById('btn-confirm-cancel').addEventListener('click', () => { pendingResetAction = null; document.getElementById('confirm-reset-bar').classList.add('hidden'); });
    document.getElementById('btn-confirm-ok').addEventListener('click', () => {
      if (pendingResetAction === 'demo') { state = createInitialState(); showToast('サンプルデータを復元しました'); }
      else if (pendingResetAction === 'clear') { state.transactions = []; showToast('すべての記録を削除しました'); }
      saveState(); pendingResetAction = null;
      document.getElementById('confirm-reset-bar').classList.add('hidden');
      renderHeader(); renderSettings();
    });

    // Install PWA button (Android Chrome)
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.getElementById('btn-install-pwa').classList.remove('hidden');
    });
    document.getElementById('btn-install-pwa').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      document.getElementById('btn-install-pwa').classList.add('hidden');
    });

    // Modal
    document.getElementById('btn-close-tx-modal').addEventListener('click', closeTxModal);
    document.getElementById('btn-cancel-tx').addEventListener('click', closeTxModal);
    document.getElementById('tx-modal').addEventListener('click', e => { if (e.target.id === 'tx-modal') closeTxModal(); });
    document.querySelectorAll('[data-tx-type]').forEach(btn => btn.addEventListener('click', () => { modalTxType = btn.dataset.txType; renderModalCats(); }));
    document.getElementById('btn-remove-tx-receipt').addEventListener('click', () => { modalReceiptImage = null; document.getElementById('tx-receipt-preview-box').classList.add('hidden'); });
    document.getElementById('btn-delete-tx').addEventListener('click', () => {
      const id = document.getElementById('tx-id').value;
      const idx = state.transactions.findIndex(t => t.id === id);
      if (idx === -1) return;
      lastDeletedTx = state.transactions[idx];
      state.transactions.splice(idx, 1);
      saveState(); closeTxModal();
      if (currentTab === 'overview') renderOverview();
      if (currentTab === 'history') renderHistory();
      showToast('削除しました', '元に戻す', () => {
        if (lastDeletedTx) { state.transactions.push(lastDeletedTx); lastDeletedTx = null; saveState(); if (currentTab === 'overview') renderOverview(); if (currentTab === 'history') renderHistory(); }
      });
    });
    document.getElementById('tx-form').addEventListener('submit', e => {
      e.preventDefault();
      const id = document.getElementById('tx-id').value;
      const amount = Math.round(Number(document.getElementById('tx-amount').value) || 0);
      const date = document.getElementById('tx-date').value;
      const store = document.getElementById('tx-store').value.trim();
      if (amount <= 0 || !date || !store) { showToast('必須項目を入力してください。'); return; }
      const payload = {
        type: modalTxType, category: modalTxCategory, amount, date, store,
        payment: document.getElementById('tx-payment').value,
        memo: document.getElementById('tx-memo').value.trim(),
        receiptImage: modalReceiptImage
      };
      if (id) {
        const tx = state.transactions.find(t => t.id === id);
        if (tx) Object.assign(tx, payload);
        showToast('更新しました');
      } else {
        state.transactions.push({ id: uid('tx'), source: 'manual', ...payload });
        showToast(modalTxType === 'income' ? '収入を記録しました' : '支出を記録しました');
      }
      saveState(); closeTxModal(); renderHeader();
      if (currentTab === 'overview') renderOverview();
      if (currentTab === 'history') renderHistory();
    });

    // Tooltip & responsive redraw
    const dailyCanvas = document.getElementById('daily-chart-canvas');
    const tip = document.getElementById('daily-chart-tooltip');
    dailyCanvas.addEventListener('mousemove', e => {
      const r = dailyCanvas.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      const hit = chartBarRects.find(b => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
      if (!hit) { tip.classList.add('hidden'); return; }
      tip.innerHTML = `<strong class="tabular-nums">${currentMonth}月${hit.day}日</strong><div class="tabular-nums">支出: ${formatYen(hit.val)}</div>`;
      tip.classList.remove('hidden');
      tip.style.left = `${Math.min(r.width - 110, Math.max(4, mx - 40))}px`;
      tip.style.top = '4px';
    });
    dailyCanvas.addEventListener('mouseleave', () => tip.classList.add('hidden'));
    window.addEventListener('resize', () => {
      if (currentTab === 'overview') renderOverview();
    });
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (currentTab === 'overview') renderOverview();
      });
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !document.getElementById('tx-modal').classList.contains('hidden')) closeTxModal();
    });
  }

  // Register Service Worker for PWA offline support
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Boot & handle shortcut deep links (?tab=scanner / ?add=1)
  populateSelects();
  document.getElementById('scan-date').value = todayStr();
  renderScanItems();
  bindEvents();

  const params = new URLSearchParams(location.search);
  const startTab = params.get('tab');
  if (startTab && ['overview', 'scanner', 'history', 'settings'].includes(startTab)) {
    switchTab(startTab);
  } else {
    switchTab('overview');
  }
  if (params.get('add') === '1') {
    openTxModal();
  }
})();
