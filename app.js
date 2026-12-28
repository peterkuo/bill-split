'use strict';

(() => {
  const SCHEMA_VERSION = 1;
  const STORAGE_LANG = 'bill-split.language';
  const STORAGE_STATE = 'bill-split.state.v1';
  const STORAGE_PREFS = 'bill-split.prefs.v1';
  const IS_BETA = true;

  const el = id => document.getElementById(id);

  // Global error escape hatch
  function showFatal(msg) {
    const bar = el('fatalBar');
    const txt = el('fatalMsg');
    if (bar && txt) {
      txt.textContent = msg || 'Unexpected error occurred.';
      bar.hidden = false;
    }
  }
  window.addEventListener('error', e => showFatal(e.message));
  window.addEventListener('unhandledrejection', e => showFatal(String(e.reason || 'Error')));

  // Safe storage wrapper
  function safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, val); return true; } catch { return false; }
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch {}
  }

  // UI Strings (Beta: full zh-TW + en; kit shell uses 18-language locales.js)
  const uiStrings = {
    en: {
      appTitle: 'Bill Split',
      modeItemized: 'Itemized Split',
      modeMulti: 'Multi-Payer',
      titlePlaceholder: 'Dinner title (optional)',
      loadDemo: 'Sample',
      membersLabel: 'Members',
      payerHint: 'Tap ★ to set main payer',
      addMemberPh: 'Add member…',
      addMemberBtn: '+ Add',
      itemsTitle: 'Order Sheet',
      itemNamePh: 'Item (optional)',
      pricePh: 'Price',
      addItemBtn: 'Add',
      multiTitle: 'Shared Payments',
      paymentDescPh: 'Note (optional)',
      extrasTitle: 'Fees & Rounding',
      serviceLabel: 'Service',
      svcPreDiscount: 'Pre-disc',
      svcPostDiscount: 'Post-disc',
      svcTreatLabel: 'Service treater',
      svcTreatNone: 'Split normally',
      adjustLabel: 'Fee / Disc',
      adjDiscount: 'Disc −',
      adjFee: 'Fee +',
      splitProportional: 'Proportional',
      splitEqual: 'Equal',
      roundLabel: 'Rounding',
      round1: '$1',
      round5: 'Up $5',
      round10: 'Up $10',
      goodwillTitle: 'Goodwill Adjustment',
      goodwillSub: 'Treat · Soften',
      goodwillIntro: 'Let friends quietly treat the table or soften their share without awkwardness.',
      startPassPlay: 'Pass Phone Privately (Table Mode)',
      shortfallLabel: 'If pool short',
      shortfallRevert: 'Keep original',
      shortfallPartial: 'Partial match',
      capLabel: 'Soften cap',
      capNone: 'No cap',
      hostRecordTitle: 'Host Quick Record',
      gwTypeTreat: 'Treat table (+)',
      gwTypeSoften: 'Budget soften (−)',
      gwTypePool: 'Backup pool (+max)',
      gwAnonLabel: 'Anonymous',
      gwCoFundLabel: 'Need ≥2 backers',
      clearBillBtn: 'Clear bill',
      viewPublic: 'Public Receipt',
      viewHost: 'Host Check-off',
      cashEnvelopeLabel: 'Cash blind-envelope note (verify total only)',
      includePayNoteLabel: 'Include local payment note',
      savePng: 'Save Receipt PNG',
      copySummary: 'Copy Summary',
      savePngShort: 'Receipt PNG',
      copySummaryShort: 'Copy',
      passModalTitle: 'Private Table Check-in',
      passCoverHint: 'Make sure nobody is peeking, then tap below.',
      passSkip: 'Skip this person',
      choiceOrig: 'Original share',
      choiceSoft10: 'Soften −10%',
      choiceSoft20: 'Soften −20%',
      choiceSoft30: 'Soften −30%',
      choicePool100: 'Backup +100',
      choicePool200: 'Backup +200',
      choiceTreat: 'Treat table…',
      choiceCustom: 'Custom…',
      pinOptionalLabel: 'Optional 2-shape unlock key (for viewing your private slip)',
      pinClear: 'Clear',
      passSealNext: 'Seal & Hand Over',
      privateSlipTitle: 'Personal Slip',
      copyPrivateSlip: 'Copy Personal Slip',
      currencyLabel: 'Currency',
      payNoteLabel: 'Local payment note (Bank / LINE Pay)',
      payNotePh: 'e.g. Bank 812 / 2001-xxxx · LINE Pay',
      payNotePrivacy: 'Stored only on this device. Never sent in URLs or analytics.',
      guideHowTitle: 'Quick Guide',
      guideStep1: 'Itemized Split vs Multi-Payer: switch modes anytime while sharing the same member list. Tap ★ on a member to choose who paid.',
      guideStep2: 'Goodwill Adjustment: claim a dish to treat the table, or use Pass Phone Privately so anyone can quietly soften their share or offer backup support.',
      guideStep3: 'Fairness & Face-Saving: unused backup pledges silently vanish; if anonymous adjustments apply, public receipts hide per-person totals while displaying a zero-error balance stamp.',
      guidePrivacyNote: 'Honest privacy note: when transferring to one host, the host still sees incoming bank transfers. Use Cash Blind-Envelope mode if you prefer total anonymity.',
      moreApps: 'More apps by TaiOne ↗',
      shareToolBtn: 'Share this tool',
      copiedToolLink: 'Tool link copied.',
      renameTitle: 'Rename Member',
      cancelBtn: 'Cancel',
      saveBtn: 'Save',
      emptyReceiptLine: 'No items yet',
      undo: 'Undo',
      fatalReset: 'Reset & Reload',
      emptyItems: 'Add dishes or prices below, or tap Sample to preview.',
      emptyPayments: 'Add who paid for what below to get minimal transfers.',
      allToggle: 'All',
      treatBtn: 'Treat',
      treatedBy: name => `${name} treats`,
      defaultItem: n => `Item #${n}`,
      defaultPayment: n => `Expense #${n}`,
      defaultMembers: ['Me', 'B', 'C'],
      sampleTitle: 'Friday Izakaya',
      sampleMembers: ['Me', 'Alex', 'Sam', 'Jo'],
      sampleItems: [
        { name: 'Beef Ramen', price: 240, sharersIdx: [1] },
        { name: 'Shared Platter', price: 480, sharersIdx: [0, 1, 2, 3] },
        { name: 'Sake Carafe', price: 320, sharersIdx: [0, 2, 3], treaterIdx: 0 }
      ],
      subtotal: 'Subtotal',
      serviceFee: pct => `Service (${pct}%)`,
      discountLine: 'Discount',
      deliveryFeeLine: 'Extra fee',
      grandTotal: 'Grand Total',
      namedTreatLine: name => `${name} treats`,
      anonTreatLine: 'Anonymous table treat',
      goodwillAppliedLine: 'Table goodwill adjustment applied',
      roundingNote: amt => `Rounding diff (${amt}) absorbed by payer`,
      balanceStamp: (total, modeText) => `Balanced ${total} = ${total} · Diff $0 · ${modeText}`,
      modePass: 'Private Table Check-in',
      modeHost: 'Host Record',
      modeStandard: 'Standard Split',
      faceProtectMsg: 'Anonymous adjustment active. Individual shares are hidden here to protect privacy—tap your name below to view your own slip.',
      cashEnvelopeHint: 'Cash blind-envelope: place your private amount into the envelope; verify grand total only.',
      payTo: (from, to) => `${from} → ${to}`,
      selfShare: name => `${name} (self)`,
      hostMaskTap: 'Tap to verify',
      handToPrompt: name => `Hand phone to 【 ${name} 】`,
      iAmReveal: name => `I am ${name}, open`,
      baseEst: amt => `Est. ${amt}`,
      capNotice: pct => `Soften cap: up to ${pct}% of your share (exceeding requires named request or host setting).`,
      capUnlimited: 'No soften cap active.',
      passComplete: 'Private table check-in completed.',
      unlockPrompt: name => `Enter ${name}'s 2-shape key`,
      unlockWrong: 'Key does not match. Try again.',
      slipOriginal: 'Original share',
      slipGoodwill: 'Goodwill adjustment',
      slipRounding: 'Rounding diff',
      slipFinal: 'Your final amount',
      slipTransferTo: name => `Pay to: ${name}`,
      slipYouCollect: 'You are the main payer',
      copiedSummary: 'Summary copied for group chat.',
      copiedSlip: name => `${name}'s personal slip copied.`,
      copyFailed: 'Copy failed — please select text manually.',
      pngSaved: 'Receipt PNG ready.',
      billCleared: 'Bill cleared.',
      stale: 'Bill changed in another tab. Check the updated bill and retry.',
      notSaved: 'Not saved. Check browser storage before closing.',
      oneTab: 'This browser cannot coordinate saves. Use one tab only.',
      restored: 'Restored.',
      demoLoaded: 'Sample dinner loaded.',
      minMembers: 'Keep at least 2 members.',
      maxMembers: 'Maximum 12 members.',
      invalidAmount: 'Enter a valid amount greater than 0.',
      needItemsFirst: 'Add at least one item or expense first.',
      peopleCount: n => `${n} ppl`,
      renamePrompt: 'Rename member:',
      gwBadgeTreat: 'Treat',
      gwBadgeSoften: 'Soften',
      gwBadgePool: 'Pool',
      gwAnonTag: 'Anon',
      gwCoTag: '≥2',
      paymentNoteHead: 'Payment Info'
    },
    'zh-TW': {
      appTitle: '分帳單',
      modeItemized: '逐項分帳',
      modeMulti: '多人墊付',
      titlePlaceholder: '聚餐標題（選填，如：週五熱炒）',
      loadDemo: '載入範例',
      membersLabel: '成員',
      payerHint: '點 ★ 指定先墊錢者，點名字可改名',
      addMemberPh: '新增成員…',
      addMemberBtn: '+ 加人',
      itemsTitle: '點菜單',
      itemNamePh: '品項名（選填）',
      pricePh: '金額',
      addItemBtn: '加入',
      multiTitle: '多人墊付明細',
      paymentDescPh: '項目說明（選填）',
      extrasTitle: '附加費用與湊整',
      serviceLabel: '服務費',
      svcPreDiscount: '折前加計',
      svcPostDiscount: '折後加計',
      svcTreatLabel: '服務費請客',
      svcTreatNone: '正常分攤',
      adjustLabel: '折扣／運費',
      adjDiscount: '折扣 −',
      adjFee: '運費 +',
      splitProportional: '按比例',
      splitEqual: '均攤',
      roundLabel: '零頭湊整',
      round1: '1 元',
      round5: '進位 5 元',
      round10: '進位 10 元',
      goodwillTitle: '心意調節',
      goodwillSub: '請客加碼 · 預算微調',
      goodwillIntro: '想大方請客，或手頭緊想低調少出一點？不傷和氣、不當冤大頭。',
      startPassPlay: '同桌傳手機私密表態（Pass & Play）',
      shortfallLabel: '補貼不足時',
      shortfallRevert: '未湊齊照原價',
      shortfallPartial: '部分成立',
      capLabel: '微調上限',
      capNone: '不限',
      hostRecordTitle: '主揪快速代錄（私訊代填）',
      gwTypeTreat: '請客加碼（扣總帳）',
      gwTypeSoften: '預算微調（少出）',
      gwTypePool: '願補貼上限（有人微調才用）',
      gwAnonLabel: '匿名',
      gwCoFundLabel: '至少 2 人願補才生效',
      clearBillBtn: '清空帳單',
      viewPublic: '大家看的公開版',
      viewHost: '主揪核銷遮罩',
      cashEnvelopeLabel: '現金盲袋結算提示（僅核對總額，連主揪不對人）',
      includePayNoteLabel: '附帶本機收款備註',
      savePng: '存收據圖',
      copySummary: '複製明細',
      savePngShort: '存收據圖',
      copySummaryShort: '複製明細',
      passModalTitle: '同桌私密表態',
      passCoverHint: '確認周圍沒人看再點下方開啟，所有人的畫面與步驟完全相同。',
      passSkip: '略過這一位',
      choiceOrig: '照原價分攤',
      choiceSoft10: '微調 −10%',
      choiceSoft20: '微調 −20%',
      choiceSoft30: '微調 −30%',
      choicePool100: '願補上限 +100',
      choicePool200: '願補上限 +200',
      choiceTreat: '我要請客…',
      choiceCustom: '自訂金額…',
      pinOptionalLabel: '選填 2 格圖騰暗號（稍後解鎖自己的私密明細，防旁人偷看）',
      pinClear: '清除',
      passSealNext: '封存並交給下一位',
      privateSlipTitle: '個人私密明細',
      copyPrivateSlip: '複製個人明細',
      currencyLabel: '幣別符號',
      payNoteLabel: '本機收款備註（銀行代碼帳號／LINE Pay）',
      payNotePh: '例：台新 812 / 2001-xxxx · LINE Pay',
      payNotePrivacy: '僅保存在這台裝置本機，絕不寫入網址或傳送任何統計。',
      guideHowTitle: '快速上手',
      guideStep1: '逐項分帳／多人墊付：共用同一組名單隨時切換；點成員旁的 ★ 指定墊錢的人，點品項上的「請客」可由金主一鍵認領該道菜。',
      guideStep2: '心意調節（請客／微調）：點「傳手機私密表態」可同桌等步盲按，消除秒數破功；未用到的願補額度會靜默歸零不曝光。',
      guideStep3: '防冤大頭與護面子：可設 30% 微調上限與「至少 2 人願補才生效」；含匿名項目時公開版自動隱藏逐人實付並印出零誤差平帳章。',
      guidePrivacyNote: '誠實隱私說明：單一主揪收轉帳時，主揪核對銀行入帳仍會看見實匯金額；若想徹底匿名，可改用「現金盲袋結算」只驗總額。',
      moreApps: '查看 TaiOne 的其他應用程式 ↗',
      shareToolBtn: '分享這個工具',
      copiedToolLink: '已複製工具連結。',
      renameTitle: '修改成員名稱',
      cancelBtn: '取消',
      saveBtn: '儲存',
      emptyReceiptLine: '尚未新增項目',
      undo: '復原',
      fatalReset: '重設並重載',
      emptyItems: '在下方輸入品項金額，或點上方「載入範例」立即體驗。',
      emptyPayments: '在下方新增「誰先墊了多少錢」，立刻算出最少轉帳路徑。',
      allToggle: '全選',
      treatBtn: '請客',
      treatedBy: name => `${name} 請客`,
      defaultItem: n => `品項 #${n}`,
      defaultPayment: n => `墊付 #${n}`,
      defaultMembers: ['我', 'B', 'C'],
      sampleTitle: '週五熱炒聚餐',
      sampleMembers: ['我', '阿華', '小明', '小美'],
      sampleItems: [
        { name: '牛肉炒麵', price: 240, sharersIdx: [2] },
        { name: '綜合生魚片拼盤', price: 480, sharersIdx: [0, 1, 2, 3] },
        { name: '金牌啤酒兩手', price: 320, sharersIdx: [0, 1, 3], treaterIdx: 1 }
      ],
      subtotal: '餐點小計',
      serviceFee: pct => `服務費 (${pct}%)`,
      discountLine: '折扣折讓',
      deliveryFeeLine: '外送／附加費',
      grandTotal: '帳單總計',
      namedTreatLine: name => `${name} 心意加碼`,
      anonTreatLine: '匿名好心人請客',
      goodwillAppliedLine: '本桌心意折抵已套用',
      roundingNote: amt => `零頭尾差 (${amt}) 由墊付者調整，不虧錢`,
      balanceStamp: (total, modeText) => `平帳驗證：實收 ${total} ＝ 總帳 ${total} · 差額 0 · ${modeText}`,
      modePass: '本人傳機表態',
      modeHost: '主揪代錄',
      modeStandard: '標準分帳',
      faceProtectMsg: '含匿名心意調節，已開啟面子保護：公開收據不顯示逐人實付金額，請點下方自己名字查看專屬金額。',
      cashEnvelopeHint: '現金盲袋結算：請各自依私密金額將現金投入公袋，僅核對總額。',
      payTo: (from, to) => `${from} → ${to}`,
      selfShare: name => `${name}（自付）`,
      hostMaskTap: '點此核對',
      handToPrompt: name => `請將手機交給【 ${name} 】`,
      iAmReveal: name => `我是 ${name}，打開畫面`,
      baseEst: amt => `原估 ${amt}`,
      capNotice: pct => `微調上限：最多減少個人帳額 ${pct}%（超額建議具名或由主揪調整）。`,
      capUnlimited: '目前未設定微調上限。',
      passComplete: '已完成全桌私密表態！',
      unlockPrompt: name => `請輸入 ${name} 的 2 格圖騰暗號`,
      unlockWrong: '暗號不符，請再試一次。',
      slipOriginal: '原本應付',
      slipGoodwill: '本桌心意調節',
      slipRounding: '零頭調整',
      slipFinal: '你本次實付',
      slipTransferTo: name => `轉給：${name}`,
      slipYouCollect: '你是先墊錢的主揪',
      copiedSummary: '已複製 LINE 群組對帳明細。',
      copiedSlip: name => `已複製 ${name} 的個人私密明細。`,
      copyFailed: '複製失敗，請手動選取文字。',
      pngSaved: '已產出收據 PNG 圖卡。',
      billCleared: '已清空帳單。',
      stale: '其他分頁已變更帳單，請核對最新內容再試。',
      notSaved: '未儲存，請先檢查瀏覽器儲存空間再關閉。',
      oneTab: '瀏覽器不支援多頁協調，請只使用一個分頁。',
      restored: '已復原剛才的帳單。',
      demoLoaded: '已載入聚餐範例。',
      minMembers: '至少需要 2 位成員。',
      maxMembers: '最多支援 12 位成員。',
      invalidAmount: '請輸入大於 0 的正確金額。',
      needItemsFirst: '請先新增至少一筆品項或墊付金額。',
      peopleCount: n => `${n} 人`,
      renamePrompt: '修改成員名稱：',
      gwBadgeTreat: '請客',
      gwBadgeSoften: '微調',
      gwBadgePool: '願補',
      gwAnonTag: '匿名',
      gwCoTag: '≥2人',
      paymentNoteHead: '收款資訊'
    }
  };

  let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  langChoice ||= matchLanguage(safeGet(STORAGE_LANG));

  function activeLangCode() {
    return langChoice || detectLanguage(navigator.languages, navigator.language);
  }
  function T() {
    const code = activeLangCode();
    return code === 'zh-TW' ? uiStrings['zh-TW'] : uiStrings.en;
  }

  // Preferences (local-only, never put in URL)
  let prefs = { currency: '$', paymentNote: '' };
  try {
    const savedPrefs = JSON.parse(safeGet(STORAGE_PREFS) || 'null');
    if (savedPrefs && typeof savedPrefs === 'object') {
      if (typeof savedPrefs.currency === 'string') prefs.currency = savedPrefs.currency;
      if (typeof savedPrefs.paymentNote === 'string') prefs.paymentNote = savedPrefs.paymentNote;
    }
  } catch {}
  function savePrefs() {
    safeSet(STORAGE_PREFS, JSON.stringify(prefs));
  }

  let uidSeq = 1;
  const tabId = crypto.getRandomValues(new Uint32Array(2)).join('-');
  const nextId = prefix => `${prefix}_${Date.now().toString(36)}_${tabId}_${uidSeq++}`;

  function createDefaultState() {
    const names = T().defaultMembers;
    const members = names.map((name, i) => ({ id: `m${i + 1}`, name }));
    return {
      schemaVersion: SCHEMA_VERSION,
      mode: 'itemized', // 'itemized' | 'multi'
      title: '',
      members,
      payerId: members[0].id,
      items: [], // { id, name, price, sharers: [memberId], treaterId: null|memberId }
      payments: [], // { id, payerId, desc, amount, sharers: [memberId] }
      servicePct: 0,
      serviceOrder: 'pre', // 'pre' | 'post'
      serviceTreaterId: '',
      adjSign: -1, // -1 discount, +1 fee
      adjAmount: 0,
      adjSplit: 'proportional', // 'proportional' | 'equal'
      roundUnit: 1, // 1 | 5 | 10
      goodwillOpen: false,
      goodwillSource: 'host', // 'host' | 'pass'
      shortfallPolicy: 'revert', // 'revert' | 'partial'
      softenCapPct: 30, // 30 | 50 | 0 (no cap)
      goodwill: [], // { id, memberId, kind: 'treat'|'soften'|'pool', amount, anon, coFund }
      pins: {}, // memberId -> 2-char shape key (local session)
      paidMap: {}, // transferKey -> boolean
      receiptTab: 'public', // 'public' | 'host'
      cashEnvelope: false,
      includePayNote: true
    };
  }

  function loadState() {
    try {
      const raw = safeGet(STORAGE_STATE);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.members) || parsed.members.length < 2) {
        return createDefaultState();
      }
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        schemaVersion: SCHEMA_VERSION,
        items: Array.isArray(parsed.items) ? parsed.items : [],
        payments: Array.isArray(parsed.payments) ? parsed.payments : [],
        goodwill: Array.isArray(parsed.goodwill) ? parsed.goodwill : [],
        pins: parsed.pins && typeof parsed.pins === 'object' ? parsed.pins : {},
        paidMap: parsed.paidMap && typeof parsed.paidMap === 'object' ? parsed.paidMap : {}
      };
    } catch {
      return createDefaultState();
    }
  }

  let state = loadState();
  let undoSnapshot = null;
  let revealedHostIds = new Set();

  // Merge just the changes since this tab's last action. Never write back
  // untouched rows from a stale bill, even after a deletion in another tab.
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  let baseline = structuredClone(state);
  let pending = 0;
  let unsaved = false;

  function mergeBill(before, after, current, replace) {
    if (same(before, current)) return after;
    // Member removal affects sharing, payment and goodwill references.
    if (replace || !same(before.members, after.members) || !same(before.members, current.members)) return null;
    for (const key of Object.keys(after)) {
      if (same(before[key], after[key])) continue;
      if (!['items', 'payments', 'goodwill'].includes(key)) {
        if (!same(before[key], current[key]) && !same(current[key], after[key])) return null;
        current[key] = after[key];
        continue;
      }
      const old = new Map(before[key].map(row => [row.id, row]));
      const fresh = new Map(current[key].map(row => [row.id, row]));
      const changed = new Map(after[key].map(row => [row.id, row]));
      for (const [id, row] of old) {
        if (same(changed.get(id), row)) continue;
        if (!same(fresh.get(id), row)) return null;
        if (changed.has(id)) fresh.set(id, changed.get(id));
        else fresh.delete(id);
      }
      for (const [id, row] of changed) {
        if (old.has(id)) continue;
        if (fresh.has(id)) return null;
        fresh.set(id, row);
      }
      current[key] = [...fresh.values()];
    }
    return current;
  }

  function refreshBill() {
    if (pending || unsaved) return;
    const latest = loadState();
    if (same(latest, state)) return;
    state = latest;
    baseline = structuredClone(state);
    revealedHostIds.clear();
    renderAll();
  }

  function saveState(replace = false) {
    const before = baseline;
    const after = structuredClone(state);
    baseline = after;
    pending++;
    const commit = async () => {
      const merged = mergeBill(before, after, loadState(), replace);
      if (!merged) {
        showToast(T().stale);
        return;
      }
      if (!safeSet(STORAGE_STATE, JSON.stringify(merged))) throw new Error('Not saved');
      unsaved = false;
      // Allow queued storage events to reach the next lock holder.
      await new Promise(resolve => setTimeout(resolve, 25));
    };
    const request = navigator.locks ? navigator.locks.request(STORAGE_STATE, commit) : commit();
    return request.catch(() => {
      unsaved = true;
      baseline = loadState();
      showToast(T().notSaved);
    }).finally(() => {
      pending--;
      refreshBill();
    });
  }

  window.addEventListener('storage', event => {
    if (event.key === STORAGE_STATE || event.key === null) refreshBill();
  });

  // Expose work-in-progress guard for site.js
  window.isBillEmpty = () => state.items.length === 0 && state.payments.length === 0;

  // Format currency cleanly
  function fmt(n) {
    const rounded = Math.round(Number(n) || 0);
    const sign = rounded < 0 ? '−' : '';
    return `${sign}${prefs.currency}${Math.abs(rounded).toLocaleString('en-US')}`;
  }
  function fmtPlain(n) {
    const rounded = Math.round(Number(n) || 0);
    const sign = rounded < 0 ? '-' : '';
    return `${sign}${prefs.currency}${Math.abs(rounded).toLocaleString('en-US')}`;
  }

  // Toast with optional Undo (R098 + R099)
  let toastTimer = 0;
  function showToast(message, opts = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const undoBtn = el('toastUndo');
    if (!toast || !txt) return;
    clearTimeout(toastTimer);
    txt.textContent = String(message ?? '');
    if (opts.onUndo && undoBtn) {
      undoBtn.hidden = false;
      undoBtn.onclick = () => {
        clearTimeout(toastTimer);
        hideToast();
        opts.onUndo();
      };
    } else if (undoBtn) {
      undoBtn.hidden = true;
      undoBtn.onclick = null;
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(hideToast, opts.durationMs || (opts.onUndo ? 4200 : 1800));
  }
  function hideToast() {
    const toast = el('toast');
    if (!toast) return;
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }

  // Core Settlement Engine (zero-drift, conservation guaranteed)
  function computeSettlement() {
    const members = state.members;
    const mIds = members.map(m => m.id);
    const byId = Object.fromEntries(members.map(m => [m.id, m]));
    if (!byId[state.payerId]) state.payerId = mIds[0];

    const baseShare = Object.fromEntries(mIds.map(id => [id, 0]));
    const paidOut = Object.fromEntries(mIds.map(id => [id, 0]));
    let subtotal = 0;
    let serviceAmt = 0;
    let adjAmt = 0;
    let grandTotal = 0;

    if (state.mode === 'itemized') {
      const nonTreatedBase = Object.fromEntries(mIds.map(id => [id, 0]));
      for (const item of state.items) {
        const price = Math.max(0, Number(item.price) || 0);
        if (price <= 0) continue;
        subtotal += price;
        if (item.treaterId && byId[item.treaterId]) {
          baseShare[item.treaterId] += price;
        } else {
          const validSharers = (item.sharers || []).filter(id => byId[id]);
          const targets = validSharers.length ? validSharers : mIds;
          const each = price / targets.length;
          for (const id of targets) {
            baseShare[id] += each;
            nonTreatedBase[id] += each;
          }
        }
      }

      const rawAdj = (Number(state.adjAmount) || 0) * (state.adjSign < 0 ? -1 : 1);
      const svcPct = Math.max(0, Number(state.servicePct) || 0);
      if (state.serviceOrder === 'post') {
        const afterAdj = Math.max(0, subtotal + rawAdj);
        serviceAmt = afterAdj * (svcPct / 100);
      } else {
        serviceAmt = subtotal * (svcPct / 100);
      }
      adjAmt = rawAdj;
      grandTotal = Math.max(0, Math.round(subtotal + serviceAmt + adjAmt));

      // Allocate service fee
      if (serviceAmt > 0) {
        if (state.serviceTreaterId && byId[state.serviceTreaterId]) {
          baseShare[state.serviceTreaterId] += serviceAmt;
        } else if (subtotal > 0) {
          for (const id of mIds) {
            baseShare[id] += serviceAmt * (baseShare[id] / subtotal);
          }
        } else {
          for (const id of mIds) baseShare[id] += serviceAmt / mIds.length;
        }
      }

      // Allocate discount / delivery fee
      if (adjAmt !== 0) {
        const weightSum = mIds.reduce((s, id) => s + baseShare[id], 0);
        if (state.adjSplit === 'proportional' && weightSum > 0) {
          for (const id of mIds) {
            baseShare[id] += adjAmt * (baseShare[id] / weightSum);
          }
        } else {
          for (const id of mIds) baseShare[id] += adjAmt / mIds.length;
        }
      }

      paidOut[state.payerId] = grandTotal;
    } else {
      // Multi-Payer mode
      for (const p of state.payments) {
        const amt = Math.max(0, Number(p.amount) || 0);
        if (amt <= 0) continue;
        subtotal += amt;
        const pid = byId[p.payerId] ? p.payerId : state.payerId;
        paidOut[pid] += amt;
        const validSharers = (p.sharers || []).filter(id => byId[id]);
        const targets = validSharers.length ? validSharers : mIds;
        const each = amt / targets.length;
        for (const id of targets) baseShare[id] += each;
      }
      const rawAdj = (Number(state.adjAmount) || 0) * (state.adjSign < 0 ? -1 : 1);
      adjAmt = rawAdj;
      grandTotal = Math.max(0, Math.round(subtotal + adjAmt));
      if (adjAmt !== 0) {
        const weightSum = mIds.reduce((s, id) => s + baseShare[id], 0);
        if (state.adjSplit === 'proportional' && weightSum > 0) {
          for (const id of mIds) baseShare[id] += adjAmt * (baseShare[id] / weightSum);
        } else {
          for (const id of mIds) baseShare[id] += adjAmt / mIds.length;
        }
        paidOut[state.payerId] += adjAmt;
      }
    }

    // Ensure non-negative base shares and normalize to exact grandTotal
    for (const id of mIds) baseShare[id] = Math.max(0, baseShare[id]);
    const preGwSum = mIds.reduce((s, id) => s + baseShare[id], 0);
    if (preGwSum > 0 && grandTotal > 0) {
      const ratio = grandTotal / preGwSum;
      for (const id of mIds) baseShare[id] *= ratio;
    }

    // Goodwill Adjustment Engine
    const gwDelta = Object.fromEntries(mIds.map(id => [id, 0]));
    const namedTreats = [];
    let anonTreatTotal = 0;
    let hasAnonSoftenOrPool = false;
    let goodwillApplied = false;

    const validGw = state.goodwill.filter(g => byId[g.memberId] && Number(g.amount) > 0);

    // Step 1: Direct treats (請客加碼)
    for (const g of validGw) {
      if (g.kind !== 'treat') continue;
      const amt = Math.min(grandTotal, Number(g.amount));
      if (amt <= 0) continue;
      goodwillApplied = true;
      if (g.anon) anonTreatTotal += amt;
      else namedTreats.push({ name: byId[g.memberId].name, amount: amt });

      // Treater pays +amt, others (or everyone) get reduced proportionally/equally
      const others = mIds.filter(id => id !== g.memberId);
      if (others.length > 0) {
        const otherSum = others.reduce((s, id) => s + Math.max(0, baseShare[id] + gwDelta[id]), 0);
        let reducedTotal = 0;
        for (const id of others) {
          const share = otherSum > 0
            ? amt * (Math.max(0, baseShare[id] + gwDelta[id]) / otherSum)
            : amt / others.length;
          const actualRed = Math.min(Math.max(0, baseShare[id] + gwDelta[id]), share);
          gwDelta[id] -= actualRed;
          reducedTotal += actualRed;
        }
        gwDelta[g.memberId] += reducedTotal;
      }
    }

    // Step 2: Budget soften requests & Backup pool matching
    const softenReqs = [];
    for (const g of validGw) {
      if (g.kind !== 'soften') continue;
      const cur = Math.max(0, baseShare[g.memberId] + gwDelta[g.memberId]);
      const cap = state.softenCapPct > 0 ? cur * (state.softenCapPct / 100) : cur;
      const req = Math.min(Number(g.amount), cap);
      if (req > 0) softenReqs.push({ ...g, req });
    }

    const rawPools = validGw.filter(g => g.kind === 'pool');
    const activeBackerCount = new Set(rawPools.map(p => p.memberId)).size;
    const eligiblePools = rawPools.filter(p => !(p.coFund && activeBackerCount < 2));

    const totalSoftenReq = softenReqs.reduce((s, r) => s + r.req, 0);
    const totalPoolCap = eligiblePools.reduce((s, p) => s + Number(p.amount), 0);

    if (totalSoftenReq > 0 && totalPoolCap > 0) {
      const canMatch = totalPoolCap >= totalSoftenReq || state.shortfallPolicy === 'partial';
      if (canMatch) {
        const matchedTotal = Math.min(totalSoftenReq, totalPoolCap);
        goodwillApplied = true;
        // Distribute reduction to requesters
        for (const r of softenReqs) {
          const grant = matchedTotal * (r.req / totalSoftenReq);
          gwDelta[r.memberId] -= grant;
          if (r.anon) hasAnonSoftenOrPool = true;
        }
        // Charge backers proportionally ONLY up to matchedTotal (unused pool evaporates silently!)
        for (const p of eligiblePools) {
          const charge = matchedTotal * (Number(p.amount) / totalPoolCap);
          gwDelta[p.memberId] += charge;
          if (p.anon) hasAnonSoftenOrPool = true;
        }
      }
    }

    // Step 3: Rounding with payer protection (exact integer sum === grandTotal)
    const exactFinal = Object.fromEntries(mIds.map(id => [id, Math.max(0, baseShare[id] + gwDelta[id])]));
    const finalPayable = {};
    const unit = state.roundUnit || 1;
    let nonPayerSum = 0;
    const payerId = state.payerId;

    for (const id of mIds) {
      if (id === payerId) continue;
      const raw = exactFinal[id];
      const rounded = unit > 1 ? Math.ceil(raw / unit) * unit : Math.round(raw);
      finalPayable[id] = rounded;
      nonPayerSum += rounded;
    }
    finalPayable[payerId] = Math.max(0, grandTotal - nonPayerSum);
    // If non-payers rounded up beyond grandTotal (rare edge case), trim from largest non-payer
    if (nonPayerSum > grandTotal) {
      let excess = nonPayerSum - grandTotal;
      const sortedOthers = mIds.filter(id => id !== payerId).sort((a, b) => finalPayable[b] - finalPayable[a]);
      for (const id of sortedOthers) {
        if (excess <= 0) break;
        const cut = Math.min(finalPayable[id], excess);
        finalPayable[id] -= cut;
        excess -= cut;
      }
      finalPayable[payerId] = 0;
    }

    const roundingDiff = Math.round(finalPayable[payerId] - exactFinal[payerId]);
    const actualSum = mIds.reduce((s, id) => s + finalPayable[id], 0);

    // Step 4: Transfers (Itemized = everyone -> payer; Multi-payer = min cash flow)
    const transfers = [];
    if (state.mode === 'itemized') {
      for (const id of mIds) {
        if (id === payerId) continue;
        if (finalPayable[id] > 0) {
          transfers.push({
            key: `${id}->${payerId}`,
            fromId: id,
            toId: payerId,
            amount: finalPayable[id]
          });
        }
      }
    } else {
      // Normalize paidOut to integer sum === grandTotal
      const intPaid = {};
      let paidSum = 0;
      for (const id of mIds) {
        intPaid[id] = Math.round(paidOut[id]);
        paidSum += intPaid[id];
      }
      intPaid[payerId] += (grandTotal - paidSum);

      const debtors = [];
      const creditors = [];
      for (const id of mIds) {
        const net = intPaid[id] - finalPayable[id];
        if (net < 0) debtors.push({ id, amt: -net });
        else if (net > 0) creditors.push({ id, amt: net });
      }
      debtors.sort((a, b) => b.amt - a.amt);
      creditors.sort((a, b) => b.amt - a.amt);
      let di = 0;
      let ci = 0;
      while (di < debtors.length && ci < creditors.length) {
        const d = debtors[di];
        const c = creditors[ci];
        const xfer = Math.min(d.amt, c.amt);
        if (xfer > 0) {
          transfers.push({
            key: `${d.id}->${c.id}`,
            fromId: d.id,
            toId: c.id,
            amount: xfer
          });
        }
        d.amt -= xfer;
        c.amt -= xfer;
        if (d.amt <= 0) di++;
        if (c.amt <= 0) ci++;
      }
    }

    return {
      subtotal: Math.round(subtotal),
      serviceAmt: Math.round(serviceAmt),
      adjAmt: Math.round(adjAmt),
      grandTotal,
      actualSum,
      baseShare,
      gwDelta,
      finalPayable,
      roundingDiff,
      namedTreats,
      anonTreatTotal: Math.round(anonTreatTotal),
      goodwillApplied,
      faceProtected: hasAnonSoftenOrPool,
      transfers
    };
  }

  // Translation & UI Sync
  function applyTranslations() {
    const code = activeLangCode();
    const kit = messages[code] || messages.en;
    const t = T();
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    document.title = t.appTitle;

    const langSelect = el('language');
    if (langSelect && langSelect.options.length > 0) {
      langSelect.options[0].textContent = kit.auto;
      langSelect.value = langChoice || 'auto';
      langSelect.setAttribute('aria-label', kit.language);
    }
    el('help')?.setAttribute('aria-label', kit.help);
    el('close')?.setAttribute('aria-label', kit.close);

    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.dataset.text;
      if (kit[k] != null) node.textContent = kit[k];
    }
    for (const node of document.querySelectorAll('[data-i18n]')) {
      const k = node.dataset.i18n;
      if (typeof t[k] === 'string') node.textContent = t[k];
    }
    for (const node of document.querySelectorAll('[data-i18n-ph]')) {
      const k = node.dataset.i18nPh;
      if (typeof t[k] === 'string') node.placeholder = t[k];
    }

    const verEl = el('version');
    if (verEl) {
      const rel = typeof RELEASE === 'string' ? RELEASE : 'v001';
      verEl.textContent = IS_BETA ? `${rel} · Beta` : rel;
    }

    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'bill-split', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }

    renderAll();
  }

  // Renderers
  function renderMembers() {
    const list = el('memberList');
    const payerSel = el('paymentPayerSelect');
    const gwSel = el('gwMemberSelect');
    const svcSel = el('svcTreaterSelect');
    const t = T();
    list.innerHTML = '';

    for (const m of state.members) {
      const chip = document.createElement('div');
      chip.className = 'member-chip' + (m.id === state.payerId ? ' is-payer' : '');

      const star = document.createElement('button');
      star.type = 'button';
      star.className = 'chip-star';
      star.textContent = m.id === state.payerId ? '★' : '☆';
      star.title = t.payerHint;
      star.setAttribute('aria-label', `${m.name} payer`);
      star.onclick = () => {
        state.payerId = m.id;
        saveState();
        renderAll();
      };

      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className = 'chip-name';
      nameBtn.textContent = m.name;
      nameBtn.onclick = () => openRenameDialog(m);

      chip.append(star, nameBtn);
      if (state.members.length > 2) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'chip-del';
        del.textContent = '×';
        del.setAttribute('aria-label', `Remove ${m.name}`);
        del.onclick = () => {
          state.members = state.members.filter(x => x.id !== m.id);
          if (state.payerId === m.id) state.payerId = state.members[0].id;
          state.goodwill = state.goodwill.filter(g => g.memberId !== m.id);
          saveState();
          renderAll();
        };
        chip.append(del);
      }
      list.append(chip);
    }

    // Sync dropdowns
    const fillSelect = (sel, includeNone) => {
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = '';
      if (includeNone) sel.add(new Option(t.svcTreatNone, ''));
      for (const m of state.members) sel.add(new Option(m.name, m.id));
      if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
    };
    fillSelect(payerSel, false);
    fillSelect(gwSel, false);
    fillSelect(svcSel, true);
    if (svcSel) svcSel.value = state.serviceTreaterId || '';
  }

  function renderItems() {
    const list = el('itemList');
    const t = T();
    el('itemCountPill').textContent = String(state.items.length);
    list.innerHTML = '';
    if (!state.items.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-hint';
      empty.textContent = t.emptyItems;
      list.append(empty);
      return;
    }

    const byId = Object.fromEntries(state.members.map(m => [m.id, m]));
    state.items.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'entry-row';

      const top = document.createElement('div');
      top.className = 'entry-top';
      const title = document.createElement('span');
      title.className = 'entry-title';
      title.textContent = item.name || t.defaultItem(idx + 1);
      const price = document.createElement('span');
      price.className = 'entry-price';
      price.dir = 'ltr';
      price.textContent = fmt(item.price);
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'entry-del';
      del.textContent = '×';
      del.setAttribute('aria-label', 'Delete');
      del.onclick = () => {
        state.items = state.items.filter(x => x.id !== item.id);
        saveState();
        renderAll();
      };
      top.append(title, price, del);

      const bar = document.createElement('div');
      bar.className = 'sharer-bar';
      const activeSet = new Set(item.sharers && item.sharers.length ? item.sharers : state.members.map(m => m.id));
      const allOn = state.members.every(m => activeSet.has(m.id));

      if (!item.treaterId) {
        for (const m of state.members) {
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'sharer-pill' + (activeSet.has(m.id) ? ' is-on' : '');
          pill.textContent = m.name;
          pill.onclick = () => {
            if (activeSet.has(m.id)) {
              if (activeSet.size > 1) activeSet.delete(m.id);
            } else {
              activeSet.add(m.id);
            }
            item.sharers = [...activeSet];
            saveState();
            renderAll();
          };
          bar.append(pill);
        }
        const allBtn = document.createElement('button');
        allBtn.type = 'button';
        allBtn.className = 'sharer-pill' + (allOn ? ' is-on' : '');
        allBtn.textContent = t.allToggle;
        allBtn.onclick = () => {
          item.sharers = allOn ? [state.payerId] : state.members.map(m => m.id);
          saveState();
          renderAll();
        };
        bar.append(allBtn);
      }

      // One-tap dish treat claim (Generous Host UX)
      const treatBtn = document.createElement('button');
      treatBtn.type = 'button';
      const treater = item.treaterId && byId[item.treaterId];
      treatBtn.className = 'treat-tag-btn' + (treater ? ' is-treated' : '');
      treatBtn.textContent = treater ? t.treatedBy(treater.name) : t.treatBtn;
      treatBtn.onclick = () => {
        const order = ['', ...state.members.map(m => m.id)];
        const curIdx = order.indexOf(item.treaterId || '');
        item.treaterId = order[(curIdx + 1) % order.length];
        saveState();
        renderAll();
      };
      bar.append(treatBtn);

      row.append(top, bar);
      list.append(row);
    });
  }

  function renderPayments() {
    const list = el('paymentList');
    const t = T();
    el('paymentCountPill').textContent = String(state.payments.length);
    list.innerHTML = '';
    if (!state.payments.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-hint';
      empty.textContent = t.emptyPayments;
      list.append(empty);
      return;
    }

    const byId = Object.fromEntries(state.members.map(m => [m.id, m]));
    state.payments.forEach((p, idx) => {
      const row = document.createElement('div');
      row.className = 'entry-row';

      const top = document.createElement('div');
      top.className = 'entry-top';
      const payerName = byId[p.payerId]?.name || state.members[0].name;
      const title = document.createElement('span');
      title.className = 'entry-title';
      title.textContent = `${payerName} · ${p.desc || t.defaultPayment(idx + 1)}`;
      const price = document.createElement('span');
      price.className = 'entry-price';
      price.dir = 'ltr';
      price.textContent = fmt(p.amount);
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'entry-del';
      del.textContent = '×';
      del.setAttribute('aria-label', 'Delete');
      del.onclick = () => {
        state.payments = state.payments.filter(x => x.id !== p.id);
        saveState();
        renderAll();
      };
      top.append(title, price, del);

      const bar = document.createElement('div');
      bar.className = 'sharer-bar';
      const activeSet = new Set(p.sharers && p.sharers.length ? p.sharers : state.members.map(m => m.id));
      for (const m of state.members) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'sharer-pill' + (activeSet.has(m.id) ? ' is-on' : '');
        pill.textContent = m.name;
        pill.onclick = () => {
          if (activeSet.has(m.id)) {
            if (activeSet.size > 1) activeSet.delete(m.id);
          } else {
            activeSet.add(m.id);
          }
          p.sharers = [...activeSet];
          saveState();
          renderAll();
        };
        bar.append(pill);
      }

      row.append(top, bar);
      list.append(row);
    });
  }

  function renderRulesAndGoodwill() {
    const t = T();
    const isItemized = state.mode === 'itemized';
    el('modeItemized').classList.toggle('is-active', isItemized);
    el('modeItemized').setAttribute('aria-selected', String(isItemized));
    el('modeMulti').classList.toggle('is-active', !isItemized);
    el('modeMulti').setAttribute('aria-selected', String(!isItemized));
    el('itemizedPanel').hidden = !isItemized;
    el('multiPanel').hidden = isItemized;
    el('serviceRow').hidden = !isItemized;
    el('serviceTreatRow').hidden = !isItemized || state.servicePct <= 0;

    el('billTitle').value = state.title;
    el('svc0').classList.toggle('is-active', state.servicePct === 0);
    el('svc10').classList.toggle('is-active', state.servicePct === 10);
    el('svcCustom').value = (state.servicePct !== 0 && state.servicePct !== 10) ? String(state.servicePct) : '';
    el('svcOrderBtn').textContent = state.serviceOrder === 'pre' ? t.svcPreDiscount : t.svcPostDiscount;
    el('adjSignBtn').textContent = state.adjSign < 0 ? t.adjDiscount : t.adjFee;
    el('adjAmountInput').value = state.adjAmount ? String(state.adjAmount) : '';
    el('adjSplitBtn').textContent = state.adjSplit === 'proportional' ? t.splitProportional : t.splitEqual;

    el('round1').classList.toggle('is-active', state.roundUnit === 1);
    el('round5').classList.toggle('is-active', state.roundUnit === 5);
    el('round10').classList.toggle('is-active', state.roundUnit === 10);

    // Goodwill panel
    el('goodwillToggle').setAttribute('aria-expanded', String(state.goodwillOpen));
    el('goodwillBody').hidden = !state.goodwillOpen;
    const badge = el('goodwillBadge');
    badge.hidden = state.goodwill.length === 0;
    badge.textContent = String(state.goodwill.length);

    el('shortfallRevert').classList.toggle('is-active', state.shortfallPolicy === 'revert');
    el('shortfallPartial').classList.toggle('is-active', state.shortfallPolicy === 'partial');
    el('cap30').classList.toggle('is-active', state.softenCapPct === 30);
    el('cap50').classList.toggle('is-active', state.softenCapPct === 50);
    el('capNone').classList.toggle('is-active', state.softenCapPct === 0);

    const gwList = el('goodwillList');
    gwList.innerHTML = '';
    const byId = Object.fromEntries(state.members.map(m => [m.id, m]));
    for (const g of state.goodwill) {
      // If entered via Pass & Play and anonymous, mask details in the list so nobody sees it!
      const isHiddenPass = state.goodwillSource === 'pass' && g.anon;
      const row = document.createElement('div');
      row.className = 'gw-item';
      const label = document.createElement('span');
      if (isHiddenPass) {
        label.textContent = `${t.gwAnonTag} · ${t.goodwillTitle}`;
      } else {
        const who = byId[g.memberId]?.name || '?';
        const kindTxt = g.kind === 'treat' ? t.gwBadgeTreat : g.kind === 'soften' ? t.gwBadgeSoften : t.gwBadgePool;
        const tags = [g.anon ? t.gwAnonTag : '', g.coFund ? t.gwCoTag : ''].filter(Boolean).join(' · ');
        label.textContent = `${who} · ${kindTxt} ${fmt(g.amount)}${tags ? ` (${tags})` : ''}`;
      }
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'entry-del';
      del.textContent = '×';
      del.setAttribute('aria-label', 'Remove adjustment');
      del.onclick = () => {
        state.goodwill = state.goodwill.filter(x => x.id !== g.id);
        saveState();
        renderAll();
      };
      row.append(label, del);
      gwList.append(row);
    }
  }

  function makeReceiptLine(label, amt, cls = '') {
    const div = document.createElement('div');
    div.className = 'r-line' + (cls ? ' ' + cls : '');
    const l = document.createElement('span');
    l.className = 'r-line-label';
    l.textContent = label;
    const r = document.createElement('span');
    r.className = 'r-line-amt';
    r.dir = 'ltr';
    r.textContent = amt;
    div.append(l, r);
    return div;
  }

  function renderReceipt(calc) {
    const t = T();
    const byId = Object.fromEntries(state.members.map(m => [m.id, m]));
    const today = new Date().toISOString().slice(0, 10).replaceAll('-', '/');

    el('receiptTitle').textContent = state.title.trim() || t.appTitle;
    el('receiptMeta').textContent = `${today} · ${t.peopleCount(state.members.length)}`;
    el('mobileTotalAmt').textContent = fmt(calc.grandTotal);
    el('mobileTotalSub').textContent = t.peopleCount(state.members.length);

    // View tabs appear when face-protection is active
    const viewTabs = el('receiptViewTabs');
    viewTabs.hidden = !calc.faceProtected;
    if (!calc.faceProtected) state.receiptTab = 'public';
    el('viewPublicBtn').classList.toggle('is-active', state.receiptTab === 'public');
    el('viewHostBtn').classList.toggle('is-active', state.receiptTab === 'host');

    // Lines
    const lines = el('receiptLines');
    lines.innerHTML = '';
    if (state.mode === 'itemized') {
      state.items.forEach((item, idx) => {
        const treater = item.treaterId && byId[item.treaterId];
        const name = item.name || t.defaultItem(idx + 1);
        const label = treater ? `${name} (${t.treatedBy(treater.name)})` : name;
        lines.append(makeReceiptLine(label, fmt(item.price), treater ? 'is-accent' : ''));
      });
    } else {
      state.payments.forEach((p, idx) => {
        const who = byId[p.payerId]?.name || state.members[0].name;
        const label = `${who} · ${p.desc || t.defaultPayment(idx + 1)}`;
        lines.append(makeReceiptLine(label, fmt(p.amount)));
      });
    }
    if (!lines.children.length) {
      lines.append(makeReceiptLine(t.emptyReceiptLine, '—', 'is-soft'));
    }

    // Totals
    const totals = el('receiptTotals');
    totals.innerHTML = '';
    totals.append(makeReceiptLine(t.subtotal, fmt(calc.subtotal), 'is-soft'));
    if (state.mode === 'itemized' && state.servicePct > 0) {
      const svcTreater = state.serviceTreaterId && byId[state.serviceTreaterId];
      const svcLbl = svcTreater
        ? `${t.serviceFee(state.servicePct)} (${t.treatedBy(svcTreater.name)})`
        : t.serviceFee(state.servicePct);
      totals.append(makeReceiptLine(svcLbl, `+${fmt(calc.serviceAmt)}`, svcTreater ? 'is-accent' : 'is-soft'));
    }
    if (calc.adjAmt !== 0) {
      const lbl = calc.adjAmt < 0 ? t.discountLine : t.deliveryFeeLine;
      totals.append(makeReceiptLine(lbl, calc.adjAmt < 0 ? fmt(calc.adjAmt) : `+${fmt(calc.adjAmt)}`, 'is-soft'));
    }
    for (const nt of calc.namedTreats) {
      totals.append(makeReceiptLine(t.namedTreatLine(nt.name), fmt(-nt.amount), 'is-accent'));
    }
    if (calc.anonTreatTotal > 0) {
      totals.append(makeReceiptLine(t.anonTreatLine, fmt(-calc.anonTreatTotal), 'is-accent'));
    }
    if (calc.faceProtected) {
      totals.append(makeReceiptLine(t.goodwillAppliedLine, '✓', 'is-accent'));
    }
    totals.append(makeReceiptLine(t.grandTotal, fmt(calc.grandTotal), 'is-strong'));
    if (calc.roundingDiff !== 0) {
      const diffStr = calc.roundingDiff > 0 ? `+${fmt(calc.roundingDiff)}` : fmt(calc.roundingDiff);
      totals.append(makeReceiptLine(t.roundingNote(diffStr), '', 'is-soft'));
    }

    // Balance Stamp (AA Advocate + Host transparency)
    const stamp = el('balanceStamp');
    if (calc.grandTotal > 0) {
      const modeText = calc.goodwillApplied
        ? (state.goodwillSource === 'pass' ? t.modePass : t.modeHost)
        : t.modeStandard;
      stamp.textContent = t.balanceStamp(fmt(calc.actualSum), modeText);
      stamp.hidden = false;
    } else {
      stamp.hidden = true;
    }

    // Settlement Area
    const settle = el('settlementArea');
    settle.innerHTML = '';
    el('cashEnvelopeRow').hidden = !calc.faceProtected;
    el('cashEnvelopeCheck').checked = state.cashEnvelope;

    const hasPayNote = Boolean(prefs.paymentNote && prefs.paymentNote.trim());
    el('payNoteToggleRow').hidden = !hasPayNote;
    el('includePayNoteCheck').checked = state.includePayNote;

    if (calc.faceProtected && state.receiptTab === 'public') {
      const box = document.createElement('div');
      box.className = 'private-notice';
      box.textContent = state.cashEnvelope ? t.cashEnvelopeHint : t.faceProtectMsg;

      const grid = document.createElement('div');
      grid.className = 'slip-btn-grid';
      for (const m of state.members) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slip-member-btn';
        b.textContent = state.pins[m.id] ? `${m.name} · ••` : m.name;
        b.onclick = () => openPrivateSlip(m.id, calc);
        grid.append(b);
      }
      box.append(grid);
      settle.append(box);
    } else if (calc.faceProtected && state.receiptTab === 'host') {
      // Host Check-off masked rows (click individual row to reveal)
      for (const tr of calc.transfers) {
        const fromName = byId[tr.fromId]?.name || '?';
        const toName = byId[tr.toId]?.name || '?';
        const row = document.createElement('div');
        row.className = 'settle-row' + (state.paidMap[tr.key] ? ' is-paid' : '');

        const lbl = document.createElement('label');
        lbl.className = 'settle-check';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(state.paidMap[tr.key]);
        cb.onchange = () => {
          state.paidMap[tr.key] = cb.checked;
          saveState();
          renderReceipt(computeSettlement());
        };
        const span = document.createElement('span');
        span.textContent = t.payTo(fromName, toName);
        lbl.append(cb, span);

        const maskBtn = document.createElement('button');
        maskBtn.type = 'button';
        maskBtn.className = 'masked-amt';
        const isShown = revealedHostIds.has(tr.key);
        maskBtn.textContent = isShown ? fmt(tr.amount) : t.hostMaskTap;
        maskBtn.onclick = () => {
          if (revealedHostIds.has(tr.key)) revealedHostIds.delete(tr.key);
          else revealedHostIds.add(tr.key);
          renderReceipt(computeSettlement());
        };
        row.append(lbl, maskBtn);
        settle.append(row);
      }
    } else {
      // Normal public settlement list
      for (const tr of calc.transfers) {
        const fromName = byId[tr.fromId]?.name || '?';
        const toName = byId[tr.toId]?.name || '?';
        const row = document.createElement('div');
        row.className = 'settle-row' + (state.paidMap[tr.key] ? ' is-paid' : '');

        const lbl = document.createElement('label');
        lbl.className = 'settle-check';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(state.paidMap[tr.key]);
        cb.onchange = () => {
          state.paidMap[tr.key] = cb.checked;
          saveState();
          renderReceipt(computeSettlement());
        };
        const span = document.createElement('span');
        span.textContent = t.payTo(fromName, toName);
        lbl.append(cb, span);

        const amt = document.createElement('span');
        amt.className = 'r-line-amt';
        amt.dir = 'ltr';
        amt.textContent = fmt(tr.amount);

        row.append(lbl, amt);
        settle.append(row);
      }
      if (state.mode === 'itemized' && calc.grandTotal > 0) {
        const payerName = byId[state.payerId]?.name || '';
        settle.append(makeReceiptLine(t.selfShare(payerName), fmt(calc.finalPayable[state.payerId]), 'is-soft'));
      }
    }
  }

  function renderAll() {
    renderMembers();
    renderItems();
    renderPayments();
    renderRulesAndGoodwill();
    renderReceipt(computeSettlement());
  }

  // Build LINE-friendly plain text summary (strictly respects Face-Protection!)
  function buildSummaryText(calc) {
    const t = T();
    const byId = Object.fromEntries(state.members.map(m => [m.id, m]));
    const today = new Date().toISOString().slice(0, 10).replaceAll('-', '/');
    const title = state.title.trim() || t.appTitle;
    const out = [];
    out.push(`【${title}】 ${today} · ${t.peopleCount(state.members.length)}`);
    out.push('--------------------');

    if (state.mode === 'itemized') {
      state.items.forEach((item, idx) => {
        const treater = item.treaterId && byId[item.treaterId];
        const name = item.name || t.defaultItem(idx + 1);
        const tag = treater ? ` (${t.treatedBy(treater.name)})` : '';
        out.push(`- ${name}${tag}: ${fmtPlain(item.price)}`);
      });
    } else {
      state.payments.forEach((p, idx) => {
        const who = byId[p.payerId]?.name || state.members[0].name;
        out.push(`- ${who} · ${p.desc || t.defaultPayment(idx + 1)}: ${fmtPlain(p.amount)}`);
      });
    }

    if (state.mode === 'itemized' && state.servicePct > 0) {
      out.push(`${t.serviceFee(state.servicePct)}: +${fmtPlain(calc.serviceAmt)}`);
    }
    if (calc.adjAmt !== 0) {
      out.push(`${calc.adjAmt < 0 ? t.discountLine : t.deliveryFeeLine}: ${calc.adjAmt < 0 ? fmtPlain(calc.adjAmt) : '+' + fmtPlain(calc.adjAmt)}`);
    }
    for (const nt of calc.namedTreats) {
      out.push(`${t.namedTreatLine(nt.name)}: ${fmtPlain(-nt.amount)}`);
    }
    if (calc.anonTreatTotal > 0) {
      out.push(`${t.anonTreatLine}: ${fmtPlain(-calc.anonTreatTotal)}`);
    }
    out.push('--------------------');
    out.push(`${t.grandTotal}: ${fmtPlain(calc.grandTotal)}`);

    if (calc.faceProtected) {
      out.push(t.goodwillAppliedLine);
      out.push(state.cashEnvelope ? t.cashEnvelopeHint : t.faceProtectMsg);
    } else {
      for (const tr of calc.transfers) {
        const fromName = byId[tr.fromId]?.name || '?';
        const toName = byId[tr.toId]?.name || '?';
        out.push(`${t.payTo(fromName, toName)}: ${fmtPlain(tr.amount)}`);
      }
      if (state.mode === 'itemized' && calc.grandTotal > 0) {
        out.push(`${t.selfShare(byId[state.payerId]?.name || '')}: ${fmtPlain(calc.finalPayable[state.payerId])}`);
      }
    }

    if (calc.grandTotal > 0) {
      const modeText = calc.goodwillApplied
        ? (state.goodwillSource === 'pass' ? t.modePass : t.modeHost)
        : t.modeStandard;
      out.push(t.balanceStamp(fmtPlain(calc.actualSum), modeText));
    }

    if (state.includePayNote && prefs.paymentNote.trim()) {
      out.push('--------------------');
      out.push(`${t.paymentNoteHead}: ${prefs.paymentNote.trim()}`);
    }
    return out.join('\n');
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.append(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg);
    } catch {
      showToast(T().copyFailed);
    }
  }

  // Thermal Receipt PNG Exporter (pure Canvas 2D, 2x HiDPI, zero external assets)
  async function exportReceiptPng() {
    const calc = computeSettlement();
    const t = T();
    const byId = Object.fromEntries(state.members.map(m => [m.id, m]));
    const today = new Date().toISOString().slice(0, 10).replaceAll('-', '/');
    const title = state.title.trim() || t.appTitle;

    const rows = [];
    if (state.mode === 'itemized') {
      state.items.forEach((item, idx) => {
        const treater = item.treaterId && byId[item.treaterId];
        const name = item.name || t.defaultItem(idx + 1);
        rows.push({
          l: treater ? `${name} (${t.treatedBy(treater.name)})` : name,
          r: fmtPlain(item.price),
          accent: Boolean(treater)
        });
      });
    } else {
      state.payments.forEach((p, idx) => {
        const who = byId[p.payerId]?.name || state.members[0].name;
        rows.push({ l: `${who} · ${p.desc || t.defaultPayment(idx + 1)}`, r: fmtPlain(p.amount) });
      });
    }
    rows.push({ rule: true });
    rows.push({ l: t.subtotal, r: fmtPlain(calc.subtotal), soft: true });
    if (state.mode === 'itemized' && state.servicePct > 0) {
      rows.push({ l: t.serviceFee(state.servicePct), r: `+${fmtPlain(calc.serviceAmt)}`, soft: true });
    }
    if (calc.adjAmt !== 0) {
      rows.push({
        l: calc.adjAmt < 0 ? t.discountLine : t.deliveryFeeLine,
        r: calc.adjAmt < 0 ? fmtPlain(calc.adjAmt) : `+${fmtPlain(calc.adjAmt)}`,
        soft: true
      });
    }
    for (const nt of calc.namedTreats) {
      rows.push({ l: t.namedTreatLine(nt.name), r: fmtPlain(-nt.amount), accent: true });
    }
    if (calc.anonTreatTotal > 0) {
      rows.push({ l: t.anonTreatLine, r: fmtPlain(-calc.anonTreatTotal), accent: true });
    }
    rows.push({ l: t.grandTotal, r: fmtPlain(calc.grandTotal), strong: true });
    rows.push({ rule: true });

    if (calc.faceProtected) {
      rows.push({ l: t.goodwillAppliedLine, r: '✓', accent: true });
      rows.push({ note: state.cashEnvelope ? t.cashEnvelopeHint : t.faceProtectMsg });
    } else {
      for (const tr of calc.transfers) {
        rows.push({
          l: t.payTo(byId[tr.fromId]?.name || '?', byId[tr.toId]?.name || '?'),
          r: fmtPlain(tr.amount),
          strong: true
        });
      }
      if (state.mode === 'itemized' && calc.grandTotal > 0) {
        rows.push({ l: t.selfShare(byId[state.payerId]?.name || ''), r: fmtPlain(calc.finalPayable[state.payerId]), soft: true });
      }
    }

    if (state.includePayNote && prefs.paymentNote.trim()) {
      rows.push({ rule: true });
      rows.push({ note: `${t.paymentNoteHead}: ${prefs.paymentNote.trim()}` });
    }

    const W = 720;
    const padX = 56;
    const lineH = 38;
    const H = Math.max(480, 220 + rows.length * lineH + 90);
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Warm desk background
    ctx.fillStyle = '#f4f2ee';
    ctx.fillRect(0, 0, W, H);

    // Receipt sheet with serrated top & bottom
    const left = 36;
    const right = W - 36;
    const top = 32;
    const bottom = H - 32;
    const teeth = 24;
    const toothW = (right - left) / teeth;

    ctx.fillStyle = '#fcfaf7';
    ctx.beginPath();
    ctx.moveTo(left, top + 10);
    for (let i = 0; i < teeth; i++) {
      ctx.lineTo(left + (i + 0.5) * toothW, top);
      ctx.lineTo(left + (i + 1) * toothW, top + 10);
    }
    ctx.lineTo(right, bottom - 10);
    for (let i = teeth; i > 0; i--) {
      ctx.lineTo(left + (i - 0.5) * toothW, bottom);
      ctx.lineTo(left + (i - 1) * toothW, bottom - 10);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e2dcd2';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Header
    ctx.fillStyle = '#23201d';
    ctx.font = '700 32px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, W / 2, top + 64);

    ctx.fillStyle = '#635c54';
    ctx.font = '500 20px system-ui, sans-serif';
    ctx.fillText(`${today} · ${t.peopleCount(state.members.length)}`, W / 2, top + 98);

    let y = top + 136;
    const drawDash = yy => {
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = '#c8c0b4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, yy);
      ctx.lineTo(W - padX, yy);
      ctx.stroke();
      ctx.restore();
    };
    drawDash(y);
    y += 34;

    for (const row of rows) {
      if (row.rule) {
        drawDash(y - 12);
        y += 22;
        continue;
      }
      if (row.note) {
        ctx.fillStyle = '#635c54';
        ctx.font = '500 19px system-ui, sans-serif';
        ctx.textAlign = 'left';
        const txt = row.note.length > 36 ? row.note.slice(0, 36) + '…' : row.note;
        ctx.fillText(txt, padX, y);
        y += lineH;
        continue;
      }
      ctx.fillStyle = row.accent ? '#1e5b66' : row.soft ? '#635c54' : '#23201d';
      ctx.font = row.strong ? '700 26px system-ui, sans-serif' : '500 22px system-ui, sans-serif';
      ctx.textAlign = 'left';
      const maxL = row.l.length > 26 ? row.l.slice(0, 26) + '…' : row.l;
      ctx.fillText(maxL, padX, y);
      ctx.textAlign = 'right';
      ctx.fillText(row.r || '', W - padX, y);
      y += lineH;
    }

    // Footer stamp
    if (calc.grandTotal > 0) {
      const modeText = calc.goodwillApplied
        ? (state.goodwillSource === 'pass' ? t.modePass : t.modeHost)
        : t.modeStandard;
      ctx.fillStyle = '#1e5b66';
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.balanceStamp(fmtPlain(calc.actualSum), modeText), W / 2, bottom - 34);
    }

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return;
    const fileName = `bill-split-${today.replaceAll('/', '')}.png`;
    if (navigator.canShare && typeof File !== 'undefined') {
      const file = new File([blob], fileName, { type: 'image/png' });
      try {
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title });
          showToast(t.pngSaved);
          return;
        }
      } catch {}
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(t.pngSaved);
  }

  // Pass & Play Private Table Modal Logic
  let passIdx = 0;
  let passChoice = 'none';
  let passPin = '';
  let passDraftEntries = [];
  let passDraftPins = {};

  function openPassPlay() {
    const calc = computeSettlement();
    if (calc.grandTotal <= 0) {
      showToast(T().needItemsFirst);
      return;
    }
    passIdx = 0;
    passDraftEntries = [];
    passDraftPins = {};
    showPassCover();
    el('passDialog').showModal();
  }

  function showPassCover() {
    const t = T();
    const m = state.members[passIdx];
    el('passProgress').textContent = `${passIdx + 1} / ${state.members.length}`;
    el('passHandTo').textContent = t.handToPrompt(m.name);
    el('passRevealBtn').textContent = t.iAmReveal(m.name);
    el('passCover').hidden = false;
    el('passFormStage').hidden = true;
  }

  function showPassForm() {
    const t = T();
    const m = state.members[passIdx];
    const calc = computeSettlement();
    const base = Math.round(calc.baseShare[m.id] || 0);
    el('passCurrentName').textContent = m.name;
    el('passCurrentBase').textContent = t.baseEst(fmt(base));
    passChoice = 'none';
    passPin = '';
    el('pinPreview').textContent = '··';
    el('passCustomAmt').value = '';
    el('passAnonCheck').checked = true;
    el('passCoFundCheck').checked = false;
    el('passCapNote').textContent = state.softenCapPct > 0 ? t.capNotice(state.softenCapPct) : t.capUnlimited;
    syncPassChoiceUI();
    el('passCover').hidden = true;
    el('passFormStage').hidden = false;
  }

  function syncPassChoiceUI() {
    for (const btn of el('passChoiceGrid').querySelectorAll('.choice-btn')) {
      btn.classList.toggle('is-active', btn.dataset.choice === passChoice);
    }
    const needCustom = passChoice === 'treat' || passChoice === 'custom';
    el('passCustomBox').hidden = !needCustom;
    if (passChoice === 'treat') el('passCustomKind').value = 'treat';
    const isPool = passChoice === 'pool100' || passChoice === 'pool200' ||
      (passChoice === 'custom' && el('passCustomKind').value === 'pool');
    el('passCoFundWrap').hidden = !isPool;
  }

  function commitPassStep(skipped) {
    const m = state.members[passIdx];
    if (!skipped) {
      const calc = computeSettlement();
      const base = calc.baseShare[m.id] || 0;
      const anon = el('passAnonCheck').checked;
      const coFund = el('passCoFundCheck').checked;
      let entry = null;

      if (passChoice === 'soft10') entry = { kind: 'soften', amount: Math.round(base * 0.1) };
      else if (passChoice === 'soft20') entry = { kind: 'soften', amount: Math.round(base * 0.2) };
      else if (passChoice === 'soft30') entry = { kind: 'soften', amount: Math.round(base * 0.3) };
      else if (passChoice === 'pool100') entry = { kind: 'pool', amount: 100 };
      else if (passChoice === 'pool200') entry = { kind: 'pool', amount: 200 };
      else if (passChoice === 'treat' || passChoice === 'custom') {
        const amt = Number(el('passCustomAmt').value) || 0;
        const kind = passChoice === 'treat' ? 'treat' : el('passCustomKind').value;
        if (amt > 0) entry = { kind, amount: amt };
      }

      if (entry && entry.amount > 0) {
        passDraftEntries.push({
          id: nextId('gw'),
          memberId: m.id,
          kind: entry.kind,
          amount: entry.amount,
          anon,
          coFund: entry.kind === 'pool' ? coFund : false
        });
      }
      if (passPin.length === 2) {
        passDraftPins[m.id] = passPin;
      }
    }

    passIdx++;
    if (passIdx < state.members.length) {
      showPassCover();
    } else {
      state.goodwill = passDraftEntries;
      state.pins = passDraftPins;
      state.goodwillSource = 'pass';
      saveState();
      el('passDialog').close();
      renderAll();
      showToast(T().passComplete);
    }
  }

  // Private Personal Slip Modal Logic
  let activeSlipMemberId = '';
  let unlockAttempt = '';

  function openPrivateSlip(memberId, calc) {
    activeSlipMemberId = memberId;
    unlockAttempt = '';
    const t = T();
    const m = state.members.find(x => x.id === memberId);
    if (!m) return;
    el('slipTitle').textContent = `${m.name} · ${t.privateSlipTitle}`;
    el('slipLockError').hidden = true;

    if (state.pins[memberId]) {
      el('slipLockPrompt').textContent = t.unlockPrompt(m.name);
      el('slipLockStage').hidden = false;
      el('slipContentStage').hidden = true;
    } else {
      renderSlipContent(memberId, calc);
    }
    el('privateSlipDialog').showModal();
  }

  function renderSlipContent(memberId, calc) {
    const t = T();
    const byId = Object.fromEntries(state.members.map(m => [m.id, m]));
    const body = el('slipBody');
    body.innerHTML = '';

    const orig = Math.round(calc.baseShare[memberId] || 0);
    const delta = Math.round(calc.gwDelta[memberId] || 0);
    const finalAmt = calc.finalPayable[memberId] || 0;
    const roundAdj = finalAmt - (orig + delta);

    body.append(makeReceiptLine(t.slipOriginal, fmt(orig)));
    if (delta !== 0) {
      body.append(makeReceiptLine(t.slipGoodwill, delta > 0 ? `+${fmt(delta)}` : fmt(delta), 'is-accent'));
    }
    if (roundAdj !== 0) {
      body.append(makeReceiptLine(t.slipRounding, roundAdj > 0 ? `+${fmt(roundAdj)}` : fmt(roundAdj), 'is-soft'));
    }
    body.append(makeReceiptLine(t.slipFinal, fmt(finalAmt), 'is-strong'));

    const myTransfers = calc.transfers.filter(tr => tr.fromId === memberId);
    if (myTransfers.length) {
      for (const tr of myTransfers) {
        body.append(makeReceiptLine(t.slipTransferTo(byId[tr.toId]?.name || ''), fmt(tr.amount), 'is-soft'));
      }
    } else if (memberId === state.payerId) {
      body.append(makeReceiptLine(t.slipYouCollect, '', 'is-soft'));
    }

    if (state.includePayNote && prefs.paymentNote.trim()) {
      body.append(makeReceiptLine(t.paymentNoteHead, prefs.paymentNote.trim(), 'is-soft'));
    }

    el('slipLockStage').hidden = true;
    el('slipContentStage').hidden = false;
  }

  // Rename Member Dialog (replaces native prompt(), R143)
  let renamingMemberId = '';
  function openRenameDialog(member) {
    renamingMemberId = member.id;
    const inp = el('renameInput');
    inp.value = member.name;
    el('renameDialog').showModal();
    setTimeout(() => { inp.focus(); inp.select(); }, 0);
  }

  // Share tool helper (R053, clean public URL only)
  async function shareTool() {
    const t = T();
    const url = 'https://peterkuo.github.io/bill-split/';
    if (navigator.share) {
      try {
        await navigator.share({ title: t.appTitle, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyToClipboard(url, t.copiedToolLink);
  }

  // Event Wiring
  function wireEvents() {
    el('fatalReset').onclick = () => {
      safeRemove(STORAGE_STATE);
      state = createDefaultState();
      baseline = structuredClone(state);
      unsaved = false;
      el('fatalBar').hidden = true;
      renderAll();
    };

    // Language selector inside Help
    const langSel = el('language');
    langSel.add(new Option('', 'auto'));
    for (const [code, text] of Object.entries(messages)) {
      langSel.add(new Option(text.name, code));
    }
    langSel.onchange = () => {
      langChoice = matchLanguage(langSel.value);
      if (langChoice) safeSet(STORAGE_LANG, langChoice);
      else safeRemove(STORAGE_LANG);
      if (location.protocol !== 'file:') {
        const url = new URL(location.href);
        url.searchParams.delete('lang');
        history.replaceState(null, '', url);
      }
      applyTranslations();
    };
    window.addEventListener('languagechange', () => { if (!langChoice) applyTranslations(); });

    // Help preferences
    el('help').onclick = () => el('helpDialog').showModal();
    el('shareToolBtn').onclick = shareTool;
    el('renameCloseBtn').onclick = () => el('renameDialog').close();
    el('renameCancelBtn').onclick = () => el('renameDialog').close();
    el('renameForm').onsubmit = e => {
      e.preventDefault();
      const target = state.members.find(x => x.id === renamingMemberId);
      const next = el('renameInput').value.trim();
      if (target && next) {
        target.name = next.slice(0, 16);
        saveState();
        renderAll();
      }
      el('renameDialog').close();
    };
    el('currencySelect').value = prefs.currency;
    el('currencySelect').onchange = () => {
      prefs.currency = el('currencySelect').value;
      savePrefs();
      renderAll();
    };
    el('paymentNoteInput').value = prefs.paymentNote;
    el('paymentNoteInput').oninput = () => {
      prefs.paymentNote = el('paymentNoteInput').value;
      savePrefs();
      renderReceipt(computeSettlement());
    };

    // Mode tabs
    el('modeItemized').onclick = () => { state.mode = 'itemized'; saveState(); renderAll(); };
    el('modeMulti').onclick = () => { state.mode = 'multi'; saveState(); renderAll(); };

    // Title & Demo
    el('billTitle').oninput = () => {
      state.title = el('billTitle').value;
      saveState();
      renderReceipt(computeSettlement());
    };
    el('loadDemo').onclick = () => {
      const t = T();
      const members = t.sampleMembers.map((name, i) => ({ id: `m${i + 1}`, name }));
      state.mode = 'itemized';
      state.title = t.sampleTitle;
      state.members = members;
      state.payerId = members[0].id;
      state.items = t.sampleItems.map(s => ({
        id: nextId('it'),
        name: s.name,
        price: s.price,
        sharers: s.sharersIdx.map(i => members[i].id),
        treaterId: s.treaterIdx != null ? members[s.treaterIdx].id : ''
      }));
      state.servicePct = 10;
      state.serviceOrder = 'pre';
      state.adjSign = -1;
      state.adjAmount = 100;
      state.adjSplit = 'proportional';
      state.roundUnit = 1;
      state.goodwill = [];
      state.pins = {};
      state.paidMap = {};
      saveState(true);
      renderAll();
      showToast(t.demoLoaded);
    };

    // Add member
    el('addMemberForm').onsubmit = e => {
      e.preventDefault();
      const t = T();
      if (state.members.length >= 12) {
        showToast(t.maxMembers);
        return;
      }
      const inp = el('newMemberName');
      const name = inp.value.trim() || String.fromCharCode(65 + state.members.length);
      const id = nextId('m');
      state.members.push({ id, name: name.slice(0, 16) });
      inp.value = '';
      saveState();
      renderAll();
    };

    // Add itemized entry
    el('addItemForm').onsubmit = e => {
      e.preventDefault();
      const nameInp = el('itemNameInput');
      const priceInp = el('itemPriceInput');
      const price = Number(priceInp.value);
      if (!Number.isFinite(price) || price <= 0) {
        showToast(T().invalidAmount);
        priceInp.focus();
        return;
      }
      state.items.push({
        id: nextId('it'),
        name: nameInp.value.trim(),
        price,
        sharers: state.members.map(m => m.id),
        treaterId: ''
      });
      nameInp.value = '';
      priceInp.value = '';
      saveState();
      renderAll();
      priceInp.focus();
    };

    // Add multi-payer entry
    el('addPaymentForm').onsubmit = e => {
      e.preventDefault();
      const payerId = el('paymentPayerSelect').value || state.payerId;
      const descInp = el('paymentDescInput');
      const amtInp = el('paymentAmountInput');
      const amount = Number(amtInp.value);
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast(T().invalidAmount);
        amtInp.focus();
        return;
      }
      state.payments.push({
        id: nextId('pay'),
        payerId,
        desc: descInp.value.trim(),
        amount,
        sharers: state.members.map(m => m.id)
      });
      descInp.value = '';
      amtInp.value = '';
      saveState();
      renderAll();
      amtInp.focus();
    };

    // Service & Fees & Rounding
    el('svc0').onclick = () => { state.servicePct = 0; saveState(); renderAll(); };
    el('svc10').onclick = () => { state.servicePct = 10; saveState(); renderAll(); };
    el('svcCustom').oninput = () => {
      const v = Math.max(0, Math.min(100, Number(el('svcCustom').value) || 0));
      state.servicePct = v;
      saveState();
      renderAll();
    };
    el('svcOrderBtn').onclick = () => {
      state.serviceOrder = state.serviceOrder === 'pre' ? 'post' : 'pre';
      saveState();
      renderAll();
    };
    el('svcTreaterSelect').onchange = () => {
      state.serviceTreaterId = el('svcTreaterSelect').value;
      saveState();
      renderAll();
    };
    el('adjSignBtn').onclick = () => {
      state.adjSign = state.adjSign < 0 ? 1 : -1;
      saveState();
      renderAll();
    };
    el('adjAmountInput').oninput = () => {
      state.adjAmount = Math.max(0, Number(el('adjAmountInput').value) || 0);
      saveState();
      renderAll();
    };
    el('adjSplitBtn').onclick = () => {
      state.adjSplit = state.adjSplit === 'proportional' ? 'equal' : 'proportional';
      saveState();
      renderAll();
    };
    for (const [id, unit] of [['round1', 1], ['round5', 5], ['round10', 10]]) {
      el(id).onclick = () => { state.roundUnit = unit; saveState(); renderAll(); };
    }

    // Goodwill panel controls
    el('goodwillToggle').onclick = () => {
      state.goodwillOpen = !state.goodwillOpen;
      saveState();
      renderRulesAndGoodwill();
    };
    el('startPassPlay').onclick = openPassPlay;
    el('shortfallRevert').onclick = () => { state.shortfallPolicy = 'revert'; saveState(); renderAll(); };
    el('shortfallPartial').onclick = () => { state.shortfallPolicy = 'partial'; saveState(); renderAll(); };
    el('cap30').onclick = () => { state.softenCapPct = 30; saveState(); renderAll(); };
    el('cap50').onclick = () => { state.softenCapPct = 50; saveState(); renderAll(); };
    el('capNone').onclick = () => { state.softenCapPct = 0; saveState(); renderAll(); };

    el('gwTypeSelect').onchange = () => {
      el('gwCoFundWrap').hidden = el('gwTypeSelect').value !== 'pool';
    };
    el('hostAdjustForm').onsubmit = e => {
      e.preventDefault();
      const amount = Number(el('gwAmountInput').value);
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast(T().invalidAmount);
        return;
      }
      state.goodwill.push({
        id: nextId('gw'),
        memberId: el('gwMemberSelect').value || state.members[0].id,
        kind: el('gwTypeSelect').value,
        amount,
        anon: el('gwAnonCheck').checked,
        coFund: el('gwTypeSelect').value === 'pool' ? el('gwCoFundCheck').checked : false
      });
      state.goodwillSource = 'host';
      el('gwAmountInput').value = '';
      saveState();
      renderAll();
    };

    // Receipt view tabs & toggles
    el('viewPublicBtn').onclick = () => { state.receiptTab = 'public'; renderReceipt(computeSettlement()); };
    el('viewHostBtn').onclick = () => {
      state.receiptTab = 'host';
      revealedHostIds.clear();
      renderReceipt(computeSettlement());
    };
    el('cashEnvelopeCheck').onchange = () => {
      state.cashEnvelope = el('cashEnvelopeCheck').checked;
      saveState();
      renderReceipt(computeSettlement());
    };
    el('includePayNoteCheck').onchange = () => {
      state.includePayNote = el('includePayNoteCheck').checked;
      saveState();
    };

    // Copy & PNG Export (Desktop + Mobile)
    const doCopy = () => copyToClipboard(buildSummaryText(computeSettlement()), T().copiedSummary);
    el('copyTextDesktop').onclick = doCopy;
    el('copyTextMobile').onclick = doCopy;
    el('exportPngDesktop').onclick = exportReceiptPng;
    el('exportPngMobile').onclick = exportReceiptPng;

    // Clear bill with 4s Undo (R099)
    el('clearBillBtn').onclick = () => {
      undoSnapshot = JSON.stringify(state);
      const keepMembers = state.members;
      const keepPayer = state.payerId;
      state = createDefaultState();
      state.members = keepMembers;
      state.payerId = keepPayer;
      const cleared = structuredClone(state);
      saveState(true);
      renderAll();
      showToast(T().billCleared, {
        durationMs: 4200,
        onUndo: () => {
          if (!undoSnapshot || !same(state, cleared)) return showToast(T().stale);
          try {
            state = JSON.parse(undoSnapshot);
            saveState(true);
            renderAll();
            showToast(T().restored);
          } catch {}
        }
      });
    };

    // Pass & Play modal controls
    el('passCloseBtn').onclick = () => el('passDialog').close();
    el('passRevealBtn').onclick = showPassForm;
    el('passSkipBtn').onclick = () => commitPassStep(true);
    el('passConfirmBtn').onclick = () => commitPassStep(false);
    el('passCustomKind').onchange = syncPassChoiceUI;
    for (const id of ['choiceOrig', 'choiceSoft10', 'choiceSoft20', 'choiceSoft30', 'choicePool100', 'choicePool200', 'choiceTreat', 'choiceCustom']) {
      el(id).onclick = () => {
        passChoice = el(id).dataset.choice;
        syncPassChoiceUI();
      };
    }
    for (const id of ['shapeCircle', 'shapeTriangle', 'shapeSquare', 'shapeDiamond']) {
      el(id).onclick = () => {
        if (passPin.length >= 2) passPin = '';
        passPin += el(id).dataset.shape;
        el('pinPreview').textContent = passPin.padEnd(2, '·');
      };
    }
    el('pinClearBtn').onclick = () => {
      passPin = '';
      el('pinPreview').textContent = '··';
    };

    // Private slip modal controls
    el('slipCloseBtn').onclick = () => el('privateSlipDialog').close();
    for (const id of ['unlockCircle', 'unlockTriangle', 'unlockSquare', 'unlockDiamond']) {
      el(id).onclick = () => {
        unlockAttempt += el(id).dataset.shape;
        if (unlockAttempt.length >= 2) {
          if (unlockAttempt === state.pins[activeSlipMemberId]) {
            renderSlipContent(activeSlipMemberId, computeSettlement());
          } else {
            unlockAttempt = '';
            el('slipLockError').textContent = T().unlockWrong;
            el('slipLockError').hidden = false;
          }
        }
      };
    }
    el('copyPrivateSlipBtn').onclick = () => {
      const calc = computeSettlement();
      const t = T();
      const m = state.members.find(x => x.id === activeSlipMemberId);
      if (!m) return;
      const lines = [
        `【${state.title.trim() || t.appTitle}】 ${m.name}`,
        `${t.slipFinal}: ${fmtPlain(calc.finalPayable[m.id] || 0)}`
      ];
      if (state.includePayNote && prefs.paymentNote.trim()) {
        lines.push(`${t.paymentNoteHead}: ${prefs.paymentNote.trim()}`);
      }
      copyToClipboard(lines.join('\n'), t.copiedSlip(m.name));
    };

    // Global keyboard shortcut: ? opens Help when not focused on an input
    document.addEventListener('keydown', e => {
      if (e.key === '?' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (!el('helpDialog').open) el('helpDialog').showModal();
      }
    });
  }

  wireEvents();
  applyTranslations();
  if (!navigator.locks) showToast(T().oneTab);
})();
