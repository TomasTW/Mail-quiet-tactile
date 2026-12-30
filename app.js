/* ==========================================================================
   GMAIL QUIET — MATERIAL 3 TACTILE STUDY
   Single-surface interactive controller with spring gestures, live search,
   shared-element sliding pills, hover quick-actions, and Undo recovery.
   ========================================================================== */
(function initGmailQuiet() {
  const shell = document.getElementById('mail-quiet');
  if (!shell) return;

  const windowEl = shell.querySelector('.gq-window');
  const beforeStage = shell.querySelector('.gq-before-stage');
  const afterStage = shell.querySelector('.gq-after-stage');
  const splitViewport = shell.querySelector('[data-split-viewport]');
  const splitHandle = shell.querySelector('[data-split-handle]');
  const darkLayer = shell.querySelector('[data-theme-layer="dark"]');
  const lightLayer = shell.querySelector('[data-theme-layer="light"]');
  const appMounts = Array.from(shell.querySelectorAll('[data-gq-app]'));
  const liveRegion = document.getElementById('gq-live-status');
  const globalResetBtn = document.getElementById('gq-global-reset');
  const modeButtons = Array.from(shell.querySelectorAll('.gq-mode-btn'));
  const mobileThemeButtons = Array.from(shell.querySelectorAll('[data-mobile-theme-target]'));

  if (!windowEl || !splitViewport || appMounts.length === 0) return;

  function eachMount(fn) {
    appMounts.forEach(fn);
  }

  function getActiveMount(preferredMount) {
    if (preferredMount && appMounts.includes(preferredMount)) return preferredMount;
    const preferDark = window.innerWidth <= 767 ? state.mobileTheme === 'dark' : state.splitPct <= 0;
    const match = appMounts.find((m) => m.dataset.gqApp === (preferDark ? 'dark' : 'light'));
    return match || appMounts[0];
  }

  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SWIPE_THRESHOLD = 80;

  // Detect actual loaded variable font face before hiding crisp inline SVG fallbacks
  if (document.fonts && document.fonts.load) {
    const checkMaterialSymbols = () => {
      const loaded = Array.from(document.fonts).some(
        (face) =>
          face.family.replace(/['"]/g, '') === 'Material Symbols Rounded' &&
          face.status === 'loaded'
      );
      if (loaded) {
        document.documentElement.classList.add('has-material-symbols');
      }
    };
    document.fonts.load('400 24px "Material Symbols Rounded"').then(checkMaterialSymbols).catch(() => {});
    document.fonts.ready.then(checkMaterialSymbols).catch(() => {});
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener('loadingdone', checkMaterialSymbols);
    }
  }

  // Complete 24px Material Rounded inline SVG fallbacks
  const M3_ICONS = {
    inbox:
      '<path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M3 13h5l2 3h4l2-3h5"/>',
    inbox_fill:
      '<path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" fill="currentColor" opacity="0.16" stroke="none"/><path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M3 13h5l2 3h4l2-3h5v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="currentColor" stroke="none"/>',
    star:
      '<polygon points="12 3 14.9 8.8 21.3 9.7 16.6 14.2 17.7 20.6 12 17.6 6.3 20.6 7.4 14.2 2.7 9.7 9.1 8.8 12 3"/>',
    star_fill:
      '<polygon points="12 3 14.9 8.8 21.3 9.7 16.6 14.2 17.7 20.6 12 17.6 6.3 20.6 7.4 14.2 2.7 9.7 9.1 8.8 12 3" fill="currentColor" stroke="currentColor"/>',
    schedule:
      '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    send:
      '<path d="M21 3 14.2 21l-3.6-7.6L3 9.8 21 3Z"/><line x1="21" y1="3" x2="10.6" y2="13.4"/>',
    draft:
      '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><polyline points="14 3 14 8 19 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>',
    search:
      '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>',
    tune:
      '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2" fill="var(--md-sys-color-surface-container, #EFECE6)"/><circle cx="15" cy="12" r="2" fill="var(--md-sys-color-surface-container, #EFECE6)"/><circle cx="11" cy="17" r="2" fill="var(--md-sys-color-surface-container, #EFECE6)"/>',
    light_mode:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/>',
    dark_mode:
      '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" fill="currentColor" stroke="none"/>',
    settings:
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
    target:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    layers:
      '<polygon points="12 3 3 8 12 13 21 8 12 3"/><polyline points="3 13 12 18 21 13"/><polyline points="3 17 12 22 21 17"/>',
    info:
      '<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none"/>',
    picture_as_pdf:
      '<rect x="3" y="2.5" width="18" height="19" rx="3" fill="currentColor" stroke="none"/><text x="12" y="14.6" text-anchor="middle" font-size="6.4" font-weight="800" font-family="Arial,sans-serif" fill="#FFFFFF" stroke="none">PDF</text>',
    slideshow:
      '<rect x="2.5" y="4" width="19" height="16" rx="2.8" fill="currentColor" stroke="none"/><rect x="6" y="8" width="12" height="8" rx="1" fill="#FFFFFF" stroke="none"/>',
    table_chart:
      '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/>',
    archive:
      '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M12 11v5m0 0-2.5-2.5M12 16l2.5-2.5"/>',
    mark_email_read:
      '<path d="M4 6h16a1 1 0 0 1 1 1v5"/><path d="M3 7v10a2 2 0 0 0 2 2h7"/><polyline points="3 7 12 13 21 7"/><polyline points="15 18 17.5 20.5 22 15.5"/>',
    mark_email_unread:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/><circle cx="19" cy="6" r="2.6" fill="var(--md-sys-color-primary, #1A73E8)" stroke="none"/>',
    reply:
      '<polyline points="9 14 4 9 9 4"/><path d="M20 20v-6a5 5 0 0 0-5-5H4"/>',
    undo:
      '<polyline points="9 14 4 9 9 4"/><path d="M4 9h10a6 6 0 1 1 0 12h-2"/>',
    arrow_back:
      '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="11 18 5 12 11 6"/>',
    check:
      '<polyline points="20 6 9 17 4 12"/>',
    check_box_outline_blank:
      '<rect x="4" y="4" width="16" height="16" rx="2.5"/>',
    check_box:
      '<rect x="4" y="4" width="16" height="16" rx="2.5" fill="currentColor" stroke="currentColor"/><polyline points="8.5 12.2 11 14.8 15.8 9.2" stroke="#FFFFFF" stroke-width="2.1"/>',
    arrow_drop_down:
      '<path d="M7.5 10l4.5 4.5L16.5 10Z" fill="currentColor" stroke="none"/>',
    refresh:
      '<path d="M20 11a8 8 0 1 0 2 5.3"/><polyline points="20 5 20 11 14 11"/>',
    more_vert:
      '<circle cx="12" cy="6" r="1.65" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.65" fill="currentColor" stroke="none"/><circle cx="12" cy="18" r="1.65" fill="currentColor" stroke="none"/>',
    menu:
      '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
  };

  function icon(name, opts) {
    const filled = opts && opts.filled;
    const small = opts && opts.small;
    const svgKey = filled && M3_ICONS[`${name}_fill`] ? `${name}_fill` : name;
    const inner = M3_ICONS[svgKey] || M3_ICONS[name] || '';
    const classes = ['gq-m3-icon'];
    if (filled) classes.push('gq-m3-icon--filled');
    if (small) classes.push('gq-m3-icon--sm');
    return `<span class="${classes.join(' ')}" aria-hidden="true"><span class="material-symbols-rounded">${name}</span><svg class="gq-m3-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${inner}</svg></span>`;
  }

  const I18N = window.GMAIL_QUIET_I18N;
  if (!I18N || !I18N.en || !I18N.zh) return;

  function detectInitialLang() {
    try {
      const param = new URLSearchParams(window.location.search).get('lang');
      if (param && param.toLowerCase().startsWith('zh')) return 'zh';
    } catch (_) {
      // ignore invalid URL environments
    }
    return 'en';
  }

  const SNOOZE_DETENT_COUNT = 3;

  const NAV_ITEMS = [
    { id: 'inbox', icon: 'inbox' },
    { id: 'starred', icon: 'star' },
    { id: 'snoozed', icon: 'schedule' },
    { id: 'sent', icon: 'send' },
    { id: 'drafts', icon: 'draft' },
  ];

  const INITIAL_THREADS = [
    {
      id: 'elena-roadmap',
      sender: 'Elena Rostova',
      bucket: 'focus',
      urgent: true,
      quiet: false,
      showInFocusReceded: false,
      unread: true,
      starred: false,
      attachments: [
        { name: 'Q1_Roadmap.pdf', kind: 'pdf', icon: 'picture_as_pdf' },
        { name: 'Product Deck', kind: 'deck', icon: 'slideshow' },
      ],
    },
    {
      id: 'david-spec',
      sender: 'David Kim',
      bucket: 'focus',
      urgent: false,
      quiet: false,
      showInFocusReceded: false,
      unread: true,
      starred: false,
      attachments: [],
    },
    {
      id: 'marcus-proofs',
      sender: 'Marcus Lin',
      bucket: 'waiting',
      urgent: false,
      quiet: false,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      attachments: [
        { name: 'packaging_proof_r3.pdf', kind: 'pdf', icon: 'picture_as_pdf' },
      ],
    },
    {
      id: 'acme-billing',
      sender: 'Acme Billing',
      bucket: 'receipt',
      urgent: false,
      quiet: true,
      showInFocusReceded: true,
      unread: false,
      starred: false,
      attachments: [],
    },
    {
      id: 'apple-receipt',
      sender: 'Apple Store',
      bucket: 'receipt',
      urgent: false,
      quiet: true,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      attachments: [],
    },
    {
      id: 'fedex-delivery',
      sender: 'FedEx Delivery',
      bucket: 'other',
      urgent: false,
      quiet: true,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      attachments: [],
    },
    {
      id: 'ux-weekly',
      sender: 'UX Weekly',
      bucket: 'other',
      urgent: false,
      quiet: true,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      attachments: [],
    },
    {
      id: 'calendar-sync',
      sender: 'Team Calendar',
      bucket: 'other',
      urgent: false,
      quiet: true,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      attachments: [],
    },
  ];

  function cloneThreads() {
    return INITIAL_THREADS.map((t) => ({
      ...t,
      status: 'inbox',
      snoozedStep: null,
      replied: false,
      sentReplies: [],
    }));
  }

  const state = {
    lang: detectInitialLang(),
    view: 'after',
    splitPct: 50,
    mobileTheme: 'light',
    nav: 'inbox',
    filter: 'focus',
    searchQuery: '',
    searchFilterOpen: false,
    searchFilters: {
      unread: false,
      hasAttachments: false,
      receipts: false,
    },
    whyFocusOpen: false,
    settingsOpen: false,
    openThreadId: null,
    selectedThreadId: 'elena-roadmap',
    checkedIds: [],
    selectedFile: null,
    replyOpen: false,
    replyDraft: '',
    snoozeStep: 1, // Default: Tomorrow (0deg)
    threads: cloneThreads(),
    history: [],
    snackbar: null,
    restoredIds: [],
    legacy: {
      openThreadId: null,
      selectedIds: [],
      removedIds: [],
      history: [],
      toast: null,
      snoozeMenu: null,
    },
  };

  const DRAG_LOCK_PX = 12;
  const SNACKBAR_DURATION_MS = 10000;
  let snackbarTimer = null;
  let snackbarRemainingMs = 0;
  let snackbarStartedAt = 0;
  let snackbarPaused = false;
  let snackbarSeq = 0;
  let dialTooltipDismissed = false;
  let legacyToastTimer = null;
  let legacyToastRemainingMs = 0;
  let legacyToastStartedAt = 0;
  let legacyToastPaused = false;
  let suppressClickUntil = 0;

  function tr() {
    return I18N[state.lang] || I18N.en;
  }

  function getThreadCopy(thread, langKey) {
    const dict = I18N[langKey || state.lang] || I18N.en;
    return dict.threads[thread.id] || I18N.en.threads[thread.id];
  }

  function getByPath(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function announce(msg) {
    if (!liveRegion) return;
    liveRegion.textContent = '';
    requestAnimationFrame(() => {
      liveRegion.textContent = msg;
    });
  }

  function getThreadById(id) {
    return state.threads.find((t) => t.id === id) || null;
  }

  function hasActiveSearchFilters() {
    return Boolean(
      state.searchFilters.unread ||
      state.searchFilters.hasAttachments ||
      state.searchFilters.receipts
    );
  }

  function matchesSearchFilters(t) {
    if (state.searchFilters.unread && !t.unread) return false;
    if (state.searchFilters.hasAttachments && t.attachments.length === 0) return false;
    if (state.searchFilters.receipts && t.bucket !== 'receipt') return false;
    return true;
  }

  function matchesSearch(t) {
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) return true;
    const activeCopy = getThreadCopy(t);
    const visibleFields = [
      t.sender,
      activeCopy.subject,
      activeCopy.subline,
      ...t.attachments.map((f) => f.name),
    ];
    if (state.nav === 'sent' && t.sentReplies.length > 0) {
      visibleFields.push(t.sentReplies[t.sentReplies.length - 1].text);
    }
    const terms = q.split(/\s+/).filter(Boolean);
    return terms.every((term) => {
      const isAsciiWord = /^[a-z0-9]+$/i.test(term);
      return visibleFields.some((rawField) => {
        const field = String(rawField || '').toLowerCase();
        if (isAsciiWord) {
          return field.split(/[^a-z0-9]+/).some((tok) => tok.startsWith(term));
        }
        return field.includes(term);
      });
    });
  }

  function getFilterCount(filterName) {
    return state.threads.filter((t) => {
      if (t.status !== 'inbox') return false;
      if (filterName === 'focus') return t.bucket === 'focus';
      if (filterName === 'waiting') return t.bucket === 'waiting';
      return true;
    }).length;
  }

  function getVisibleThreads() {
    if (state.nav === 'starred') {
      return state.threads.filter((t) => t.status !== 'archived' && t.starred && matchesSearch(t) && matchesSearchFilters(t));
    }
    if (state.nav === 'snoozed') {
      return state.threads.filter((t) => t.status === 'snoozed' && matchesSearch(t) && matchesSearchFilters(t));
    }
    if (state.nav === 'sent') {
      return state.threads.filter((t) => t.replied && matchesSearch(t) && matchesSearchFilters(t));
    }
    if (state.nav === 'drafts') {
      return [];
    }
    const searchingOrFiltering = state.searchQuery.trim() !== '' || hasActiveSearchFilters();
    return state.threads.filter((t) => {
      if (t.status !== 'inbox' || !matchesSearch(t) || !matchesSearchFilters(t)) return false;
      if (searchingOrFiltering) return true;
      if (state.filter === 'focus') {
        return t.bucket === 'focus' || t.showInFocusReceded;
      }
      if (state.filter === 'waiting') return t.bucket === 'waiting';
      return true;
    });
  }

  function getCheckedVisibleThreads() {
    if (!state.checkedIds.length) return [];
    const visible = getVisibleThreads();
    return visible.filter((t) => state.checkedIds.includes(t.id));
  }

  function getActiveTarget() {
    if (state.openThreadId) return getThreadById(state.openThreadId);
    const visible = getVisibleThreads();
    const match = visible.find((t) => t.id === state.selectedThreadId);
    return match || visible[0] || null;
  }

  function hasChanges() {
    return (
      state.history.length > 0 ||
      hasActiveSearchFilters() ||
      state.checkedIds.length > 0 ||
      state.threads.some((t) => t.status !== 'inbox' || t.starred || t.replied) ||
      state.legacy.removedIds.length > 0 ||
      state.legacy.openThreadId !== null
    );
  }

  function renderShortcutsHTML() {
    return tr()
      .shortcuts.map(
        (item) => `<li class="gq-shortcut-row"><span>${escapeHtml(item.label)}</span><span class="gq-kbd">${escapeHtml(item.kbd)}</span></li>`
      )
      .join('');
  }

  // ── Mount Static Window Shell Into Both Light & Dark Layers for 100% Pixel Alignment ──
  function renderShellOnce() {
    const dict = tr();
    const gmailLogoSvg = `
      <svg class="gq-brand-logo" width="28" height="22" viewBox="0 0 28 22" fill="none" aria-hidden="true">
        <path d="M2 20V7l4.5 3.4V20H2z" fill="#4285F4"/>
        <path d="M26 20V7l-4.5 3.4V20H26z" fill="#34A853"/>
        <path d="M21.5 10.4V4.8L26 1.5V7l-4.5 3.4z" fill="#FBBC04"/>
        <path d="M6.5 10.4V4.8L14 10.5l7.5-5.7v5.6L14 16.1l-7.5-5.7z" fill="#EA4335"/>
        <path d="M2 7V1.5l4.5 3.3v5.6L2 7z" fill="#C5221F"/>
      </svg>`;

    const avatarSvg = `
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <rect width="36" height="36" fill="#D3E3FD"/>
        <circle cx="18" cy="14" r="6" fill="#5B7FA6"/>
        <path d="M7 33c1.8-6.2 6.1-9.2 11-9.2s9.2 3 11 9.2" fill="#35557B"/>
      </svg>`;

    const navHtml = NAV_ITEMS.map(
      (item) => `
      <button type="button" class="gq-nav-btn" data-action="nav" data-nav-id="${item.id}" aria-label="${escapeHtml(dict.nav[item.id])}">
        <span class="gq-nav-icon">${icon(item.icon, { filled: item.id === state.nav })}</span>
        <span class="gq-nav-label" data-nav-label="${item.id}">${escapeHtml(dict.nav[item.id])}</span>
        <span class="gq-nav-count" data-nav-count="${item.id}"></span>
      </button>`
    ).join('');

    const chipsHtml = dict.snoozeDetents
      .map(
        (d, idx) => `
      <button
        type="button"
        class="gq-snooze-chip"
        data-action="snooze-chip"
        data-snooze-idx="${idx}"
        aria-pressed="${state.snoozeStep === idx}"
        aria-label="${escapeHtml(dict.snoozeChipAria(d.label, d.until))}"
      >
        ${icon('schedule', { small: true })}
        <span data-snooze-chip-label="${idx}">${escapeHtml(d.label)}</span>
      </button>`
      )
      .join('');

    eachMount((mount) => {
      const layerKey = mount.dataset.gqApp || 'light';
      const settingsId = `gq-settings-popover-${layerKey}`;
      const whyId = `gq-why-region-${layerKey}`;

      mount.innerHTML = `
        <div class="gq-topbar">
          <div class="gq-brand">
            <span class="gq-brand-menu" aria-hidden="true">${icon('menu')}</span>
            ${gmailLogoSvg}
            <span class="gq-brand-text" data-i18n="brandName">${escapeHtml(dict.brandName)}</span>
          </div>

          <div class="gq-search-wrap" data-search-wrap>
            ${icon('search')}
            <input
              type="search"
              class="gq-search-input"
              data-search-input
              placeholder="${escapeHtml(dict.searchPlaceholder)}"
              aria-label="${escapeHtml(dict.searchPlaceholder)}"
              autocomplete="off"
            >
            <button type="button" class="gq-search-tune" data-action="toggle-search-filter" aria-expanded="false" aria-controls="gq-search-filter-popover-${layerKey}" aria-label="${escapeHtml(dict.searchTuneLabel)}" title="${escapeHtml(dict.searchTuneLabel)}">
              ${icon('tune')}
              <span class="gq-search-tune-dot" data-search-filter-dot hidden></span>
            </button>
            <div id="gq-search-filter-popover-${layerKey}" class="gq-search-filter-popover" data-search-filter-popover role="region" aria-label="${escapeHtml(dict.searchFilterTitle)}" hidden>
              <div class="gq-sf-header">
                <p class="gq-settings-title" data-sf-title>${escapeHtml(dict.searchFilterTitle)}</p>
                <button type="button" class="gq-filter-clear-btn" data-action="clear-search-filters" disabled>${escapeHtml(dict.searchFilterClear)}</button>
              </div>
              <div class="gq-sf-options" role="group" aria-label="${escapeHtml(dict.searchFilterTitle)}">
                <button type="button" class="gq-filter-opt-btn" data-action="toggle-search-filter-opt" data-filter-key="unread" aria-pressed="false">
                  <span class="gq-sf-opt-left">${icon('mark_email_unread', { small: true })}<span data-sf-label="unread">${escapeHtml(dict.searchFilters.unread)}</span></span>
                  <span class="gq-sf-check" aria-hidden="true">${icon('check', { small: true })}</span>
                </button>
                <button type="button" class="gq-filter-opt-btn" data-action="toggle-search-filter-opt" data-filter-key="hasAttachments" aria-pressed="false">
                  <span class="gq-sf-opt-left">${icon('picture_as_pdf', { small: true })}<span data-sf-label="hasAttachments">${escapeHtml(dict.searchFilters.hasAttachments)}</span></span>
                  <span class="gq-sf-check" aria-hidden="true">${icon('check', { small: true })}</span>
                </button>
                <button type="button" class="gq-filter-opt-btn" data-action="toggle-search-filter-opt" data-filter-key="receipts" aria-pressed="false">
                  <span class="gq-sf-opt-left">${icon('layers', { small: true })}<span data-sf-label="receipts">${escapeHtml(dict.searchFilters.receipts)}</span></span>
                  <span class="gq-sf-check" aria-hidden="true">${icon('check', { small: true })}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="gq-topbar-actions">
            <div class="gq-settings-wrap">
              <button type="button" class="gq-icon-circle-btn" data-action="toggle-settings" aria-expanded="false" aria-controls="${settingsId}" aria-label="${escapeHtml(dict.settingsBtnLabel)}" title="${escapeHtml(dict.settingsBtnLabel)}">
                ${icon('settings')}
              </button>
              <div id="${settingsId}" class="gq-settings-popover" data-settings-popover role="region" aria-label="${escapeHtml(dict.quickSettingsTitle)}" hidden>
                <p class="gq-settings-title" data-qs-title>${escapeHtml(dict.quickSettingsTitle)}</p>
                <div class="gq-qs-section">
                  <span class="gq-qs-label" data-qs-theme-label>${escapeHtml(dict.quickSettingsTheme)}</span>
                  <div class="gq-qs-seg" role="group" data-qs-theme-group aria-label="${escapeHtml(dict.quickSettingsTheme)}">
                    <button type="button" class="gq-qs-btn" data-action="set-split-preset" data-split-preset="light" aria-pressed="false">${escapeHtml(dict.themeOptLight)}</button>
                    <button type="button" class="gq-qs-btn" data-action="set-split-preset" data-split-preset="split" aria-pressed="true">${escapeHtml(dict.themeOptSplit)}</button>
                    <button type="button" class="gq-qs-btn" data-action="set-split-preset" data-split-preset="dark" aria-pressed="false">${escapeHtml(dict.themeOptDark)}</button>
                  </div>
                </div>
                <div class="gq-qs-section">
                  <span class="gq-qs-label" data-qs-lang-label>${escapeHtml(dict.quickSettingsLang)}</span>
                  <div class="gq-qs-seg" role="group" data-qs-lang-group aria-label="${escapeHtml(dict.quickSettingsLang)}">
                    <button type="button" class="gq-qs-btn" data-action="set-lang" data-lang-target="en" aria-pressed="${state.lang === 'en'}">${dict.langEn}</button>
                    <button type="button" class="gq-qs-btn" data-action="set-lang" data-lang-target="zh" aria-pressed="${state.lang === 'zh'}">${dict.langZh}</button>
                  </div>
                </div>
                <div class="gq-qs-divider" aria-hidden="true"></div>
                <p class="gq-settings-title" data-settings-title>${escapeHtml(dict.settingsTitle)}</p>
                <ul class="gq-shortcut-list" data-shortcut-list role="list">
                  ${renderShortcutsHTML()}
                </ul>
              </div>
            </div>

            <span class="gq-avatar" role="img" aria-label="Tomas Chen">${avatarSvg}</span>
          </div>
        </div>

        <div class="gq-workspace">
          <nav class="gq-nav-rail" data-nav-rail aria-label="${escapeHtml(dict.navAria)}" style="--nav-index: 0;">
            <span class="gq-nav-indicator" aria-hidden="true"></span>
            ${navHtml}
          </nav>

          <div class="gq-main-col">
            <div class="gq-filter-bar" data-filter-bar>
              <div class="gq-filter-group" role="group" data-filter-group aria-label="${escapeHtml(dict.filterGroupAria)}">
                <span class="gq-filter-indicator" aria-hidden="true"></span>
                <button type="button" class="gq-filter-btn" data-action="filter" data-filter-opt="focus" aria-pressed="true">
                  ${icon('target', { small: true })}
                  <span data-filter-label="focus">${escapeHtml(dict.filters.focus)}</span>
                  <span class="gq-filter-count" data-filter-count="focus">2</span>
                </button>
                <button type="button" class="gq-filter-btn" data-action="filter" data-filter-opt="all" aria-pressed="false">
                  ${icon('layers', { small: true })}
                  <span data-filter-label="all">${escapeHtml(dict.filters.all)}</span>
                  <span class="gq-filter-count" data-filter-count="all">8</span>
                </button>
                <button type="button" class="gq-filter-btn" data-action="filter" data-filter-opt="waiting" aria-pressed="false">
                  ${icon('schedule', { small: true })}
                  <span data-filter-label="waiting">${escapeHtml(dict.filters.waiting)}</span>
                  <span class="gq-filter-count" data-filter-count="waiting">1</span>
                </button>
              </div>

              <button type="button" class="gq-why-btn" data-action="toggle-why" aria-expanded="false" aria-controls="${whyId}" aria-label="${escapeHtml(dict.whyFocusAria)}">
                ${icon('info', { small: true })}
                <span data-why-label>${escapeHtml(dict.whyFocus)}</span>
              </button>
            </div>

            <div id="${whyId}" data-why-region></div>

            <div class="gq-content-slot" data-content-slot></div>

            <div class="gq-dock-zone">
              <div class="gq-snackbar-host" data-snackbar-host></div>
              <div class="gq-dock" role="toolbar" data-dock-toolbar aria-label="${escapeHtml(dict.dockAria)}">
                <div class="gq-dock-controls">
                  <button type="button" class="gq-dock-icon-btn gq-dock-icon-btn--archive" data-action="dock-archive" aria-label="${escapeHtml(dict.dock.archiveAria)}" title="${escapeHtml(dict.dock.archive)} (E)">
                    ${icon('archive')}
                    <span class="gq-dock-badge" data-archive-badge hidden></span>
                  </button>

                  <div class="gq-dial-wrap" data-dial-wrap>
                    <button type="button" class="gq-dial-btn" data-action="cycle-dial" aria-describedby="gq-dial-tip-${layerKey}" title="${escapeHtml(dict.dock.dialTooltip)}" aria-label="${escapeHtml(dict.dialLabel(dict.snoozeDetents[state.snoozeStep].full))}">
                      <span class="gq-dial-face" aria-hidden="true">
                        <svg class="gq-dial-ticks" viewBox="0 0 50 50" aria-hidden="true">
                          <circle data-dial-tick="0" cx="10.5" cy="11.5" r="2" fill="currentColor"></circle>
                          <circle data-dial-tick="1" cx="25" cy="5.5" r="2" fill="currentColor"></circle>
                          <circle data-dial-tick="2" cx="39.5" cy="11.5" r="2" fill="currentColor"></circle>
                        </svg>
                        <span class="gq-dial-knob">
                          <span class="gq-dial-needle"></span>
                        </span>
                      </span>
                      <span class="gq-dial-micro" data-dial-micro>${escapeHtml(dict.dock.dialMicro)}</span>
                    </button>
                    <div id="gq-dial-tip-${layerKey}" class="gq-dial-tooltip" role="tooltip" data-dial-tooltip>${escapeHtml(dict.dock.dialTooltip)}</div>
                  </div>

                  <div class="gq-snooze-chips" role="group" data-snooze-group aria-label="${escapeHtml(dict.snoozeGroupAria)}">
                    ${chipsHtml}
                  </div>

                  <button type="button" class="gq-dock-icon-btn gq-dock-icon-btn--star" data-action="dock-star" aria-pressed="false" aria-label="${escapeHtml(dict.dock.keepAria)}" title="${escapeHtml(dict.dock.keep)} (K)">
                    <span data-dock-star-icon>${icon('star')}</span>
                  </button>

                  <button type="button" class="gq-dock-icon-btn" data-action="dock-reply" aria-label="${escapeHtml(dict.dock.replyAria)}" title="${escapeHtml(dict.dock.reply)} (R)">
                    ${icon('reply')}
                  </button>
                </div>

                <div class="gq-dock-feedback" data-dock-feedback></div>
              </div>
            </div>
          </div>
        </div>
      `;
    });
  }

  // ── Granular In-Place Updaters (Sync Both Light & Dark Layers Pixel-for-Pixel) ──
  function getSplitPreset() {
    if (window.innerWidth <= 767) {
      return state.mobileTheme === 'dark' ? 'dark' : 'light';
    }
    if (state.splitPct >= 100) return 'light';
    if (state.splitPct <= 0) return 'dark';
    return 'split';
  }

  function updateSplitUI() {
    const dict = tr();
    const pct = Math.max(0, Math.min(100, Number(state.splitPct)));
    const rounded = Math.round(pct);
    splitViewport.style.setProperty('--split-pct', `${pct}%`);
    splitViewport.classList.toggle('is-full-dark', pct <= 0.05);
    splitViewport.classList.toggle('is-full-light', pct >= 99.95);
    windowEl.dataset.mobileTheme = state.mobileTheme;

    const isMobile = window.innerWidth <= 767;
    if (lightLayer && darkLayer) {
      if (isMobile) {
        const isDark = state.mobileTheme === 'dark';
        lightLayer.inert = isDark;
        darkLayer.inert = !isDark;
        if (isDark) {
          lightLayer.setAttribute('aria-hidden', 'true');
          darkLayer.removeAttribute('aria-hidden');
        } else {
          darkLayer.setAttribute('aria-hidden', 'true');
          lightLayer.removeAttribute('aria-hidden');
        }
      } else if (pct <= 0.05) {
        lightLayer.inert = true;
        lightLayer.setAttribute('aria-hidden', 'true');
        darkLayer.inert = false;
        darkLayer.removeAttribute('aria-hidden');
      } else if (pct >= 99.95) {
        darkLayer.inert = true;
        darkLayer.setAttribute('aria-hidden', 'true');
        lightLayer.inert = false;
        lightLayer.removeAttribute('aria-hidden');
      } else {
        // Both sides interactive during split; hide duplicate layer from screen readers
        lightLayer.inert = false;
        darkLayer.inert = false;
        lightLayer.removeAttribute('aria-hidden');
        darkLayer.setAttribute('aria-hidden', 'true');
      }
    }

    if (splitHandle) {
      splitHandle.setAttribute('aria-label', dict.splitHandleLabel);
      splitHandle.setAttribute('aria-valuenow', String(rounded));
      splitHandle.setAttribute('aria-valuetext', dict.splitHandleValue(rounded));
    }

    mobileThemeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.mobileThemeTarget === state.mobileTheme));
    });

    const activePreset = getSplitPreset();
    eachMount((mount) => {
      mount.querySelectorAll('[data-split-preset]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.splitPreset === activePreset));
      });
    });
  }

  function setSplitPct(nextPct) {
    const clamped = Math.max(0, Math.min(100, Number(nextPct)));
    state.splitPct = Math.round(clamped * 10) / 10;
    if (state.splitPct <= 0) state.mobileTheme = 'dark';
    else if (state.splitPct >= 100) state.mobileTheme = 'light';
    updateSplitUI();
  }

  function updateNavUI() {
    const dict = tr();
    windowEl.dataset.nav = state.nav;
    const idx = Math.max(0, NAV_ITEMS.findIndex((item) => item.id === state.nav));

    const starredCount = state.threads.filter((t) => t.status !== 'archived' && t.starred).length;
    const snoozedCount = state.threads.filter((t) => t.status === 'snoozed').length;
    const sentCount = state.threads.filter((t) => t.replied).length;
    const countMap = {
      inbox: '',
      starred: starredCount > 0 ? String(starredCount) : '',
      snoozed: snoozedCount > 0 ? String(snoozedCount) : '',
      sent: sentCount > 0 ? String(sentCount) : '',
      drafts: '',
    };

    eachMount((mount) => {
      const navRail = mount.querySelector('.gq-nav-rail');
      if (navRail) navRail.style.setProperty('--nav-index', String(idx));

      mount.querySelectorAll('.gq-nav-btn').forEach((btn) => {
        const id = btn.dataset.navId;
        const isActive = id === state.nav;
        if (isActive) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
        btn.setAttribute('aria-label', dict.nav[id]);
        const labelEl = btn.querySelector('[data-nav-label]');
        if (labelEl) labelEl.textContent = dict.nav[id];
        const itemMeta = NAV_ITEMS.find((n) => n.id === id);
        const iconSlot = btn.querySelector('.gq-nav-icon');
        if (iconSlot && itemMeta) {
          iconSlot.innerHTML = icon(itemMeta.icon, { filled: isActive });
        }
        const countEl = btn.querySelector('[data-nav-count]');
        if (countEl) countEl.textContent = countMap[id] || '';
      });
    });
  }

  function positionFilterIndicator() {
    eachMount((mount) => {
      const group = mount.querySelector('.gq-filter-group');
      const indicator = mount.querySelector('.gq-filter-indicator');
      const activeBtn = mount.querySelector(`.gq-filter-btn[data-filter-opt="${state.filter}"]`);
      if (!group || !indicator || !activeBtn) return;
      const x = activeBtn.offsetLeft;
      const w = activeBtn.offsetWidth;
      indicator.style.transform = `translateX(${x}px)`;
      indicator.style.width = `${w}px`;
    });
  }

  function updateFilterUI() {
    const dict = tr();
    windowEl.dataset.filter = state.filter;
    const counts = {
      focus: getFilterCount('focus'),
      all: getFilterCount('all'),
      waiting: getFilterCount('waiting'),
    };

    eachMount((mount) => {
      const filterBar = mount.querySelector('[data-filter-bar]');
      if (filterBar) {
        filterBar.hidden = state.nav !== 'inbox' || Boolean(state.openThreadId);
      }

      ['focus', 'all', 'waiting'].forEach((key) => {
        const btn = mount.querySelector(`.gq-filter-btn[data-filter-opt="${key}"]`);
        const labelEl = mount.querySelector(`[data-filter-label="${key}"]`);
        const countEl = mount.querySelector(`[data-filter-count="${key}"]`);
        if (labelEl) labelEl.textContent = dict.filters[key];
        if (btn) {
          btn.setAttribute('aria-pressed', String(state.filter === key));
          btn.setAttribute('aria-label', dict.filterCountLabel(dict.filters[key], counts[key]));
        }
        if (countEl) countEl.textContent = String(counts[key]);
      });

      const whyBtn = mount.querySelector('[data-action="toggle-why"]');
      if (whyBtn) {
        whyBtn.hidden = state.filter !== 'focus';
        whyBtn.setAttribute('aria-expanded', String(state.whyFocusOpen));
        whyBtn.setAttribute('aria-label', dict.whyFocusAria);
        const whyLabel = whyBtn.querySelector('[data-why-label]');
        if (whyLabel) whyLabel.textContent = dict.whyFocus;
      }
    });

    requestAnimationFrame(positionFilterIndicator);
  }

  function updateWhyPopover() {
    const dict = tr();
    const show = state.whyFocusOpen && state.nav === 'inbox' && state.filter === 'focus' && !state.openThreadId;
    let html = '';
    if (show) {
      const target = state.threads.find((t) => t.status === 'inbox' && t.bucket === 'focus' && getThreadCopy(t).focusReason);
      if (!target) {
        html = `
          <div class="gq-why-popover" role="region" aria-label="${escapeHtml(dict.announce.focusExplanation)}">
            <div class="gq-why-copy">
              <span class="gq-why-eyebrow">${escapeHtml(dict.whyFocus)}</span>
              <span class="gq-why-reason">${escapeHtml(dict.whyFocusEmpty)}</span>
            </div>
          </div>`;
      } else {
        const copy = getThreadCopy(target);
        html = `
          <div class="gq-why-popover" role="region" aria-label="${escapeHtml(dict.announce.focusExplanationFor(copy.subject))}">
            <div class="gq-why-copy">
              <span class="gq-why-eyebrow">${escapeHtml(dict.whyFocus)} · ${escapeHtml(target.sender)}</span>
              <span class="gq-why-reason">${escapeHtml(copy.focusReason)}</span>
            </div>
            <button type="button" class="gq-demote-btn" data-action="demote-focus" data-thread-id="${escapeHtml(target.id)}" aria-label="${escapeHtml(dict.moveOutOfFocus)}: ${escapeHtml(copy.subject)}">
              ${escapeHtml(dict.moveOutOfFocus)}
            </button>
          </div>`;
      }
    }

    eachMount((mount) => {
      const region = mount.querySelector('[data-why-region]');
      if (region) region.innerHTML = html;
    });
  }

  function updateSnoozeUI() {
    const dict = tr();
    windowEl.dataset.snoozeStep = String(state.snoozeStep);
    const detent = dict.snoozeDetents[state.snoozeStep];

    eachMount((mount) => {
      const dialBtn = mount.querySelector('[data-action="cycle-dial"]');
      if (dialBtn) {
        dialBtn.setAttribute('aria-label', dict.dialLabel(detent.full));
        dialBtn.setAttribute('title', dict.dock.dialTooltip);
        dialBtn.querySelectorAll('[data-dial-tick]').forEach((dot) => {
          dot.classList.toggle('gq-dial-tick--active', Number(dot.dataset.dialTick) === state.snoozeStep);
        });
      }
      const micro = mount.querySelector('[data-dial-micro]');
      if (micro) micro.textContent = dict.dock.dialMicro;
      const tip = mount.querySelector('[data-dial-tooltip]');
      if (tip) tip.textContent = dict.dock.dialTooltip;
      mount.querySelectorAll('.gq-snooze-chip').forEach((chip) => {
        const idx = Number(chip.dataset.snoozeIdx);
        const item = dict.snoozeDetents[idx];
        chip.setAttribute('aria-pressed', String(idx === state.snoozeStep));
        if (item) {
          chip.setAttribute('aria-label', dict.snoozeChipAria(item.label, item.until));
          const lbl = chip.querySelector('[data-snooze-chip-label]');
          if (lbl) lbl.textContent = item.label;
        }
      });
    });
  }

  function updateDockButtons() {
    const dict = tr();
    const target = getActiveTarget();
    const checkedVisible = !state.openThreadId ? getCheckedVisibleThreads() : [];
    const checkedCount = checkedVisible.length;
    const disabled = checkedCount === 0 && !target;
    const isStarred = Boolean(target && target.starred);

    eachMount((mount) => {
      const archBtn = mount.querySelector('[data-action="dock-archive"]');
      const archBadge = mount.querySelector('[data-archive-badge]');
      const starBtn = mount.querySelector('[data-action="dock-star"]');
      const starSlot = mount.querySelector('[data-dock-star-icon]');
      const replyBtn = mount.querySelector('[data-action="dock-reply"]');

      if (archBtn) {
        archBtn.disabled = disabled;
        archBtn.classList.toggle('has-selection', checkedCount > 0);
        archBtn.setAttribute(
          'aria-label',
          checkedCount > 0 ? dict.dock.archiveBulkAria(checkedCount) : dict.dock.archiveAria
        );
        archBtn.setAttribute('title', `${dict.dock.archive} (E)`);
      }
      if (archBadge) {
        archBadge.hidden = checkedCount === 0;
        archBadge.textContent = checkedCount > 0 ? String(checkedCount) : '';
      }
      if (replyBtn) {
        replyBtn.disabled = !target;
        replyBtn.setAttribute('aria-label', dict.dock.replyAria);
        replyBtn.setAttribute('title', `${dict.dock.reply} (R)`);
      }
      if (starBtn) {
        starBtn.disabled = !target;
        starBtn.setAttribute('aria-pressed', String(isStarred));
        starBtn.setAttribute('aria-label', isStarred ? dict.dock.unkeepAria : dict.dock.keepAria);
        starBtn.setAttribute('title', `${isStarred ? dict.dock.unkeep : dict.dock.keep} (K)`);
        if (starSlot) starSlot.innerHTML = icon('star', { filled: isStarred });
      }
      mount.querySelectorAll('.gq-snooze-chip').forEach((chip) => {
        chip.disabled = disabled;
      });
    });
    updateDockHint();
  }

  function formatSnackbarMessage(sb) {
    const dict = tr();
    if (!sb) return '';
    const count = sb.count || 1;
    if (sb.kind === 'archived-receipt') return dict.snackbars.archivedReceipt(count);
    if (sb.kind === 'archived-email') return dict.snackbars.archivedEmail(count);
    if (sb.kind === 'snoozed') {
      const detent = dict.snoozeDetents[sb.snoozeStep] || dict.snoozeDetents[1];
      return count > 1
        ? dict.snackbars.snoozedBulk(count, detent.label)
        : dict.snackbars.snoozedSingle(detent.label);
    }
    if (sb.kind === 'demoted') return dict.snackbars.movedOutOfFocus;
    if (sb.kind === 'replied') return `${dict.snackbars.replySentPrefix}${sb.sender || ''}`;
    return sb.message || '';
  }

  function updateDockHint() {
    const dict = tr();
    const checkedCount = !state.openThreadId ? getCheckedVisibleThreads().length : 0;
    const hintText = checkedCount > 0 ? dict.dock.selectedCount(checkedCount) : dict.dock.hint;
    eachMount((mount) => {
      const slot = mount.querySelector('[data-dock-feedback]');
      if (slot) slot.innerHTML = `<span class="gq-dock-hint">${escapeHtml(hintText)}</span>`;
    });
  }

  function syncSnackbarPausedClass() {
    eachMount((mount) => {
      const el = mount.querySelector('.gq-snackbar');
      if (el) el.classList.toggle('is-paused', snackbarPaused);
    });
  }

  function updateSnackbarUI() {
    const dict = tr();
    const sb = state.snackbar;

    if (!sb) {
      eachMount((mount) => {
        const host = mount.querySelector('[data-snackbar-host]');
        if (host) host.innerHTML = '';
      });
      return;
    }

    const msg = formatSnackbarMessage(sb);
    const idStr = String(sb.id);
    const undoBtn = sb.canUndo
      ? `<button type="button" class="gq-snackbar-undo" data-action="undo" aria-label="${escapeHtml(dict.dock.undoAria)}">${icon('undo', { small: true })}<span>${escapeHtml(dict.dock.undo)}</span></button>`
      : '';

    eachMount((mount) => {
      const host = mount.querySelector('[data-snackbar-host]');
      if (!host) return;
      const existing = host.querySelector('.gq-snackbar');
      if (existing && existing.dataset.snackbarId === idStr) {
        const textEl = existing.querySelector('.gq-snackbar-text');
        if (textEl) textEl.textContent = msg;
        const undoEl = existing.querySelector('[data-action="undo"]');
        if (undoEl) {
          undoEl.setAttribute('aria-label', dict.dock.undoAria);
          const lbl = undoEl.querySelector('span:last-child');
          if (lbl) lbl.textContent = dict.dock.undo;
        }
        existing.classList.toggle('is-paused', snackbarPaused);
        return;
      }
      host.innerHTML = `
        <div class="gq-snackbar${snackbarPaused ? ' is-paused' : ''}" data-snackbar-id="${idStr}" role="status">
          <div class="gq-snackbar-body">
            <span class="gq-snackbar-text">${escapeHtml(msg)}</span>
            ${undoBtn}
          </div>
          <div class="gq-snackbar-track" aria-hidden="true">
            <span class="gq-snackbar-progress"></span>
          </div>
        </div>`;
    });
  }

  function updateSearchFilterUI() {
    const dict = tr();
    const anyActive = hasActiveSearchFilters();

    eachMount((mount) => {
      const btn = mount.querySelector('[data-action="toggle-search-filter"]');
      const dot = mount.querySelector('[data-search-filter-dot]');
      const pop = mount.querySelector('[data-search-filter-popover]');
      if (btn) {
        btn.setAttribute('aria-expanded', String(state.searchFilterOpen));
        btn.setAttribute('aria-label', dict.searchTuneLabel);
        btn.setAttribute('title', dict.searchTuneLabel);
        btn.classList.toggle('has-active-filters', anyActive);
      }
      if (dot) dot.hidden = !anyActive;
      if (pop) {
        pop.hidden = !state.searchFilterOpen;
        pop.setAttribute('aria-label', dict.searchFilterTitle);
        const titleEl = pop.querySelector('[data-sf-title]');
        if (titleEl) titleEl.textContent = dict.searchFilterTitle;
        const groupEl = pop.querySelector('.gq-sf-options');
        if (groupEl) groupEl.setAttribute('aria-label', dict.searchFilterTitle);
        const clearBtn = pop.querySelector('[data-action="clear-search-filters"]');
        if (clearBtn) {
          clearBtn.textContent = dict.searchFilterClear;
          clearBtn.disabled = !anyActive;
        }
        ['unread', 'hasAttachments', 'receipts'].forEach((key) => {
          const optBtn = pop.querySelector(`[data-filter-key="${key}"]`);
          const lblEl = pop.querySelector(`[data-sf-label="${key}"]`);
          if (optBtn) optBtn.setAttribute('aria-pressed', String(Boolean(state.searchFilters[key])));
          if (lblEl) lblEl.textContent = dict.searchFilters[key];
        });
      }
    });
  }

  function updateSettingsUI() {
    const dict = tr();
    const activePreset = getSplitPreset();
    const shortcutsHtml = renderShortcutsHTML();

    eachMount((mount) => {
      const pop = mount.querySelector('[data-settings-popover]');
      const btns = mount.querySelectorAll('[data-action="toggle-settings"]');
      if (pop) {
        pop.hidden = !state.settingsOpen;
        pop.setAttribute('aria-label', dict.quickSettingsTitle);
        const qsTitle = pop.querySelector('[data-qs-title]');
        if (qsTitle) qsTitle.textContent = dict.quickSettingsTitle;
        const themeLbl = pop.querySelector('[data-qs-theme-label]');
        if (themeLbl) themeLbl.textContent = dict.quickSettingsTheme;
        const themeGroup = pop.querySelector('[data-qs-theme-group]');
        if (themeGroup) themeGroup.setAttribute('aria-label', dict.quickSettingsTheme);
        const langLbl = pop.querySelector('[data-qs-lang-label]');
        if (langLbl) langLbl.textContent = dict.quickSettingsLang;
        const langGroup = pop.querySelector('[data-qs-lang-group]');
        if (langGroup) langGroup.setAttribute('aria-label', dict.quickSettingsLang);

        const lightOpt = pop.querySelector('[data-split-preset="light"]');
        if (lightOpt) {
          lightOpt.textContent = dict.themeOptLight;
          lightOpt.setAttribute('aria-pressed', String(activePreset === 'light'));
        }
        const splitOpt = pop.querySelector('[data-split-preset="split"]');
        if (splitOpt) {
          splitOpt.textContent = dict.themeOptSplit;
          splitOpt.setAttribute('aria-pressed', String(activePreset === 'split'));
        }
        const darkOpt = pop.querySelector('[data-split-preset="dark"]');
        if (darkOpt) {
          darkOpt.textContent = dict.themeOptDark;
          darkOpt.setAttribute('aria-pressed', String(activePreset === 'dark'));
        }
        pop.querySelectorAll('[data-lang-target]').forEach((lb) => {
          lb.setAttribute('aria-pressed', String(lb.dataset.langTarget === state.lang));
        });

        const titleEl = pop.querySelector('[data-settings-title]');
        if (titleEl) titleEl.textContent = dict.settingsTitle;
        const listEl = pop.querySelector('[data-shortcut-list]');
        if (listEl) listEl.innerHTML = shortcutsHtml;
      }
      btns.forEach((b) => {
        b.setAttribute('aria-expanded', String(state.settingsOpen));
        b.setAttribute('aria-label', dict.settingsBtnLabel);
        b.setAttribute('title', dict.settingsBtnLabel);
      });
    });
  }

  function updateLanguageUI() {
    const dict = tr();
    document.documentElement.lang = dict.htmlLang;
    document.title = dict.docTitle;
    shell.setAttribute('aria-label', dict.shellLabel);
    if (beforeStage) beforeStage.setAttribute('aria-label', dict.legacy.stageAria);

    document.querySelectorAll('[data-lang-target]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.langTarget === state.lang));
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = getByPath(dict, el.dataset.i18n);
      if (typeof value === 'string') el.textContent = value;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const value = getByPath(dict, el.dataset.i18nAria);
      if (typeof value === 'string') el.setAttribute('aria-label', value);
    });

    eachMount((mount) => {
      const searchInput = mount.querySelector('[data-search-input]');
      if (searchInput) {
        searchInput.setAttribute('placeholder', dict.searchPlaceholder);
        searchInput.setAttribute('aria-label', dict.searchPlaceholder);
      }
      const navRail = mount.querySelector('[data-nav-rail]');
      if (navRail) navRail.setAttribute('aria-label', dict.navAria);
      const filterGroup = mount.querySelector('[data-filter-group]');
      if (filterGroup) filterGroup.setAttribute('aria-label', dict.filterGroupAria);
      const dockBar = mount.querySelector('[data-dock-toolbar]');
      if (dockBar) dockBar.setAttribute('aria-label', dict.dockAria);
      const snoozeGroup = mount.querySelector('[data-snooze-group]');
      if (snoozeGroup) snoozeGroup.setAttribute('aria-label', dict.snoozeGroupAria);
    });

    renderLegacyMain();
  }

  // ── Minimal Interactive Legacy Gmail Baseline ──
  const legacyMain = beforeStage ? beforeStage.querySelector('[data-legacy-main]') : null;
  const legacyInboxCountEl = beforeStage ? beforeStage.querySelector('[data-legacy-inbox-count]') : null;
  const legacyInboxNavEl = beforeStage ? beforeStage.querySelector('[data-legacy-inbox-nav]') : null;

  function clearLegacyToastTimer() {
    if (legacyToastTimer) {
      clearTimeout(legacyToastTimer);
      legacyToastTimer = null;
    }
  }

  function scheduleLegacyToastDismiss(ms) {
    clearLegacyToastTimer();
    const delay = Math.max(0, ms);
    legacyToastRemainingMs = delay;
    legacyToastStartedAt = Date.now();
    legacyToastTimer = setTimeout(() => {
      legacyToastTimer = null;
      legacyToastRemainingMs = 0;
      legacyToastPaused = false;
      state.legacy.toast = null;
      renderLegacyMain();
    }, delay);
  }

  function pauseLegacyToastTimer() {
    if (!state.legacy.toast || legacyToastPaused) return;
    const elapsed = legacyToastTimer ? Date.now() - legacyToastStartedAt : 0;
    legacyToastRemainingMs = Math.max(1500, legacyToastRemainingMs - elapsed);
    legacyToastPaused = true;
    clearLegacyToastTimer();
  }

  function resumeLegacyToastTimer() {
    if (!state.legacy.toast || !legacyToastPaused) return;
    legacyToastPaused = false;
    scheduleLegacyToastDismiss(legacyToastRemainingMs);
  }

  function showLegacyToast(payload) {
    clearLegacyToastTimer();
    legacyToastPaused = false;
    legacyToastRemainingMs = SNACKBAR_DURATION_MS;
    state.legacy.toast = payload;
    renderLegacyMain();
    const toastEl = legacyMain ? legacyMain.querySelector('.gq-legacy-toast') : null;
    if (toastEl && toastEl.matches(':hover')) {
      legacyToastPaused = true;
      return;
    }
    scheduleLegacyToastDismiss(SNACKBAR_DURATION_MS);
  }

  function getLegacyVisibleRows() {
    return tr().legacy.rows.filter((r) => !state.legacy.removedIds.includes(r.id));
  }

  function renderLegacyToastHTML(dict) {
    const toast = state.legacy.toast;
    if (!toast) return '';
    const msg =
      toast.kind === 'archived'
        ? dict.legacy.toastArchived(toast.count)
        : dict.legacy.toastSnoozed(toast.count, toast.snoozeStep);
    return `
      <div class="gq-legacy-toast" role="status">
        <span>${escapeHtml(msg)}</span>
        <button type="button" class="gq-legacy-undo-link" data-legacy-action="undo">${escapeHtml(dict.legacy.undo)}</button>
      </div>`;
  }

  function renderLegacySnoozeMenuHTML(dict, { align, openUp, rowId }) {
    const classes = ['gq-legacy-snooze-menu'];
    if (align === 'left') classes.push('gq-legacy-snooze-menu--left');
    if (openUp) classes.push('gq-legacy-snooze-menu--up');
    const opts = dict.legacy.snoozeOptions || [];
    return `
      <div class="${classes.join(' ')}" role="menu" aria-label="${escapeHtml(dict.legacy.snoozeMenuTitle)}">
        <div class="gq-legacy-snooze-title">${escapeHtml(dict.legacy.snoozeMenuTitle)}</div>
        ${opts
          .map(
            (opt, idx) => `
          <button
            type="button"
            class="gq-legacy-snooze-opt"
            role="menuitem"
            data-legacy-action="snooze-pick"
            data-snooze-step="${idx}"${rowId ? ` data-row-id="${escapeHtml(rowId)}"` : ''}
          >
            <span class="gq-legacy-snooze-opt-label">${escapeHtml(opt.label)}</span>
            <span class="gq-legacy-snooze-opt-time">${escapeHtml(opt.time)}</span>
          </button>`
          )
          .join('')}
      </div>`;
  }

  function renderLegacyMain(focusSelector) {
    if (!legacyMain) return;
    const dict = tr();
    const totalCount = Math.max(0, 1428 - state.legacy.removedIds.length);
    if (legacyInboxCountEl) {
      legacyInboxCountEl.textContent = totalCount.toLocaleString('en-US');
    }

    const visibleRows = getLegacyVisibleRows();

    if (state.legacy.openThreadId === 'elena-roadmap') {
      const elenaThread = getThreadById('elena-roadmap');
      const elenaCopy = elenaThread ? getThreadCopy(elenaThread) : null;
      const attachments = elenaThread ? elenaThread.attachments : [];
      const bodyParagraphs = dict.legacy.elenaBody || (elenaCopy ? elenaCopy.body : []);
      const bodyHtml = bodyParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
      const isToolbarSnoozeOpen = Boolean(state.legacy.snoozeMenu && state.legacy.snoozeMenu.anchor === 'toolbar');
      const attHtml = attachments.length
        ? `
          <div class="gq-legacy-attachments">
            <p class="gq-legacy-att-label">${escapeHtml(dict.legacy.attachmentsHeading(attachments.length))}</p>
            <div class="gq-legacy-att-list">
              ${attachments
                .map((f) => {
                  const meta = elenaCopy && elenaCopy.attachments && elenaCopy.attachments[f.name]
                    ? elenaCopy.attachments[f.name]
                    : { size: '' };
                  return `
                    <div class="gq-legacy-att-card gq-legacy-att-card--${escapeHtml(f.kind)}">
                      ${icon(f.icon)}
                      <span class="gq-legacy-att-text">
                        <span class="gq-legacy-att-name">${escapeHtml(f.name)}</span>
                        <span class="gq-legacy-att-size">${escapeHtml(meta.size)}</span>
                      </span>
                    </div>`;
                })
                .join('')}
            </div>
          </div>`
        : '';

      legacyMain.innerHTML = `
        <div class="gq-legacy-toolbar" role="toolbar" aria-label="${escapeHtml(dict.legacy.toolbarAria)}">
          <span class="gq-legacy-toolbar-left">
            <button type="button" class="gq-legacy-tool-btn gq-legacy-back-btn" data-legacy-action="back" aria-label="${escapeHtml(dict.legacy.backAria)}">
              ${icon('arrow_back', { small: true })}
              <span>${escapeHtml(dict.legacy.back)}</span>
            </button>
            <span class="gq-legacy-tool-sep" aria-hidden="true"></span>
            <button type="button" class="gq-legacy-tool-btn" data-legacy-action="archive" aria-label="${escapeHtml(dict.legacy.archive)}" title="${escapeHtml(dict.legacy.archive)}">
              <span class="gq-legacy-icon">${icon('archive', { small: true })}</span>
            </button>
            <span class="gq-legacy-snooze-wrap">
              <button type="button" class="gq-legacy-tool-btn" data-legacy-action="open-snooze-menu" data-anchor="toolbar" data-row-id="elena-roadmap" aria-haspopup="menu" aria-expanded="${isToolbarSnoozeOpen ? 'true' : 'false'}" aria-label="${escapeHtml(dict.legacy.snooze)}" title="${escapeHtml(dict.legacy.snooze)}">
                <span class="gq-legacy-icon">${icon('schedule', { small: true })}</span>
              </button>
              ${isToolbarSnoozeOpen ? renderLegacySnoozeMenuHTML(dict, { align: 'left', openUp: false, rowId: 'elena-roadmap' }) : ''}
            </span>
          </span>
          <span class="gq-legacy-toolbar-right"><span>${escapeHtml(dict.legacy.paginationSingle(totalCount))}</span> &nbsp; ‹ &nbsp; ›</span>
        </div>

        <article class="gq-legacy-thread">
          <div class="gq-legacy-thread-head">
            <h2 class="gq-legacy-thread-title">${escapeHtml(elenaCopy ? elenaCopy.subject : '')}</h2>
            <span class="gq-legacy-inbox-tag">${escapeHtml(dict.legacy.nav.inbox)}</span>
          </div>

          <div class="gq-legacy-thread-meta">
            <span class="gq-legacy-thread-avatar" aria-hidden="true">E</span>
            <div>
              <div class="gq-legacy-thread-sender">
                <strong>Elena Rostova</strong>
                <span class="gq-legacy-thread-email">&lt;elena@studio.team&gt;</span>
              </div>
              <div class="gq-legacy-thread-tome">${escapeHtml(dict.legacy.toMe)}</div>
            </div>
            <span class="gq-legacy-thread-date">${escapeHtml(elenaCopy ? elenaCopy.time : '')}</span>
          </div>

          <div class="gq-legacy-thread-body">
            ${bodyHtml}
          </div>

          ${attHtml}
        </article>
        ${renderLegacyToastHTML(dict)}`;
    } else {
      const hasRows = visibleRows.length > 0;
      const selectedVisible = state.legacy.selectedIds.filter((id) => visibleRows.some((r) => r.id === id));
      const hasSelected = selectedVisible.length > 0;
      const isToolbarSnoozeOpen = Boolean(
        state.legacy.snoozeMenu && state.legacy.snoozeMenu.anchor === 'toolbar' && hasSelected
      );
      const rowsHtml = hasRows
        ? visibleRows
            .map((row, idx) => {
              const isSelected = state.legacy.selectedIds.includes(row.id);
              const isElena = row.id === 'elena-roadmap';
              const isRowMenuOpen = Boolean(
                state.legacy.snoozeMenu &&
                  state.legacy.snoozeMenu.anchor === 'row' &&
                  state.legacy.snoozeMenu.rowId === row.id
              );
              const rowClasses = [
                'gq-legacy-row',
                isSelected ? 'gq-legacy-row--selected' : '',
                isElena ? 'gq-legacy-row--clickable' : '',
                isRowMenuOpen ? 'gq-legacy-row--menu-open' : '',
              ]
                .filter(Boolean)
                .join(' ');
              const checkboxHtml = `
                <button
                  type="button"
                  class="gq-legacy-check-btn"
                  data-legacy-action="toggle-select"
                  data-row-id="${escapeHtml(row.id)}"
                  aria-pressed="${isSelected ? 'true' : 'false'}"
                  aria-label="${escapeHtml(dict.legacy.selectRow)}: ${escapeHtml(row.sender)} — ${escapeHtml(row.subject)}"
                >
                  ${icon(isSelected ? 'check_box' : 'check_box_outline_blank', { small: true })}
                </button>`;
              const contentInner = `
                <span class="gq-legacy-sender">${escapeHtml(row.sender)}</span>
                <span class="gq-legacy-text"><span class="gq-legacy-subject">${escapeHtml(row.subject)}</span> <span class="gq-legacy-snippet">${escapeHtml(row.snippet)}</span></span>
                <span class="gq-legacy-date">${escapeHtml(row.date)}</span>`;
              const contentHtml = isElena
                ? `<button type="button" class="gq-legacy-row-open" data-legacy-action="open-thread" data-row-id="elena-roadmap" aria-label="${escapeHtml(dict.legacy.openElenaHint)}: ${escapeHtml(row.sender)} — ${escapeHtml(row.subject)}, ${escapeHtml(row.date)}">${contentInner}</button>`
                : contentInner;
              const rowActionsHtml = `
                <div class="gq-legacy-row-actions">
                  <button
                    type="button"
                    class="gq-legacy-row-btn"
                    data-legacy-action="row-archive"
                    data-row-id="${escapeHtml(row.id)}"
                    aria-label="${escapeHtml(dict.legacy.archive)}: ${escapeHtml(row.sender)} — ${escapeHtml(row.subject)}"
                    title="${escapeHtml(dict.legacy.archive)}"
                  >
                    <span class="gq-legacy-icon">${icon('archive', { small: true })}</span>
                  </button>
                  <span class="gq-legacy-snooze-wrap">
                    <button
                      type="button"
                      class="gq-legacy-row-btn"
                      data-legacy-action="open-snooze-menu"
                      data-anchor="row"
                      data-row-id="${escapeHtml(row.id)}"
                      aria-haspopup="menu"
                      aria-expanded="${isRowMenuOpen ? 'true' : 'false'}"
                      aria-label="${escapeHtml(dict.legacy.snooze)}: ${escapeHtml(row.sender)} — ${escapeHtml(row.subject)}"
                      title="${escapeHtml(dict.legacy.snooze)}"
                    >
                      <span class="gq-legacy-icon">${icon('schedule', { small: true })}</span>
                    </button>
                    ${isRowMenuOpen ? renderLegacySnoozeMenuHTML(dict, { align: 'right', openUp: idx >= 5, rowId: row.id }) : ''}
                  </span>
                </div>`;

              return `
                <li class="${rowClasses}" data-legacy-row-id="${escapeHtml(row.id)}">
                  <span class="gq-legacy-icons">${checkboxHtml}<span class="gq-legacy-star" aria-hidden="true">☆</span></span>
                  ${contentHtml}
                  ${rowActionsHtml}
                </li>`;
            })
            .join('')
        : `<li class="gq-legacy-empty">${escapeHtml(dict.legacy.emptyPrimary)}</li>`;

      legacyMain.innerHTML = `
        <div class="gq-legacy-toolbar" role="toolbar" aria-label="${escapeHtml(dict.legacy.toolbarAria)}">
          <span class="gq-legacy-toolbar-left">
            <span class="gq-legacy-select-group" aria-hidden="true">
              <span class="gq-m3-icon gq-legacy-icon">${icon('check_box_outline_blank', { small: true })}</span>
              <span class="gq-m3-icon gq-legacy-icon">${icon('arrow_drop_down', { small: true })}</span>
            </span>
            <span class="gq-legacy-tool-sep" aria-hidden="true"></span>
            <button type="button" class="gq-legacy-tool-btn" data-legacy-action="archive" aria-label="${escapeHtml(dict.legacy.archive)}" title="${escapeHtml(dict.legacy.archive)}"${hasSelected ? '' : ' disabled'}>
              <span class="gq-legacy-icon">${icon('archive', { small: true })}</span>
            </button>
            <span class="gq-legacy-snooze-wrap">
              <button type="button" class="gq-legacy-tool-btn" data-legacy-action="open-snooze-menu" data-anchor="toolbar" aria-haspopup="menu" aria-expanded="${isToolbarSnoozeOpen ? 'true' : 'false'}" aria-label="${escapeHtml(dict.legacy.snooze)}" title="${escapeHtml(dict.legacy.snooze)}"${hasSelected ? '' : ' disabled'}>
                <span class="gq-legacy-icon">${icon('schedule', { small: true })}</span>
              </button>
              ${isToolbarSnoozeOpen ? renderLegacySnoozeMenuHTML(dict, { align: 'left', openUp: false, rowId: null }) : ''}
            </span>
            <span class="gq-legacy-tool-sep" aria-hidden="true"></span>
            <span class="gq-m3-icon gq-legacy-icon" aria-hidden="true">${icon('refresh', { small: true })}</span>
            <span class="gq-m3-icon gq-legacy-icon" aria-hidden="true">${icon('more_vert', { small: true })}</span>
          </span>
          <span class="gq-legacy-toolbar-right"><span>${escapeHtml(dict.legacy.paginationRange(visibleRows.length, totalCount))}</span> &nbsp; ‹ &nbsp; ›</span>
        </div>

        <div class="gq-legacy-tabs" aria-hidden="true">
          <div class="gq-legacy-tab gq-legacy-tab--active">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline>
              <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
            </svg>
            <span>${escapeHtml(dict.legacy.tabs.primary)}</span>
          </div>
          <div class="gq-legacy-tab">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
              <line x1="7" y1="7" x2="7.01" y2="7"></line>
            </svg>
            <span>${escapeHtml(dict.legacy.tabs.promotions)}</span>
          </div>
          <div class="gq-legacy-tab">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            <span>${escapeHtml(dict.legacy.tabs.social)}</span>
          </div>
        </div>

        <ul class="gq-legacy-rows" role="list">${rowsHtml}</ul>

        <div class="gq-legacy-footer" aria-hidden="true">
          <span>${escapeHtml(dict.legacy.footerUsage)}</span>
          <span class="gq-legacy-footer-links">${escapeHtml(dict.legacy.footerLinks)}</span>
        </div>
        ${renderLegacyToastHTML(dict)}`;
    }

    if (focusSelector) {
      const target = legacyMain.querySelector(focusSelector);
      if (target) target.focus();
    }
  }

  function legacyTriage(kind, explicitIds, snoozeStep) {
    state.legacy.snoozeMenu = null;
    const dict = tr();
    const visibleRows = getLegacyVisibleRows();
    let targetIds = [];
    if (Array.isArray(explicitIds) && explicitIds.length > 0) {
      targetIds = explicitIds.filter((id) => visibleRows.some((r) => r.id === id));
      if (state.legacy.openThreadId && targetIds.includes(state.legacy.openThreadId)) {
        state.legacy.openThreadId = null;
      }
    } else if (state.legacy.openThreadId) {
      targetIds = [state.legacy.openThreadId];
      state.legacy.openThreadId = null;
    } else {
      targetIds = state.legacy.selectedIds.filter((id) => visibleRows.some((r) => r.id === id));
    }
    if (targetIds.length === 0) return;

    state.legacy.removedIds = Array.from(new Set([...state.legacy.removedIds, ...targetIds]));
    state.legacy.selectedIds = state.legacy.selectedIds.filter((id) => !targetIds.includes(id));
    state.legacy.history.push({ ids: targetIds, kind, snoozeStep });
    showLegacyToast({
      kind: kind === 'archive' ? 'archived' : 'snoozed',
      count: targetIds.length,
      snoozeStep,
    });
    syncGlobalReset();
    const msg =
      kind === 'archive'
        ? dict.legacy.toastArchived(targetIds.length)
        : dict.legacy.toastSnoozed(targetIds.length, snoozeStep);
    announce(`${msg} ${dict.legacy.undo}`);
  }

  function legacyUndo() {
    state.legacy.snoozeMenu = null;
    const entry = state.legacy.history.pop();
    if (!entry) return;
    clearLegacyToastTimer();
    legacyToastPaused = false;
    legacyToastRemainingMs = 0;
    state.legacy.toast = null;
    state.legacy.removedIds = state.legacy.removedIds.filter((id) => !entry.ids.includes(id));
    renderLegacyMain();
    syncGlobalReset();
    announce(tr().legacy.undo);
  }

  function syncGlobalReset() {
    if (globalResetBtn) globalResetBtn.hidden = !hasChanges();
  }

  function setLang(nextLang) {
    const target = nextLang === 'zh' ? 'zh' : 'en';
    if (state.lang === target) return;
    state.lang = target;
    try {
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        const url = new URL(window.location.href);
        if (target === 'zh') url.searchParams.set('lang', 'zh');
        else url.searchParams.delete('lang');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch (_) {
      // ignore history errors inside sandboxed iframes
    }
    syncAll();
    positionFilterIndicator();
    requestAnimationFrame(positionFilterIndicator);
    announce(tr().announce.langChanged);
  }

  // ── Content Slot Templates (Inbox Cards / Reading View / Empty State) ──
  function renderAttachmentChips(thread, copy) {
    const dict = tr();
    if (!thread.attachments.length || thread.quiet) return '';
    return `
      <div class="gq-chip-row" aria-label="${escapeHtml(dict.dock.attachmentsFor(copy.subject))}">
        ${thread.attachments
          .map((f) => {
            const fMeta = (copy.attachments && copy.attachments[f.name]) || { size: '', meta: '' };
            return `
          <button
            type="button"
            class="gq-att-chip gq-att-chip--${escapeHtml(f.kind)}"
            data-action="open-file"
            data-thread-id="${escapeHtml(thread.id)}"
            data-file-name="${escapeHtml(f.name)}"
            aria-label="${escapeHtml(f.name)} (${escapeHtml(fMeta.size)}) — ${escapeHtml(dict.dock.previewAttachment)}"
          >
            ${icon(f.icon, { small: true })}
            <span>${escapeHtml(f.name)}</span>
          </button>`;
          })
          .join('')}
      </div>`;
  }

  function renderCardListHTML() {
    const dict = tr();
    const visible = getVisibleThreads();
    const activeTarget = getActiveTarget();
    const checkedVisible = getCheckedVisibleThreads();
    const isSelecting = checkedVisible.length > 0;
    const searchingOrFiltering = state.searchQuery.trim() !== '' || hasActiveSearchFilters();

    if (visible.length === 0) {
      if (searchingOrFiltering) {
        const meta = dict.searchFilterEmpty;
        return `
          <div class="gq-zero-state">
            <span class="gq-zero-mark" aria-hidden="true">${icon('search')}</span>
            <h3 class="gq-zero-title">${escapeHtml(meta.title)}</h3>
            <p class="gq-zero-desc">${escapeHtml(meta.desc)}</p>
            <div class="gq-zero-actions">
              <button type="button" class="gq-zero-btn gq-zero-btn--primary" data-action="clear-search-filters">${escapeHtml(meta.clearBtn)}</button>
            </div>
          </div>`;
      }
      const key = state.nav === 'inbox' ? state.filter : state.nav;
      const meta = dict.empty[key] || dict.empty.all;
      return `
        <div class="gq-zero-state">
          <span class="gq-zero-mark" aria-hidden="true">${icon('check')}</span>
          <h3 class="gq-zero-title">${escapeHtml(meta.title)}</h3>
          <p class="gq-zero-desc">${escapeHtml(meta.desc)}</p>
          <div class="gq-zero-actions">
            ${state.history.length > 0 ? `<button type="button" class="gq-zero-btn" data-action="undo">${escapeHtml(dict.reading.undoLast)}</button>` : ''}
            ${hasChanges() ? `<button type="button" class="gq-zero-btn gq-zero-btn--primary" data-action="reset">${escapeHtml(dict.resetDemo)}</button>` : ''}
          </div>
        </div>`;
    }

    let insertedQuietDivider = false;
    const items = visible
      .map((t) => {
        const copy = getThreadCopy(t);
        const isSentView = state.nav === 'sent' && t.sentReplies.length > 0;
        const latestReply = isSentView ? t.sentReplies[t.sentReplies.length - 1] : null;
        const dividerHtml =
          !searchingOrFiltering && state.nav === 'inbox' && state.filter === 'focus' && t.quiet && !insertedQuietDivider
            ? ((insertedQuietDivider = true), `<li class="gq-quiet-divider"><span>${escapeHtml(dict.quietDivider)}</span></li>`)
            : '';
        const isElevated = isSentView || !t.quiet;
        const isUnread = !isSentView && t.unread;
        const isSelected = activeTarget && activeTarget.id === t.id && !t.quiet;
        const isChecked = state.checkedIds.includes(t.id);
        const isRestored = state.restoredIds.includes(t.id);
        const faceClasses = [
          'gq-card-face',
          isElevated ? 'gq-card-face--elevated' : 'gq-card-face--quiet',
          isUnread ? 'gq-card-face--unread' : 'gq-card-face--read',
          isSelected ? 'gq-card-face--selected' : '',
          isChecked ? 'gq-card-face--checked' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const readIcon = t.unread ? 'mark_email_read' : 'mark_email_unread';
        const readLabel = `${t.unread ? dict.dock.markRead : dict.dock.markUnread}: ${copy.subject}`;
        const snoozeUntil =
          t.status === 'snoozed' && t.snoozedStep !== null && dict.snoozeDetents[t.snoozedStep]
            ? dict.snoozeDetents[t.snoozedStep].until
            : null;
        const titleText = isSentView
          ? `${dict.reading.toSender(t.sender)} — ${dict.reading.rePrefix}${copy.subject}`
          : `${t.sender} — ${copy.subject}`;
        const sublineText = isSentView
          ? `${dict.reading.youPrefix}${latestReply.text}`
          : snoozeUntil
            ? `${dict.snoozedPrefix(snoozeUntil)} · ${copy.subline}`
            : copy.subline;
        const timeText = isSentView ? dict.reading.justNow : copy.time;
        const unreadDot = isUnread ? '<span class="gq-unread-dot" aria-hidden="true"></span>' : '';
        const triggerLabel = `${isUnread ? `${dict.dock.unreadTag}, ` : ''}${titleText}, ${timeText}`;

        return `${dividerHtml}
          <li class="gq-card-item${isRestored ? ' gq-card-item--restored' : ''}" data-thread-item="${escapeHtml(t.id)}">
            <div class="gq-swipe-wrap" data-swipe-wrap="${escapeHtml(t.id)}">
              <div class="gq-swipe-bg" aria-hidden="true">
                <span class="gq-swipe-badge gq-swipe-badge--archive">${icon('archive')}</span>
                <span class="gq-swipe-badge gq-swipe-badge--snooze">${icon('schedule')}</span>
              </div>

              <div class="${faceClasses}" data-swipe-card="${escapeHtml(t.id)}">
                <button
                  type="button"
                  class="gq-card-check"
                  role="checkbox"
                  aria-checked="${isChecked ? 'true' : 'false'}"
                  data-action="toggle-check"
                  data-thread-id="${escapeHtml(t.id)}"
                  aria-label="${escapeHtml(dict.dock.selectCard(t.sender, copy.subject))}"
                >
                  <span class="gq-card-check-box" aria-hidden="true">${isChecked ? icon('check', { small: true }) : ''}</span>
                </button>

                <button
                  type="button"
                  class="gq-card-trigger"
                  data-action="open-thread"
                  data-thread-id="${escapeHtml(t.id)}"
                  aria-label="${escapeHtml(triggerLabel)}"
                >
                  <span class="gq-card-main">
                    <span class="gq-card-title">${unreadDot}<span class="gq-card-title-text">${escapeHtml(titleText)}</span></span>
                    <span class="gq-card-subline">${escapeHtml(sublineText)}</span>
                  </span>
                  <time class="gq-card-time">${escapeHtml(timeText)}</time>
                </button>

                ${isSentView ? '' : renderAttachmentChips(t, copy)}

                <div class="gq-quick-actions" role="group" aria-label="${escapeHtml(dict.dock.quickActionsFor(copy.subject))}">
                  <button type="button" class="gq-qa-btn" data-action="qa-archive" data-thread-id="${escapeHtml(t.id)}" aria-label="${escapeHtml(dict.dock.archive)}: ${escapeHtml(copy.subject)}" title="${escapeHtml(dict.dock.archive)}">
                    ${icon('archive', { small: true })}
                  </button>
                  <button type="button" class="gq-qa-btn" data-action="qa-snooze" data-thread-id="${escapeHtml(t.id)}" aria-label="${escapeHtml(dict.dock.snooze)}: ${escapeHtml(copy.subject)}" title="${escapeHtml(dict.dock.snooze)}">
                    ${icon('schedule', { small: true })}
                  </button>
                  <button type="button" class="gq-qa-btn" data-action="qa-toggle-read" data-thread-id="${escapeHtml(t.id)}" aria-label="${escapeHtml(readLabel)}" title="${escapeHtml(t.unread ? dict.dock.markRead : dict.dock.markUnread)}">
                    ${icon(readIcon, { small: true })}
                  </button>
                  <button type="button" class="gq-qa-btn gq-qa-btn--star" data-action="qa-toggle-star" data-thread-id="${escapeHtml(t.id)}" aria-pressed="${t.starred ? 'true' : 'false'}" aria-label="${escapeHtml(t.starred ? dict.dock.unkeep : dict.dock.keep)}: ${escapeHtml(copy.subject)}" title="${escapeHtml(t.starred ? dict.dock.unkeep : dict.dock.keep)}">
                    ${icon('star', { small: true, filled: t.starred })}
                  </button>
                </div>
              </div>
            </div>
          </li>`;
      })
      .join('');

    return `<ul class="gq-card-list${isSelecting ? ' gq-card-list--selecting' : ''}" role="list">${items}</ul>`;
  }

  function renderSentRepliesHTML(thread) {
    const dict = tr();
    if (!thread.sentReplies || thread.sentReplies.length === 0) return '';
    return thread.sentReplies
      .map(
        (reply) => `
        <div class="gq-sent-reply-card">
          <div class="gq-sent-reply-head">
            <div class="gq-sent-reply-meta">
              <span class="gq-sent-pill">${icon('send', { small: true })}${escapeHtml(dict.reading.sentBadge)}</span>
              <strong>${escapeHtml(dict.reading.you)}</strong>
              <span>· ${escapeHtml(dict.reading.toSender(thread.sender))}</span>
            </div>
            <time class="gq-card-time">${escapeHtml(dict.reading.justNow)}</time>
          </div>
          <p class="gq-sent-reply-text">${escapeHtml(reply.text)}</p>
        </div>`
      )
      .join('');
  }

  function renderReadingHTML(thread, layerKey) {
    const dict = tr();
    const copy = getThreadCopy(thread);
    const isSentNav = state.nav === 'sent' && thread.sentReplies.length > 0;
    const activeFileObj =
      state.selectedFile && state.selectedFile.threadId === thread.id
        ? thread.attachments.find((f) => f.name === state.selectedFile.name) || null
        : null;
    const activeFileMeta =
      activeFileObj && copy.attachments ? copy.attachments[activeFileObj.name] || { size: '', meta: '' } : null;

    const filesHtml = thread.attachments.length
      ? `<div class="gq-file-cards">
          ${thread.attachments
            .map((f) => {
              const active = activeFileObj && activeFileObj.name === f.name;
              const fMeta = (copy.attachments && copy.attachments[f.name]) || { size: '', meta: '' };
              return `
              <button
                type="button"
                class="gq-file-card gq-file-card--${escapeHtml(f.kind)}"
                data-action="toggle-file"
                data-thread-id="${escapeHtml(thread.id)}"
                data-file-name="${escapeHtml(f.name)}"
                aria-pressed="${active ? 'true' : 'false'}"
                aria-label="${escapeHtml(f.name)} (${escapeHtml(fMeta.size)}) — ${escapeHtml(dict.dock.previewAttachment)}"
              >
                ${icon(f.icon, { small: true })}
                <span class="gq-file-card-name">${escapeHtml(f.name)}</span>
                <span class="gq-file-size">${escapeHtml(fMeta.size)}</span>
              </button>`;
            })
            .join('')}
        </div>`
      : `<p class="gq-file-empty">${escapeHtml(dict.reading.noAttachments)}</p>`;

    const previewHtml = activeFileObj && activeFileMeta
      ? `<div class="gq-file-preview-strip" role="status">
          <span><strong>${escapeHtml(activeFileObj.name)}</strong></span>
          <span class="gq-file-preview-meta">${escapeHtml(activeFileMeta.meta)}</span>
        </div>`
      : '';

    const replyHtml = state.replyOpen
      ? `<form class="gq-reply-bar" data-reply-form>
          <label class="sr-only" for="gq-reply-input-${escapeHtml(layerKey)}">${escapeHtml(dict.reading.replyLabel)}</label>
          <input
            id="gq-reply-input-${escapeHtml(layerKey)}"
            type="text"
            class="gq-reply-input"
            data-reply-input
            value="${escapeHtml(state.replyDraft)}"
            placeholder="${escapeHtml(dict.reading.replyPlaceholder(thread.sender))}"
            autocomplete="off"
          >
          <button type="button" class="gq-reply-cancel" data-action="cancel-reply">${escapeHtml(dict.reading.cancel)}</button>
          <button type="submit" class="gq-reply-send">${escapeHtml(dict.reading.send)}</button>
        </form>`
      : '';

    const sentRepliesHtml = renderSentRepliesHTML(thread);
    const messagesHtml = isSentNav
      ? `${sentRepliesHtml}
         <div class="gq-original-block">
           <p class="gq-original-label">${escapeHtml(dict.reading.originalMessage)} · ${escapeHtml(thread.sender)}</p>
           ${copy.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
         </div>`
      : `<div class="gq-reading-body">
           ${copy.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
         </div>
         ${sentRepliesHtml}`;

    const readToggleIcon = thread.unread ? 'mark_email_read' : 'mark_email_unread';
    const readToggleText = thread.unread ? dict.dock.markRead : dict.dock.markUnread;

    return `
      <div class="gq-reading-view">
        <div class="gq-reading-nav">
          <button type="button" class="gq-back-btn" data-action="back" aria-label="${escapeHtml(dict.reading.backAria)}">
            ${icon('arrow_back', { small: true })}
            <span>${escapeHtml(dict.reading.back)}</span>
          </button>
          <div class="gq-reading-nav-right">
            <button type="button" class="gq-read-toggle-btn" data-action="thread-toggle-read" data-thread-id="${escapeHtml(thread.id)}" aria-pressed="${thread.unread ? 'true' : 'false'}" aria-label="${escapeHtml(readToggleText)}: ${escapeHtml(copy.subject)}">
              ${icon(readToggleIcon, { small: true })}
              <span>${escapeHtml(readToggleText)}</span>
            </button>
            <span class="gq-card-time">${escapeHtml(isSentNav ? dict.reading.justNow : copy.time)}</span>
          </div>
        </div>

        <div class="gq-reading-head">
          <div>
            <h2 class="gq-reading-title">${escapeHtml(isSentNav ? `${dict.reading.rePrefix}${copy.subject}` : copy.subject)}</h2>
            <div class="gq-reading-meta"><strong>${escapeHtml(isSentNav ? dict.reading.toSender(thread.sender) : thread.sender)}</strong> · ${escapeHtml(copy.role)}</div>
          </div>
        </div>

        <div class="gq-pinned-grid">
          <div class="gq-pinned-panel">
            <p class="gq-pinned-label">${escapeHtml(dict.reading.pinnedFiles)}</p>
            ${filesHtml}
          </div>
          <div class="gq-pinned-panel">
            <p class="gq-pinned-label">${escapeHtml(dict.reading.keyDecisions)}</p>
            <ul class="gq-decisions-list" role="list">
              ${copy.decisions.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
            </ul>
          </div>
        </div>

        ${previewHtml}

        ${messagesHtml}

        ${replyHtml}
      </div>`;
  }

  function updateMainContent(focusSelector, preferredMount) {
    windowEl.dataset.screen = state.openThreadId ? 'thread' : 'inbox';
    const openThread = state.openThreadId ? getThreadById(state.openThreadId) : null;
    const listHtml = openThread ? null : renderCardListHTML();

    eachMount((mount) => {
      const slot = mount.querySelector('[data-content-slot]');
      if (!slot) return;
      const layerKey = mount.dataset.gqApp || 'light';
      slot.innerHTML = openThread ? renderReadingHTML(openThread, layerKey) : listHtml;
    });
    state.restoredIds = [];

    if (focusSelector) {
      const targetMount = getActiveMount(preferredMount);
      const target = targetMount ? targetMount.querySelector(focusSelector) : null;
      if (target) target.focus();
    }
  }

  function syncAll(focusSelector, preferredMount) {
    updateLanguageUI();
    updateSplitUI();
    updateNavUI();
    updateFilterUI();
    updateWhyPopover();
    updateMainContent(focusSelector, preferredMount);
    updateSnoozeUI();
    updateDockButtons();
    updateSnackbarUI();
    updateSearchFilterUI();
    updateSettingsUI();
    syncGlobalReset();
  }

  // ── Snackbar Helper (10s auto-dismiss, countdown bar synced, pauses on hover/focus) ──
  function clearSnackbarTimer() {
    if (snackbarTimer) {
      clearTimeout(snackbarTimer);
      snackbarTimer = null;
    }
  }

  function scheduleSnackbarDismiss(ms) {
    clearSnackbarTimer();
    const delay = Math.max(0, ms);
    snackbarRemainingMs = delay;
    snackbarStartedAt = Date.now();
    snackbarTimer = setTimeout(() => {
      snackbarTimer = null;
      snackbarRemainingMs = 0;
      snackbarPaused = false;
      state.snackbar = null;
      updateSnackbarUI();
    }, delay);
  }

  function pauseSnackbarTimer() {
    if (!state.snackbar || snackbarPaused) return;
    const elapsed = snackbarTimer ? Date.now() - snackbarStartedAt : 0;
    snackbarRemainingMs = Math.max(200, snackbarRemainingMs - elapsed);
    snackbarPaused = true;
    clearSnackbarTimer();
    syncSnackbarPausedClass();
  }

  function resumeSnackbarTimer() {
    if (!state.snackbar || !snackbarPaused) return;
    snackbarPaused = false;
    syncSnackbarPausedClass();
    scheduleSnackbarDismiss(snackbarRemainingMs);
  }

  function showSnackbar(payload, canUndo) {
    clearSnackbarTimer();
    snackbarPaused = false;
    snackbarRemainingMs = SNACKBAR_DURATION_MS;
    snackbarSeq += 1;
    state.snackbar = { ...payload, id: snackbarSeq, canUndo: Boolean(canUndo) };
    updateSnackbarUI();
    const hovered = appMounts.some((m) => {
      const el = m.querySelector('.gq-snackbar');
      return el && el.matches(':hover');
    });
    if (hovered) {
      snackbarPaused = true;
      syncSnackbarPausedClass();
      return;
    }
    scheduleSnackbarDismiss(SNACKBAR_DURATION_MS);
  }

  // ── Actions ──
  function snapshotThread(t) {
    return {
      threadId: t.id,
      prevStatus: t.status,
      prevBucket: t.bucket,
      prevUrgent: t.urgent,
      prevQuiet: t.quiet,
      prevShowInFocusReceded: t.showInFocusReceded,
      prevStarred: t.starred,
      prevUnread: t.unread,
      prevSnoozedStep: t.snoozedStep,
    };
  }

  function triageThreads(kind, threadIds) {
    const dict = tr();
    const rawIds = Array.isArray(threadIds)
      ? threadIds
      : threadIds
        ? [threadIds]
        : (() => {
            const active = getActiveTarget();
            return active ? [active.id] : [];
          })();
    const targets = Array.from(new Set(rawIds))
      .map((id) => getThreadById(id))
      .filter(Boolean);
    if (targets.length === 0) return;

    const first = targets[0];
    const copy = getThreadCopy(first);

    if (kind === 'archive' || kind === 'snooze') {
      const labelKey = kind === 'archive' ? 'archived' : 'snoozed';
      state.history.push({
        items: targets.map((t) => snapshotThread(t)),
        labelKey,
      });
      const allReceipts = targets.every((t) => t.quiet);
      const triagedIds = targets.map((t) => t.id);

      targets.forEach((t) => {
        t.status = kind === 'archive' ? 'archived' : 'snoozed';
        t.snoozedStep = kind === 'snooze' ? state.snoozeStep : null;
      });
      state.checkedIds = state.checkedIds.filter((id) => !triagedIds.includes(id));
      if (hoveredThreadId && triagedIds.includes(hoveredThreadId)) {
        hoveredThreadId = null;
      }
      if (state.openThreadId && triagedIds.includes(state.openThreadId)) {
        state.openThreadId = null;
      }
      state.whyFocusOpen = false;
      state.selectedFile = null;
      state.replyOpen = false;
      state.replyDraft = '';
      const remaining = getVisibleThreads();
      state.selectedThreadId = remaining[0] ? remaining[0].id : null;

      const sbPayload =
        kind === 'archive'
          ? { kind: allReceipts ? 'archived-receipt' : 'archived-email', count: targets.length }
          : { kind: 'snoozed', count: targets.length, snoozeStep: state.snoozeStep };

      showSnackbar(sbPayload, true);
      syncAll();
      announce(`${formatSnackbarMessage(sbPayload)} — ${dict.dock.undo}`);
      return;
    }

    if (kind === 'star') {
      state.history.push({
        items: [snapshotThread(first)],
        labelKey: first.starred ? 'unstarred' : 'starred',
      });
      first.starred = !first.starred;
      syncAll();
      announce(first.starred ? dict.announce.starred(copy.subject) : dict.announce.unstarred(copy.subject));
      return;
    }

    if (kind === 'toggle-read') {
      state.history.push({
        items: [snapshotThread(first)],
        labelKey: first.unread ? 'markedRead' : 'markedUnread',
      });
      first.unread = !first.unread;
      syncAll();
      announce(first.unread ? dict.announce.markedUnread(copy.subject) : dict.announce.markedRead(copy.subject));
      return;
    }

    if (kind === 'reply') {
      state.openThreadId = first.id;
      state.selectedThreadId = first.id;
      first.unread = false;
      state.whyFocusOpen = false;
      state.selectedFile = null;
      state.replyOpen = true;
      syncAll('[data-reply-input]');
      announce(dict.announce.replying(first.sender));
    }
  }

  function triageThread(kind, threadId) {
    triageThreads(kind, threadId ? [threadId] : null);
  }

  function openThread(threadId, sourceMount, fileName) {
    const t = getThreadById(threadId);
    if (!t) return;
    t.unread = false;
    state.openThreadId = t.id;
    state.selectedThreadId = t.id;
    state.whyFocusOpen = false;
    state.searchFilterOpen = false;
    state.settingsOpen = false;
    state.selectedFile = fileName ? { threadId: t.id, name: fileName } : null;
    state.replyOpen = false;
    syncAll('[data-action="back"]', sourceMount);
    announce(fileName ? tr().announce.previewing(fileName) : tr().announce.opened(getThreadCopy(t).subject));
  }

  function demoteFromFocus(threadId) {
    const dict = tr();
    const target = getThreadById(threadId);
    if (!target) return;
    state.history.push({ items: [snapshotThread(target)], labelKey: 'movedOutOfFocus' });
    target.bucket = 'other';
    target.urgent = false;
    state.whyFocusOpen = false;
    const remaining = getVisibleThreads();
    state.selectedThreadId = remaining[0] ? remaining[0].id : null;
    showSnackbar({ kind: 'demoted' }, true);
    syncAll('[data-action="undo"]');
    announce(`${dict.snackbars.movedOutOfFocus} — ${dict.dock.undo}`);
  }

  function undoLast() {
    const dict = tr();
    const entry = state.history.pop();
    if (!entry) return;
    const items = Array.isArray(entry.items) ? entry.items : [entry];
    const restored = [];
    items.forEach((snap) => {
      const t = getThreadById(snap.threadId);
      if (!t) return;
      t.status = snap.prevStatus;
      t.bucket = snap.prevBucket;
      t.urgent = snap.prevUrgent;
      t.quiet = snap.prevQuiet;
      t.showInFocusReceded = snap.prevShowInFocusReceded;
      t.starred = snap.prevStarred;
      t.unread = snap.prevUnread;
      t.snoozedStep = snap.prevSnoozedStep;
      restored.push(t);
    });
    if (!restored.length) return;
    clearSnackbarTimer();
    snackbarPaused = false;
    snackbarRemainingMs = 0;
    state.snackbar = null;
    state.selectedThreadId = restored[0].id;
    state.restoredIds = restored.map((t) => t.id);
    syncAll();
    const label = dict.historyLabels[entry.labelKey] || entry.labelKey;
    announce(
      restored.length > 1
        ? dict.announce.undidBulk(label, restored.length)
        : dict.announce.undid(label, restored[0].sender)
    );
  }

  function resetDemo() {
    clearSnackbarTimer();
    snackbarPaused = false;
    snackbarRemainingMs = 0;
    state.snackbar = null;
    clearLegacyToastTimer();
    legacyToastPaused = false;
    legacyToastRemainingMs = 0;
    state.legacy = {
      openThreadId: null,
      selectedIds: [],
      removedIds: [],
      history: [],
      toast: null,
      snoozeMenu: null,
    };
    state.threads = cloneThreads();
    state.history = [];
    state.nav = 'inbox';
    state.filter = 'focus';
    state.searchQuery = '';
    state.searchFilterOpen = false;
    state.searchFilters = { unread: false, hasAttachments: false, receipts: false };
    state.whyFocusOpen = false;
    state.settingsOpen = false;
    state.openThreadId = null;
    state.selectedThreadId = 'elena-roadmap';
    state.checkedIds = [];
    state.selectedFile = null;
    state.replyOpen = false;
    state.replyDraft = '';
    state.snoozeStep = 1;
    hoveredThreadId = null;
    eachMount((mount) => {
      const searchInput = mount.querySelector('[data-search-input]');
      if (searchInput) searchInput.value = '';
    });
    syncAll();
    announce(tr().announce.reset);
  }

  function setSnoozeStep(nextStep) {
    state.snoozeStep = ((nextStep % SNOOZE_DETENT_COUNT) + SNOOZE_DETENT_COUNT) % SNOOZE_DETENT_COUNT;
    updateSnoozeUI();
    announce(tr().announce.snoozePreset(tr().snoozeDetents[state.snoozeStep].full));
  }

  function commitCardsWithAnimation(threadIds, kind) {
    const ids = Array.from(new Set(Array.isArray(threadIds) ? threadIds : [threadIds])).filter(Boolean);
    if (!ids.length) return;
    if (reducedMotionMq.matches) {
      triageThreads(kind, ids);
      return;
    }
    const cards = [];
    const items = [];
    const wraps = [];
    ids.forEach((threadId) => {
      appMounts.forEach((m) => {
        const c = m.querySelector(`[data-swipe-card="${threadId}"]`);
        const it = m.querySelector(`[data-thread-item="${threadId}"]`);
        const w = m.querySelector(`[data-swipe-wrap="${threadId}"]`);
        if (c) cards.push(c);
        if (it) items.push(it);
        if (w) wraps.push(w);
      });
    });
    if (!cards.length || !items.length || !wraps.length) {
      triageThreads(kind, ids);
      return;
    }
    wraps.forEach((w) => {
      w.dataset.swipeDir = kind === 'archive' ? 'right' : 'left';
    });
    cards.forEach((c) => {
      c.classList.remove('is-dragging', 'is-spring-back', 'is-hovered');
      c.classList.add(kind === 'archive' ? 'is-commit-right' : 'is-commit-left');
    });
    setTimeout(() => {
      items.forEach((item) => {
        item.style.maxHeight = `${item.offsetHeight}px`;
        void item.offsetHeight;
        item.classList.add('gq-card-item--collapsing');
      });
      setTimeout(() => triageThreads(kind, ids), 190);
    }, 170);
  }

  function commitCardWithAnimation(threadId, kind) {
    commitCardsWithAnimation([threadId], kind);
  }

  // ── Full-Range Draggable Light / Dark Split Handle (0% to 100%, Zero Clamping) ──
  let splitDrag = null;

  function applySplitFromClientX(clientX) {
    const rect = splitViewport.getBoundingClientRect();
    if (!rect.width) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(rawPct);
  }

  if (splitHandle) {
    splitHandle.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      splitDrag = { pointerId: e.pointerId };
      splitViewport.classList.add('is-dragging-split');
      if (splitHandle.setPointerCapture) {
        try {
          splitHandle.setPointerCapture(e.pointerId);
        } catch (_) {
          // ignore synthetic pointer events
        }
      }
      applySplitFromClientX(e.clientX);
    });

    splitHandle.addEventListener('dblclick', (e) => {
      e.preventDefault();
      setSplitPct(50);
      announce(tr().announce.themeSplit);
    });

    splitHandle.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 15 : 5;
      if (e.key === 'ArrowLeft') {
        setSplitPct(state.splitPct - step);
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        setSplitPct(state.splitPct + step);
        e.preventDefault();
      } else if (e.key === 'Home') {
        setSplitPct(0);
        e.preventDefault();
      } else if (e.key === 'End') {
        setSplitPct(100);
        e.preventDefault();
      }
    });
  }

  window.addEventListener('pointermove', (e) => {
    if (!splitDrag || e.pointerId !== splitDrag.pointerId) return;
    applySplitFromClientX(e.clientX);
  });

  function endSplitDrag(e) {
    if (!splitDrag || (e.pointerId != null && e.pointerId !== splitDrag.pointerId)) return;
    splitDrag = null;
    splitViewport.classList.remove('is-dragging-split');
  }

  window.addEventListener('pointerup', endSplitDrag);
  window.addEventListener('pointercancel', endSplitDrag);

  // ── Cross-Seam Hover Synchronization (Cards + Dial Tooltip Across Light/Dark) ──
  let hoveredThreadId = null;
  let dialHovered = false;

  function setHoveredThread(nextId) {
    if (hoveredThreadId === nextId) return;
    if (hoveredThreadId) {
      eachMount((mount) => {
        const prev = mount.querySelector(`[data-swipe-card="${hoveredThreadId}"]`);
        if (prev) prev.classList.remove('is-hovered');
      });
    }
    hoveredThreadId = nextId || null;
    if (hoveredThreadId) {
      eachMount((mount) => {
        const cur = mount.querySelector(`[data-swipe-card="${hoveredThreadId}"]`);
        if (cur) cur.classList.add('is-hovered');
      });
    }
  }

  function syncDialTooltipState() {
    eachMount((mount) => {
      const wrap = mount.querySelector('[data-dial-wrap]');
      if (!wrap) return;
      wrap.classList.toggle('is-tip-open', dialHovered && !dialTooltipDismissed);
      wrap.classList.toggle('is-tip-dismissed', dialTooltipDismissed);
    });
  }

  splitViewport.addEventListener('pointerover', (e) => {
    if (splitDrag) return;
    const card = e.target && e.target.closest ? e.target.closest('[data-swipe-card]') : null;
    setHoveredThread(card ? card.dataset.swipeCard : null);
    const onDial = Boolean(e.target && e.target.closest && e.target.closest('[data-dial-wrap]'));
    if (onDial !== dialHovered) {
      dialHovered = onDial;
      if (!onDial) dialTooltipDismissed = false;
      syncDialTooltipState();
    }
  });

  splitViewport.addEventListener('pointerleave', () => {
    setHoveredThread(null);
    dialHovered = false;
    dialTooltipDismissed = false;
    syncDialTooltipState();
  });

  // ── Swipe-to-Triage Pointer / Drag Gesture Controller (Synced Across Both Layers) ──
  let swipe = null;

  splitViewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-split-handle]')) return;
    const card = e.target.closest('[data-swipe-card]');
    if (!card) return;
    if (e.target.closest('.gq-card-check, .gq-att-chip, .gq-qa-btn')) return;
    if (e.button && e.button !== 0) return;

    const threadId = card.dataset.swipeCard;
    const cards = appMounts
      .map((m) => m.querySelector(`[data-swipe-card="${threadId}"]`))
      .filter(Boolean);
    const wraps = appMounts
      .map((m) => m.querySelector(`[data-swipe-wrap="${threadId}"]`))
      .filter(Boolean);
    swipe = {
      captureCard: card,
      cards,
      wraps,
      threadId,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      locked: false,
    };
  });

  window.addEventListener('pointermove', (e) => {
    if (!swipe || e.pointerId !== swipe.pointerId) return;
    const rawDx = e.clientX - swipe.startX;
    const rawDy = e.clientY - swipe.startY;

    if (!swipe.locked) {
      if (Math.abs(rawDx) > DRAG_LOCK_PX && Math.abs(rawDx) > Math.abs(rawDy)) {
        swipe.locked = true;
        swipe.cards.forEach((c) => {
          c.classList.add('is-dragging');
          c.classList.remove('is-spring-back');
        });
        if (swipe.captureCard.setPointerCapture) {
          try {
            swipe.captureCard.setPointerCapture(swipe.pointerId);
          } catch (_) {
            // ignore synthetic pointer events without capture
          }
        }
      } else if (Math.abs(rawDy) > DRAG_LOCK_PX) {
        swipe = null;
        return;
      } else {
        return;
      }
    }

    // Gentle resistance beyond 160px so drags feel physically grounded
    const sign = rawDx < 0 ? -1 : 1;
    const abs = Math.abs(rawDx);
    const visualDx = abs > 160 ? sign * (160 + (abs - 160) * 0.35) : rawDx;
    swipe.dx = rawDx;

    const progress = Math.min(1, abs / SWIPE_THRESHOLD);
    const badgeScale = 0.8 + progress * 0.35; // 0.8 -> 1.15

    swipe.cards.forEach((c) => {
      c.style.transform = `translateX(${visualDx}px)`;
    });
    swipe.wraps.forEach((w) => {
      w.dataset.swipeDir = rawDx >= 0 ? 'right' : 'left';
      w.style.setProperty('--swipe-scale', badgeScale.toFixed(3));
      w.classList.toggle('is-swipe-commit', abs > SWIPE_THRESHOLD);
    });
  });

  function endSwipe(e) {
    if (!swipe || (e.pointerId != null && e.pointerId !== swipe.pointerId)) return;
    const current = swipe;
    swipe = null;
    if (!current.locked) return;

    suppressClickUntil = Date.now() + 260;

    if (current.dx > SWIPE_THRESHOLD) {
      commitCardWithAnimation(current.threadId, 'archive');
      return;
    }
    if (current.dx < -SWIPE_THRESHOLD) {
      commitCardWithAnimation(current.threadId, 'snooze');
      return;
    }

    // Release below threshold: spring back to 0px
    current.cards.forEach((c) => {
      c.classList.remove('is-dragging');
      c.classList.add('is-spring-back');
      c.style.transform = 'translateX(0px)';
    });
    current.wraps.forEach((w) => {
      w.classList.remove('is-swipe-commit');
      w.style.setProperty('--swipe-scale', '0.8');
    });
    setTimeout(() => {
      current.wraps.forEach((w) => {
        if (!w.classList.contains('is-dragging')) {
          delete w.dataset.swipeDir;
        }
      });
      current.cards.forEach((c) => {
        c.classList.remove('is-spring-back');
      });
    }, reducedMotionMq.matches ? 0 : 380);
  }

  window.addEventListener('pointerup', endSwipe);
  window.addEventListener('pointercancel', endSwipe);

  // ── Rotary Dial Drag ──
  let dialDrag = null;
  splitViewport.addEventListener('pointerdown', (e) => {
    const dialBtn = e.target.closest('[data-action="cycle-dial"]');
    if (!dialBtn) return;
    dialDrag = { startX: e.clientX, startStep: state.snoozeStep, moved: false };
  });

  window.addEventListener('pointermove', (e) => {
    if (!dialDrag) return;
    const dx = e.clientX - dialDrag.startX;
    if (Math.abs(dx) > 12) {
      dialDrag.moved = true;
      const offset = Math.round(dx / 26);
      const clamped = Math.max(0, Math.min(SNOOZE_DETENT_COUNT - 1, dialDrag.startStep + offset));
      if (clamped !== state.snoozeStep) setSnoozeStep(clamped);
    }
  });

  window.addEventListener('pointerup', () => {
    if (!dialDrag) return;
    const moved = dialDrag.moved;
    dialDrag = null;
    if (moved) splitViewport.dataset.skipDialClick = 'true';
  });

  // ── Outer Study Bar Language Toggle (Consistent Across After & Before Views) ──
  shell.querySelectorAll('.gq-studio-lang-toggle [data-lang-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLang(btn.dataset.langTarget);
    });
  });

  // ── Mobile Light / Dark Toggle (<= 767px) ──
  mobileThemeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.mobileThemeTarget === 'dark' ? 'dark' : 'light';
      state.mobileTheme = next;
      updateSplitUI();
      announce(next === 'dark' ? tr().announce.themeDark : tr().announce.themeLight);
    });
  });

  // ── Before / After Studio Toggle ──
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.viewTarget;
      if (!next || state.view === next) return;
      state.view = next;
      shell.dataset.view = next;
      modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.viewTarget === next)));
      if (afterStage) afterStage.inert = next === 'before';
      if (beforeStage) beforeStage.inert = next !== 'before';
      if (next !== 'before' && state.legacy.snoozeMenu) {
        state.legacy.snoozeMenu = null;
        renderLegacyMain();
      }
      if (next === 'after') {
        updateSplitUI();
        requestAnimationFrame(positionFilterIndicator);
      }
      announce(next === 'after' ? tr().announce.viewAfter : tr().announce.viewBefore);
    });
  });

  // ── Delegated Clicks inside Dual-Layer Material 3 Window ──
  splitViewport.addEventListener('click', (e) => {
    if (e.target.closest('[data-split-handle]')) return;
    const sourceMount = e.target.closest('[data-gq-app]');
    const btn = e.target.closest('[data-action]');

    // Unified card click: clicking ANY non-control area of the card opens the thread
    if (!btn) {
      const card = e.target.closest('[data-swipe-card]');
      if (
        card &&
        !e.target.closest('.gq-card-check, .gq-att-chip, .gq-qa-btn') &&
        Date.now() >= suppressClickUntil
      ) {
        openThread(card.dataset.swipeCard, sourceMount);
      }
      return;
    }

    const action = btn.dataset.action;

    if (Date.now() < suppressClickUntil && (action === 'open-thread' || action === 'open-file')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (action === 'set-lang') {
      setLang(btn.dataset.langTarget);
    } else if (action === 'set-split-preset') {
      const preset = btn.dataset.splitPreset;
      if (preset === 'light') {
        state.mobileTheme = 'light';
        setSplitPct(100);
        announce(tr().announce.themeLight);
      } else if (preset === 'dark') {
        state.mobileTheme = 'dark';
        setSplitPct(0);
        announce(tr().announce.themeDark);
      } else {
        setSplitPct(50);
        announce(tr().announce.themeSplit);
      }
    } else if (action === 'toggle-settings') {
      state.searchFilterOpen = false;
      state.settingsOpen = !state.settingsOpen;
      updateSearchFilterUI();
      updateSettingsUI();
    } else if (action === 'toggle-search-filter') {
      state.settingsOpen = false;
      state.searchFilterOpen = !state.searchFilterOpen;
      updateSettingsUI();
      updateSearchFilterUI();
    } else if (action === 'toggle-search-filter-opt') {
      const key = btn.dataset.filterKey;
      if (key && key in state.searchFilters) {
        state.searchFilters[key] = !state.searchFilters[key];
        state.openThreadId = null;
        state.checkedIds = [];
        const visible = getVisibleThreads();
        state.selectedThreadId = visible[0] ? visible[0].id : null;
        syncAll(`[data-action="toggle-search-filter-opt"][data-filter-key="${key}"]`, sourceMount);
      }
    } else if (action === 'clear-search-filters') {
      const fromEmpty = Boolean(btn.closest('.gq-zero-state'));
      state.searchFilters = { unread: false, hasAttachments: false, receipts: false };
      if (fromEmpty) {
        state.searchQuery = '';
        eachMount((mount) => {
          const input = mount.querySelector('[data-search-input]');
          if (input) input.value = '';
        });
      }
      state.openThreadId = null;
      const visible = getVisibleThreads();
      state.selectedThreadId = visible[0] ? visible[0].id : null;
      syncAll();
    } else if (action === 'toggle-check') {
      e.stopPropagation();
      const threadId = btn.dataset.threadId;
      if (!threadId) return;
      const idx = state.checkedIds.indexOf(threadId);
      if (idx === -1) state.checkedIds.push(threadId);
      else state.checkedIds.splice(idx, 1);
      updateMainContent(`[data-action="toggle-check"][data-thread-id="${threadId}"]`, sourceMount);
      updateDockButtons();
      syncGlobalReset();
    } else if (action === 'nav') {
      state.nav = btn.dataset.navId;
      state.openThreadId = null;
      state.whyFocusOpen = false;
      state.settingsOpen = false;
      state.searchFilterOpen = false;
      state.checkedIds = [];
      state.selectedFile = null;
      state.replyOpen = false;
      const visible = getVisibleThreads();
      state.selectedThreadId = visible[0] ? visible[0].id : null;
      syncAll();
      announce(tr().announce.opened(tr().nav[state.nav] || state.nav));
    } else if (action === 'filter') {
      state.filter = btn.dataset.filterOpt;
      state.whyFocusOpen = false;
      state.searchFilterOpen = false;
      state.openThreadId = null;
      state.checkedIds = [];
      const visible = getVisibleThreads();
      state.selectedThreadId = visible[0] ? visible[0].id : null;
      syncAll();
      announce(tr().announce.filtered(tr().filters[state.filter] || state.filter));
    } else if (action === 'toggle-why') {
      state.whyFocusOpen = !state.whyFocusOpen;
      updateFilterUI();
      updateWhyPopover();
    } else if (action === 'demote-focus') {
      demoteFromFocus(btn.dataset.threadId);
    } else if (action === 'open-thread') {
      openThread(btn.dataset.threadId, sourceMount);
    } else if (action === 'open-file') {
      openThread(btn.dataset.threadId, sourceMount, btn.dataset.fileName);
    } else if (action === 'toggle-file') {
      const same =
        state.selectedFile &&
        state.selectedFile.threadId === btn.dataset.threadId &&
        state.selectedFile.name === btn.dataset.fileName;
      state.selectedFile = same ? null : { threadId: btn.dataset.threadId, name: btn.dataset.fileName };
      updateMainContent(`[data-action="toggle-file"][data-file-name="${btn.dataset.fileName}"]`, sourceMount);
    } else if (action === 'back') {
      const prevId = state.openThreadId;
      state.openThreadId = null;
      state.selectedFile = null;
      state.replyOpen = false;
      syncAll(prevId ? `[data-action="open-thread"][data-thread-id="${prevId}"]` : null, sourceMount);
    } else if (action === 'qa-archive') {
      commitCardWithAnimation(btn.dataset.threadId, 'archive');
    } else if (action === 'qa-snooze') {
      commitCardWithAnimation(btn.dataset.threadId, 'snooze');
    } else if (action === 'qa-toggle-read') {
      triageThread('toggle-read', btn.dataset.threadId);
    } else if (action === 'thread-toggle-read') {
      triageThread('toggle-read', btn.dataset.threadId);
      const targetMount = getActiveMount(sourceMount);
      const toggleBtn = targetMount ? targetMount.querySelector('[data-action="thread-toggle-read"]') : null;
      if (toggleBtn) toggleBtn.focus();
    } else if (action === 'qa-toggle-star') {
      triageThread('star', btn.dataset.threadId);
    } else if (action === 'dock-archive') {
      const checkedVisible = !state.openThreadId ? getCheckedVisibleThreads() : [];
      if (checkedVisible.length > 0) {
        commitCardsWithAnimation(checkedVisible.map((t) => t.id), 'archive');
      } else {
        const t = getActiveTarget();
        if (t && !state.openThreadId) commitCardWithAnimation(t.id, 'archive');
        else triageThread('archive');
      }
    } else if (action === 'dock-star') {
      triageThread('star');
    } else if (action === 'dock-reply') {
      triageThread('reply');
    } else if (action === 'cycle-dial') {
      if (splitViewport.dataset.skipDialClick === 'true') {
        delete splitViewport.dataset.skipDialClick;
        return;
      }
      setSnoozeStep(state.snoozeStep + 1);
    } else if (action === 'snooze-chip') {
      const idx = Number(btn.dataset.snoozeIdx);
      setSnoozeStep(idx);
      const checkedVisible = !state.openThreadId ? getCheckedVisibleThreads() : [];
      if (checkedVisible.length > 0) {
        commitCardsWithAnimation(checkedVisible.map((t) => t.id), 'snooze');
      } else {
        const t = getActiveTarget();
        if (t && !state.openThreadId) commitCardWithAnimation(t.id, 'snooze');
        else triageThread('snooze');
      }
    } else if (action === 'cancel-reply') {
      state.replyOpen = false;
      state.replyDraft = '';
      updateMainContent('[data-action="dock-reply"]', sourceMount);
    } else if (action === 'undo') {
      undoLast();
    } else if (action === 'reset') {
      resetDemo();
    }
  });

  // Live search & reply inputs (mirror value across sibling layer without stealing focus)
  splitViewport.addEventListener('input', (e) => {
    if (e.target.matches('[data-search-input]')) {
      state.searchQuery = e.target.value;
      eachMount((mount) => {
        const input = mount.querySelector('[data-search-input]');
        if (input && input !== e.target) input.value = state.searchQuery;
      });
      if (state.openThreadId) state.openThreadId = null;
      updateFilterUI();
      updateMainContent();
      updateDockButtons();
      syncGlobalReset();
    } else if (e.target.matches('[data-reply-input]')) {
      state.replyDraft = e.target.value;
      eachMount((mount) => {
        const input = mount.querySelector('[data-reply-input]');
        if (input && input !== e.target) input.value = state.replyDraft;
      });
    }
  });

  splitViewport.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-reply-form]')) return;
    e.preventDefault();
    const sourceMount = e.target.closest('[data-gq-app]');
    const t = state.openThreadId ? getThreadById(state.openThreadId) : null;
    const replyText = state.replyDraft.trim();
    if (!t || !replyText) return;
    t.replied = true;
    t.sentReplies.push({ text: replyText });
    state.replyOpen = false;
    state.replyDraft = '';
    const sbPayload = { kind: 'replied', sender: t.sender };
    showSnackbar(sbPayload, false);
    syncAll('[data-action="back"]', sourceMount);
    announce(formatSnackbarMessage(sbPayload));
  });

  // Close settings popover, search filter popover, and Legacy snooze dropdown on outside click
  document.addEventListener('click', (e) => {
    if (
      state.settingsOpen &&
      !e.target.closest('.gq-settings-wrap') &&
      !e.target.closest('[data-action="toggle-settings"]') &&
      !e.target.closest('.gq-studio-lang-toggle')
    ) {
      state.settingsOpen = false;
      updateSettingsUI();
    }
    if (
      state.searchFilterOpen &&
      !e.target.closest('[data-search-wrap]') &&
      !e.target.closest('.gq-studio-lang-toggle')
    ) {
      state.searchFilterOpen = false;
      updateSearchFilterUI();
    }
    if (
      state.legacy.snoozeMenu &&
      !e.target.closest('.gq-legacy-snooze-wrap') &&
      !e.target.closest('.gq-studio-lang-toggle')
    ) {
      state.legacy.snoozeMenu = null;
      renderLegacyMain();
    }
  });

  if (globalResetBtn) {
    globalResetBtn.addEventListener('click', resetDemo);
  }

  function getShortcutTargetIds(allowBulk) {
    if (state.openThreadId) return [state.openThreadId];
    const visible = getVisibleThreads();
    if (hoveredThreadId && visible.some((t) => t.id === hoveredThreadId)) {
      return [hoveredThreadId];
    }
    if (allowBulk) {
      const checkedVisible = getCheckedVisibleThreads();
      if (checkedVisible.length > 0) return checkedVisible.map((t) => t.id);
    }
    const active = getActiveTarget();
    return active ? [active.id] : [];
  }

  // ── Keyboard Shortcuts (Hover-First E / S / K / R + Z Undo) ──
  window.addEventListener('keydown', (e) => {
    if (state.view === 'before') {
      if (e.key === 'Escape') {
        if (state.legacy.snoozeMenu) {
          const prev = state.legacy.snoozeMenu;
          state.legacy.snoozeMenu = null;
          const focusSel =
            prev.anchor === 'row' && prev.rowId
              ? `[data-legacy-action="open-snooze-menu"][data-anchor="row"][data-row-id="${prev.rowId}"]`
              : '[data-legacy-action="open-snooze-menu"][data-anchor="toolbar"]';
          renderLegacyMain(focusSel);
          e.preventDefault();
        } else if (state.legacy.openThreadId) {
          state.legacy.openThreadId = null;
          renderLegacyMain('[data-legacy-action="open-thread"]');
          syncGlobalReset();
          e.preventDefault();
        }
      }
      return;
    }
    if (state.view !== 'after') return;
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);

    if (e.key === 'Escape') {
      const dialFocused = Boolean(e.target && e.target.closest && e.target.closest('[data-dial-wrap]'));
      if (dialHovered || dialFocused) {
        dialTooltipDismissed = true;
        syncDialTooltipState();
      }
      if (state.searchFilterOpen) {
        state.searchFilterOpen = false;
        updateSearchFilterUI();
        e.preventDefault();
      } else if (state.settingsOpen) {
        state.settingsOpen = false;
        updateSettingsUI();
        e.preventDefault();
      } else if (state.replyOpen) {
        state.replyOpen = false;
        state.replyDraft = '';
        updateMainContent('[data-action="dock-reply"]');
        e.preventDefault();
      } else if (state.whyFocusOpen) {
        state.whyFocusOpen = false;
        updateFilterUI();
        updateWhyPopover();
        e.preventDefault();
      } else if (state.openThreadId) {
        state.openThreadId = null;
        state.selectedFile = null;
        syncAll();
        e.preventDefault();
      }
      return;
    }

    if (e.target && e.target.closest && e.target.closest('[data-action="cycle-dial"]')) {
      if (e.key === 'ArrowLeft') {
        setSnoozeStep(state.snoozeStep - 1);
        e.preventDefault();
        return;
      }
      if (e.key === 'ArrowRight') {
        setSnoozeStep(state.snoozeStep + 1);
        e.preventDefault();
        return;
      }
    }

    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key.toLowerCase();
    if (key === 'e') {
      const ids = getShortcutTargetIds(true);
      if (ids.length && !state.openThreadId) commitCardsWithAnimation(ids, 'archive');
      else if (ids.length) triageThreads('archive', ids);
      e.preventDefault();
    } else if (key === 's') {
      const ids = getShortcutTargetIds(true);
      if (ids.length && !state.openThreadId) commitCardsWithAnimation(ids, 'snooze');
      else if (ids.length) triageThreads('snooze', ids);
      e.preventDefault();
    } else if (key === 'k') {
      const ids = getShortcutTargetIds(false);
      if (ids.length) triageThread('star', ids[0]);
      e.preventDefault();
    } else if (key === 'r') {
      const ids = getShortcutTargetIds(false);
      if (ids.length) triageThread('reply', ids[0]);
      e.preventDefault();
    } else if (key === 'z') {
      undoLast();
      e.preventDefault();
    }
  });

  window.addEventListener('resize', () => {
    updateSplitUI();
    requestAnimationFrame(positionFilterIndicator);
  });

  // ── Init ──
  renderShellOnce();
  splitViewport.addEventListener('mouseover', (e) => {
    if (e.target && e.target.closest && e.target.closest('.gq-snackbar')) {
      pauseSnackbarTimer();
    }
  });
  splitViewport.addEventListener('mouseout', (e) => {
    if (
      e.target &&
      e.target.closest &&
      e.target.closest('.gq-snackbar') &&
      !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.gq-snackbar'))
    ) {
      resumeSnackbarTimer();
    }
  });
  splitViewport.addEventListener('focusin', (e) => {
    if (e.target && e.target.closest && e.target.closest('.gq-snackbar')) {
      pauseSnackbarTimer();
    }
  });
  splitViewport.addEventListener('focusout', (e) => {
    if (
      e.target &&
      e.target.closest &&
      e.target.closest('.gq-snackbar') &&
      !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.gq-snackbar'))
    ) {
      resumeSnackbarTimer();
    }
  });
  // ── Legacy Gmail Delegated Listeners ──
  if (legacyMain) {
    legacyMain.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-legacy-action]');
      if (!btn) return;
      const action = btn.dataset.legacyAction;
      if (action === 'open-thread') {
        state.legacy.snoozeMenu = null;
        state.legacy.openThreadId = btn.dataset.rowId || 'elena-roadmap';
        state.legacy.selectedIds = [];
        renderLegacyMain('[data-legacy-action="back"]');
        syncGlobalReset();
        announce(tr().announce.opened(getThreadCopy(getThreadById('elena-roadmap')).subject));
      } else if (action === 'back') {
        state.legacy.snoozeMenu = null;
        state.legacy.openThreadId = null;
        renderLegacyMain('[data-legacy-action="open-thread"]');
        syncGlobalReset();
      } else if (action === 'toggle-select') {
        const rowId = btn.dataset.rowId;
        if (!rowId) return;
        state.legacy.snoozeMenu = null;
        const idx = state.legacy.selectedIds.indexOf(rowId);
        if (idx === -1) state.legacy.selectedIds.push(rowId);
        else state.legacy.selectedIds.splice(idx, 1);
        renderLegacyMain(`[data-legacy-action="toggle-select"][data-row-id="${rowId}"]`);
      } else if (action === 'archive') {
        legacyTriage('archive');
      } else if (action === 'row-archive') {
        const rowId = btn.dataset.rowId;
        if (!rowId) return;
        legacyTriage('archive', [rowId]);
      } else if (action === 'open-snooze-menu') {
        e.stopPropagation();
        const anchor = btn.dataset.anchor || 'toolbar';
        const rowId = btn.dataset.rowId || null;
        const cur = state.legacy.snoozeMenu;
        const isSame = cur && cur.anchor === anchor && cur.rowId === rowId;
        if (isSame) {
          state.legacy.snoozeMenu = null;
          const focusSel =
            anchor === 'row' && rowId
              ? `[data-legacy-action="open-snooze-menu"][data-anchor="row"][data-row-id="${rowId}"]`
              : '[data-legacy-action="open-snooze-menu"][data-anchor="toolbar"]';
          renderLegacyMain(focusSel);
        } else {
          state.legacy.snoozeMenu = { anchor, rowId };
          renderLegacyMain('.gq-legacy-snooze-opt');
        }
      } else if (action === 'snooze-pick') {
        e.stopPropagation();
        const step = Number(btn.dataset.snoozeStep);
        const rowId = btn.dataset.rowId || null;
        legacyTriage('snooze', rowId ? [rowId] : null, Number.isFinite(step) ? step : 1);
      } else if (action === 'undo') {
        legacyUndo();
      }
    });

    legacyMain.addEventListener('mouseover', (e) => {
      if (e.target && e.target.closest && e.target.closest('.gq-legacy-toast')) {
        pauseLegacyToastTimer();
      }
    });
    legacyMain.addEventListener('mouseout', (e) => {
      if (
        e.target &&
        e.target.closest &&
        e.target.closest('.gq-legacy-toast') &&
        !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.gq-legacy-toast'))
      ) {
        resumeLegacyToastTimer();
      }
    });
    legacyMain.addEventListener('focusin', (e) => {
      if (e.target && e.target.closest && e.target.closest('.gq-legacy-toast')) {
        pauseLegacyToastTimer();
      }
    });
    legacyMain.addEventListener('focusout', (e) => {
      if (
        e.target &&
        e.target.closest &&
        e.target.closest('.gq-legacy-toast') &&
        !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.gq-legacy-toast'))
      ) {
        resumeLegacyToastTimer();
      }
    });
  }

  if (legacyInboxNavEl) {
    legacyInboxNavEl.addEventListener('click', () => {
      if (state.legacy.openThreadId || state.legacy.snoozeMenu) {
        state.legacy.snoozeMenu = null;
        state.legacy.openThreadId = null;
        renderLegacyMain();
        syncGlobalReset();
      }
    });
  }

  syncAll();
  setTimeout(positionFilterIndicator, 60);
})();
