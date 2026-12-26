/* ==========================================================================
   GMAIL QUIET — MATERIAL 3 TACTILE STUDY
   Single-surface interactive controller with spring gestures, live search,
   shared-element sliding pills, hover quick-actions, and Undo recovery.
   ========================================================================== */
(function initGmailQuiet() {
  const shell = document.getElementById('gmail-quiet');
  if (!shell) return;

  const windowEl = shell.querySelector('.gq-window');
  const appMount = shell.querySelector('[data-gq-app]');
  const beforeStage = shell.querySelector('.gq-before-stage');
  const afterStage = shell.querySelector('.gq-after-stage');
  const liveRegion = document.getElementById('gq-live-status');
  const globalResetBtn = document.getElementById('gq-global-reset');
  const modeButtons = Array.from(shell.querySelectorAll('.gq-mode-btn'));

  if (!windowEl || !appMount) return;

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

  const SNOOZE_DETENTS = [
    { label: 'Later Today', snackbarUntil: 'Today 4 PM', full: 'Later Today (4:00 PM)' },
    { label: 'Tomorrow', snackbarUntil: 'Tomorrow 9 AM', full: 'Tomorrow (9:00 AM)' },
    { label: 'Next Week', snackbarUntil: 'Next Mon 9 AM', full: 'Next Week (Mon 9:00 AM)' },
  ];

  const NAV_ITEMS = [
    { id: 'inbox', label: 'Inbox', icon: 'inbox' },
    { id: 'starred', label: 'Starred', icon: 'star' },
    { id: 'snoozed', label: 'Snoozed', icon: 'schedule' },
    { id: 'sent', label: 'Sent', icon: 'send' },
    { id: 'drafts', label: 'Drafts', icon: 'draft' },
  ];

  const INITIAL_THREADS = [
    {
      id: 'elena-roadmap',
      sender: 'Elena Rostova',
      role: 'Design Spec',
      subject: 'Urgent: Q1 Product Roadmap',
      subline: 'Design Spec — Ready for sign-off before 3 PM',
      time: '11:05 AM',
      bucket: 'focus',
      urgent: true,
      quiet: false,
      showInFocusReceded: false,
      unread: true,
      starred: false,
      focusReason: 'Direct human thread with due date & attachment',
      attachments: [
        {
          name: 'Q1_Roadmap.pdf',
          kind: 'pdf',
          icon: 'picture_as_pdf',
          size: '2.4 MB',
          meta: 'PDF · 8 pages · Q1 launch schedule & milestones',
        },
        {
          name: 'Product Deck',
          kind: 'deck',
          icon: 'slideshow',
          size: '14 slides',
          meta: 'Slides · 14 frames · Quiet Surface review deck',
        },
      ],
      decisions: [
        'Sign-off deadline: Thu 3:00 PM',
        'Lock Q1 priority inbox & swipe triage scope',
        'Review Product Deck before design crit',
      ],
      body: [
        'Hi Tomas — I trimmed the Q1 roadmap to focus on calmer hierarchy and predictable swipe controls. Both Q1_Roadmap.pdf and the Product Deck are pinned above.',
        'If the schedule and Material 3 tonal hierarchy feel right to you, reply before 3 PM Thursday so we can share them with the review team.',
      ],
    },
    {
      id: 'david-spec',
      sender: 'David Kim',
      role: 'Design Spec',
      subject: 'Q1 Design Spec & Surface Tokens',
      subline: 'Design Spec — Updated Material 3 tonal roles for final check',
      time: '10:42 AM',
      bucket: 'focus',
      urgent: false,
      quiet: false,
      showInFocusReceded: false,
      unread: true,
      starred: false,
      focusReason: 'Direct teammate mention awaiting feedback',
      attachments: [],
      decisions: [
        'Confirm Light #F7F5F0 and Dark #141416 containers',
        'Verify >= 4.8:1 WCAG AA contrast on receded rows',
      ],
      body: [
        'Updated the spec with nested Material 3 tonal containers and verified Dark mode secondary ink at #C4C6D0 across receded receipts.',
        'Let me know if the card lift and quiet receipt recession feel balanced before handoff.',
      ],
    },
    {
      id: 'marcus-proofs',
      sender: 'Marcus Lin',
      role: 'Design Partner',
      subject: 'Print Packaging Proofs — Final Bleed Check',
      subline: 'Waiting — Print shop confirming matte paper stock by Fri AM',
      time: 'Yesterday',
      bucket: 'waiting',
      urgent: false,
      quiet: false,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      focusReason: '',
      attachments: [
        {
          name: 'packaging_proof_r3.pdf',
          kind: 'pdf',
          icon: 'picture_as_pdf',
          size: '3.1 MB',
          meta: 'PDF · 4 pages · CMYK dieline & fold marks',
        },
      ],
      decisions: [
        'Waiting on printer stock confirmation',
        'No action needed until Fri AM reply',
      ],
      body: [
        'Uploaded the round-three packaging proof with corrected bleed margins. The print shop expects to confirm matte stock availability by Friday morning.',
        'Keeping this in Waiting so it stays visible without crowding Focus.',
      ],
    },
    {
      id: 'acme-billing',
      sender: 'Acme Billing',
      role: 'Receipt',
      subject: 'Invoice #4821-904 · December Workspace Plan',
      subline: 'Receipt — $15.00 USD paid · Auto-filed to Quiet Receipts',
      time: '9:48 AM',
      bucket: 'receipt',
      urgent: false,
      quiet: true,
      showInFocusReceded: true,
      unread: false,
      starred: false,
      focusReason: '',
      attachments: [],
      decisions: ['Paid $15.00 USD · Dec 24', 'Invoice #4821-904 archived for records'],
      body: [
        'Thank you for your payment of $15.00 USD to Acme Billing for your December workspace plan.',
        'No reply is required. Routine receipts stay visually recessed inside a quieter tonal container.',
      ],
    },
    {
      id: 'apple-receipt',
      sender: 'Apple Store',
      role: 'Receipt',
      subject: 'Order W904218 — USB-C Woven Cable',
      subline: 'Receipt — Standard delivery scheduled for Friday',
      time: 'Yesterday',
      bucket: 'receipt',
      urgent: false,
      quiet: true,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      focusReason: '',
      attachments: [],
      decisions: ['Order W904218 · Arriving Friday', 'Auto-filed to Quiet Receipts'],
      body: [
        'We received your order W904218 for one USB-C Woven Charge Cable (2 m). Standard delivery is estimated for Friday.',
        'Stored quietly inside All so important work stays easy to scan.',
      ],
    },
    {
      id: 'fedex-delivery',
      sender: 'FedEx Delivery',
      role: 'Delivery',
      subject: 'Out for delivery: Package #7849-2210',
      subline: 'Delivery — Arriving today before 5:00 PM at front desk',
      time: '10:21 AM',
      bucket: 'other',
      urgent: false,
      quiet: true,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      focusReason: '',
      attachments: [],
      decisions: ['Estimated arrival: Today before 5:00 PM', 'No signature required'],
      body: [
        'Package #7849-2210 is out for delivery and scheduled to arrive at the front desk before 5:00 PM today.',
        'Kept out of Focus so shipping alerts stay searchable without interrupting priority threads.',
      ],
    },
    {
      id: 'ux-weekly',
      sender: 'UX Weekly',
      role: 'Newsletter',
      subject: 'Issue #214: Designing calmer interfaces at scale',
      subline: 'Newsletter — 8 case studies on typography, motion, and grid systems',
      time: '10:18 AM',
      bucket: 'other',
      urgent: false,
      quiet: true,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      focusReason: '',
      attachments: [],
      decisions: ['Weekly reading · Saved in All', 'No action required'],
      body: [
        'This week’s issue explores tonal hierarchy, restrained color roles, and tactile micro-interactions across everyday productivity tools.',
        'Newsletters stay tucked into All for relaxed reading later.',
      ],
    },
    {
      id: 'calendar-sync',
      sender: 'Google Calendar',
      role: 'Calendar',
      subject: 'Reminder: Weekly Design Sync @ 11:00 AM',
      subline: 'Calendar — Video call link and agenda notes attached',
      time: '8:30 AM',
      bucket: 'other',
      urgent: false,
      quiet: true,
      showInFocusReceded: false,
      unread: false,
      starred: false,
      focusReason: '',
      attachments: [],
      decisions: ['Starts at 11:00 AM today', 'Agenda shared with design team'],
      body: [
        'Weekly Design Sync starts at 11:00 AM with the shared agenda and video link ready in the invite.',
        'Grouped calmly inside All so reminders remain easy to find without crowding Focus.',
      ],
    },
  ];

  function cloneThreads() {
    return INITIAL_THREADS.map((t) => ({
      ...t,
      status: 'inbox',
      snoozedUntil: null,
      replied: false,
    }));
  }

  const state = {
    view: 'after',
    theme: 'light',
    nav: 'inbox',
    filter: 'focus',
    searchQuery: '',
    whyFocusOpen: false,
    settingsOpen: false,
    openThreadId: null,
    selectedThreadId: 'elena-roadmap',
    selectedFile: null,
    replyOpen: false,
    replyDraft: '',
    snoozeStep: 1, // Default: Tomorrow (0deg)
    threads: cloneThreads(),
    history: [],
    snackbar: null,
    restoredId: null,
  };

  let snackbarTimer = null;
  let suppressClickUntil = 0;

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

  function matchesSearch(t) {
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      t.sender.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.subline.toLowerCase().includes(q)
    );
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
      return state.threads.filter((t) => t.status !== 'archived' && t.starred && matchesSearch(t));
    }
    if (state.nav === 'snoozed') {
      return state.threads.filter((t) => t.status === 'snoozed' && matchesSearch(t));
    }
    if (state.nav === 'sent') {
      return state.threads.filter((t) => t.replied && matchesSearch(t));
    }
    if (state.nav === 'drafts') {
      return [];
    }
    return state.threads.filter((t) => {
      if (t.status !== 'inbox' || !matchesSearch(t)) return false;
      if (state.filter === 'focus') {
        return t.bucket === 'focus' || t.showInFocusReceded;
      }
      if (state.filter === 'waiting') return t.bucket === 'waiting';
      return true;
    });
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
      state.threads.some((t) => t.status !== 'inbox' || t.starred || t.replied)
    );
  }

  // ── Mount Static Window Shell Once so Spring Transitions Animate In Place ──
  function renderShellOnce() {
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
      <button type="button" class="gq-nav-btn" data-action="nav" data-nav-id="${item.id}" aria-label="${item.label}">
        <span class="gq-nav-icon">${icon(item.icon, { filled: item.id === state.nav })}</span>
        <span class="gq-nav-label">${item.label}</span>
        <span class="gq-nav-count" data-nav-count="${item.id}"></span>
      </button>`
    ).join('');

    const chipsHtml = SNOOZE_DETENTS.map(
      (d, idx) => `
      <button
        type="button"
        class="gq-snooze-chip"
        data-action="snooze-chip"
        data-snooze-idx="${idx}"
        aria-pressed="${state.snoozeStep === idx}"
        aria-label="${d.label} — snooze until ${d.snackbarUntil}"
      >
        ${icon('schedule', { small: true })}
        <span>${d.label}</span>
      </button>`
    ).join('');

    appMount.innerHTML = `
      <div class="gq-macos-bar" aria-hidden="true">
        <div class="gq-traffic-lights">
          <span class="gq-mac-dot gq-mac-dot--close"></span>
          <span class="gq-mac-dot gq-mac-dot--min"></span>
          <span class="gq-mac-dot gq-mac-dot--max"></span>
        </div>
      </div>

      <div class="gq-topbar">
        <div class="gq-brand">
          ${gmailLogoSvg}
          <span class="gq-brand-text">Gmail Quiet</span>
        </div>

        <div class="gq-search-wrap">
          ${icon('search')}
          <input
            type="search"
            class="gq-search-input"
            data-search-input
            placeholder="Search mail"
            aria-label="Search mail"
            autocomplete="off"
          >
          <button type="button" class="gq-search-tune" data-action="toggle-settings" aria-label="Search options and shortcuts">
            ${icon('tune')}
          </button>
        </div>

        <div class="gq-topbar-actions">
          <div class="gq-sunmoon-toggle" role="group" aria-label="Color theme">
            <button type="button" class="gq-sunmoon-btn" data-action="set-theme" data-theme-target="light" aria-pressed="true" aria-label="Light mode">
              ${icon('light_mode', { small: true })}
            </button>
            <button type="button" class="gq-sunmoon-btn" data-action="set-theme" data-theme-target="dark" aria-pressed="false" aria-label="Dark mode">
              ${icon('dark_mode', { small: true })}
            </button>
          </div>

          <div class="gq-settings-wrap">
            <button type="button" class="gq-icon-circle-btn" data-action="toggle-settings" aria-expanded="false" aria-controls="gq-settings-popover" aria-label="Settings and keyboard shortcuts">
              ${icon('settings')}
            </button>
            <div id="gq-settings-popover" class="gq-settings-popover" role="region" aria-label="Gestures and keyboard shortcuts" hidden>
              <p class="gq-settings-title">Gestures &amp; Shortcuts</p>
              <ul class="gq-shortcut-list" role="list">
                <li class="gq-shortcut-row"><span>Archive card</span><span class="gq-kbd">Swipe → · E</span></li>
                <li class="gq-shortcut-row"><span>Snooze card</span><span class="gq-kbd">Swipe ← · S</span></li>
                <li class="gq-shortcut-row"><span>Star / unstar</span><span class="gq-kbd">K</span></li>
                <li class="gq-shortcut-row"><span>Quick reply</span><span class="gq-kbd">R</span></li>
                <li class="gq-shortcut-row"><span>Undo last action</span><span class="gq-kbd">Z</span></li>
                <li class="gq-shortcut-row"><span>Close view / popover</span><span class="gq-kbd">Esc</span></li>
              </ul>
            </div>
          </div>

          <span class="gq-avatar" role="img" aria-label="Tomas Chen">${avatarSvg}</span>
        </div>
      </div>

      <div class="gq-workspace">
        <nav class="gq-nav-rail" aria-label="Mail folders" style="--nav-index: 0;">
          <span class="gq-nav-indicator" aria-hidden="true"></span>
          ${navHtml}
        </nav>

        <div class="gq-main-col">
          <div class="gq-filter-bar" data-filter-bar>
            <div class="gq-filter-group" role="group" aria-label="Inbox filter mode">
              <span class="gq-filter-indicator" aria-hidden="true"></span>
              <button type="button" class="gq-filter-btn" data-action="filter" data-filter-opt="focus" aria-pressed="true">
                ${icon('target', { small: true })}
                <span>Focus</span>
                <span class="gq-filter-count" data-filter-count="focus">2</span>
              </button>
              <button type="button" class="gq-filter-btn" data-action="filter" data-filter-opt="all" aria-pressed="false">
                ${icon('layers', { small: true })}
                <span>All</span>
                <span class="gq-filter-count" data-filter-count="all">8</span>
              </button>
              <button type="button" class="gq-filter-btn" data-action="filter" data-filter-opt="waiting" aria-pressed="false">
                ${icon('schedule', { small: true })}
                <span>Waiting</span>
                <span class="gq-filter-count" data-filter-count="waiting">1</span>
              </button>
            </div>

            <button type="button" class="gq-why-btn" data-action="toggle-why" aria-expanded="false" aria-controls="gq-why-region" aria-label="Why Focus? Explain priority rules">
              ${icon('info', { small: true })}
              <span>Why Focus?</span>
            </button>
          </div>

          <div id="gq-why-region" data-why-region></div>

          <div class="gq-content-slot" data-content-slot></div>

          <div class="gq-dock" role="toolbar" aria-label="Tactile triage dock">
            <div class="gq-dock-controls">
              <button type="button" class="gq-dock-icon-btn" data-action="dock-archive" aria-label="Archive current email, shortcut E">
                ${icon('archive')}
              </button>

              <button type="button" class="gq-dial-btn" data-action="cycle-dial" aria-label="Rotary snooze dial: Tomorrow (9:00 AM). Click, drag, or use arrow keys to switch preset.">
                <svg class="gq-dial-ticks" viewBox="0 0 50 50" aria-hidden="true">
                  <circle data-dial-tick="0" cx="10.5" cy="11.5" r="2" fill="currentColor"></circle>
                  <circle data-dial-tick="1" cx="25" cy="5.5" r="2" fill="currentColor"></circle>
                  <circle data-dial-tick="2" cx="39.5" cy="11.5" r="2" fill="currentColor"></circle>
                </svg>
                <span class="gq-dial-knob" aria-hidden="true">
                  <span class="gq-dial-needle"></span>
                </span>
              </button>

              <div class="gq-snooze-chips" role="group" aria-label="One-click snooze presets">
                ${chipsHtml}
              </div>

              <button type="button" class="gq-dock-icon-btn gq-dock-icon-btn--star" data-action="dock-star" aria-pressed="false" aria-label="Star current email, shortcut K">
                <span data-dock-star-icon>${icon('star')}</span>
              </button>

              <button type="button" class="gq-dock-icon-btn" data-action="dock-reply" aria-label="Reply to current email, shortcut R">
                ${icon('reply')}
              </button>
            </div>

            <div class="gq-dock-feedback" data-dock-feedback></div>
          </div>
        </div>
      </div>
    `;
  }

  // ── Granular In-Place Updaters (Preserves CSS Spring Transitions) ──
  function updateThemeUI() {
    windowEl.dataset.theme = state.theme;
    appMount.querySelectorAll('.gq-sunmoon-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeTarget === state.theme));
    });
  }

  function updateNavUI() {
    windowEl.dataset.nav = state.nav;
    const navRail = appMount.querySelector('.gq-nav-rail');
    const idx = Math.max(0, NAV_ITEMS.findIndex((item) => item.id === state.nav));
    if (navRail) navRail.style.setProperty('--nav-index', String(idx));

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

    appMount.querySelectorAll('.gq-nav-btn').forEach((btn) => {
      const id = btn.dataset.navId;
      const isActive = id === state.nav;
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
      const itemMeta = NAV_ITEMS.find((n) => n.id === id);
      const iconSlot = btn.querySelector('.gq-nav-icon');
      if (iconSlot && itemMeta) {
        iconSlot.innerHTML = icon(itemMeta.icon, { filled: isActive });
      }
      const countEl = btn.querySelector('[data-nav-count]');
      if (countEl) countEl.textContent = countMap[id] || '';
    });
  }

  function positionFilterIndicator() {
    const group = appMount.querySelector('.gq-filter-group');
    const indicator = appMount.querySelector('.gq-filter-indicator');
    const activeBtn = appMount.querySelector(`.gq-filter-btn[data-filter-opt="${state.filter}"]`);
    if (!group || !indicator || !activeBtn) return;
    const x = activeBtn.offsetLeft;
    const w = activeBtn.offsetWidth;
    indicator.style.transform = `translateX(${x}px)`;
    indicator.style.width = `${w}px`;
  }

  function updateFilterUI() {
    windowEl.dataset.filter = state.filter;
    const filterBar = appMount.querySelector('[data-filter-bar]');
    if (filterBar) {
      filterBar.hidden = state.nav !== 'inbox' || Boolean(state.openThreadId);
    }

    const counts = {
      focus: getFilterCount('focus'),
      all: getFilterCount('all'),
      waiting: getFilterCount('waiting'),
    };
    ['focus', 'all', 'waiting'].forEach((key) => {
      const btn = appMount.querySelector(`.gq-filter-btn[data-filter-opt="${key}"]`);
      const countEl = appMount.querySelector(`[data-filter-count="${key}"]`);
      if (btn) {
        btn.setAttribute('aria-pressed', String(state.filter === key));
        btn.setAttribute('aria-label', `${key[0].toUpperCase() + key.slice(1)} ${counts[key]} email${counts[key] === 1 ? '' : 's'}`);
      }
      if (countEl) countEl.textContent = String(counts[key]);
    });

    const whyBtn = appMount.querySelector('[data-action="toggle-why"]');
    if (whyBtn) {
      whyBtn.hidden = state.filter !== 'focus';
      whyBtn.setAttribute('aria-expanded', String(state.whyFocusOpen));
    }

    requestAnimationFrame(positionFilterIndicator);
  }

  function updateWhyPopover() {
    const region = appMount.querySelector('[data-why-region]');
    if (!region) return;
    const show = state.whyFocusOpen && state.nav === 'inbox' && state.filter === 'focus' && !state.openThreadId;
    if (!show) {
      region.innerHTML = '';
      return;
    }
    const target = state.threads.find((t) => t.status === 'inbox' && t.bucket === 'focus' && t.focusReason);
    if (!target) {
      region.innerHTML = `
        <div class="gq-why-popover" role="region" aria-label="Focus explanation">
          <div class="gq-why-copy">
            <span class="gq-why-eyebrow">Why Focus?</span>
            <span class="gq-why-reason">No active priority threads right now. Receipts stay recessed quietly below.</span>
          </div>
        </div>`;
      return;
    }
    region.innerHTML = `
      <div class="gq-why-popover" role="region" aria-label="Focus explanation for ${escapeHtml(target.subject)}">
        <div class="gq-why-copy">
          <span class="gq-why-eyebrow">Why Focus? · ${escapeHtml(target.sender)}</span>
          <span class="gq-why-reason">${escapeHtml(target.focusReason)}</span>
        </div>
        <button type="button" class="gq-demote-btn" data-action="demote-focus" data-thread-id="${escapeHtml(target.id)}" aria-label="Move out of Focus: ${escapeHtml(target.subject)}">
          Move out of Focus
        </button>
      </div>`;
  }

  function updateSnoozeUI() {
    windowEl.dataset.snoozeStep = String(state.snoozeStep);
    const detent = SNOOZE_DETENTS[state.snoozeStep];
    const dialBtn = appMount.querySelector('[data-action="cycle-dial"]');
    if (dialBtn) {
      dialBtn.setAttribute(
        'aria-label',
        `Rotary snooze dial: ${detent.full}. Click, drag, or use arrow keys to preview preset.`
      );
      dialBtn.querySelectorAll('[data-dial-tick]').forEach((dot) => {
        dot.classList.toggle('gq-dial-tick--active', Number(dot.dataset.dialTick) === state.snoozeStep);
      });
    }
    appMount.querySelectorAll('.gq-snooze-chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(Number(chip.dataset.snoozeIdx) === state.snoozeStep));
    });
  }

  function updateDockButtons() {
    const target = getActiveTarget();
    const disabled = !target;
    const archBtn = appMount.querySelector('[data-action="dock-archive"]');
    const starBtn = appMount.querySelector('[data-action="dock-star"]');
    const starSlot = appMount.querySelector('[data-dock-star-icon]');
    const replyBtn = appMount.querySelector('[data-action="dock-reply"]');

    if (archBtn) archBtn.disabled = disabled;
    if (replyBtn) replyBtn.disabled = disabled;
    if (starBtn) {
      starBtn.disabled = disabled;
      const isStarred = Boolean(target && target.starred);
      starBtn.setAttribute('aria-pressed', String(isStarred));
      starBtn.setAttribute('aria-label', isStarred ? 'Remove star from current email, shortcut K' : 'Star current email, shortcut K');
      if (starSlot) starSlot.innerHTML = icon('star', { filled: isStarred });
    }
    appMount.querySelectorAll('.gq-snooze-chip').forEach((chip) => {
      chip.disabled = disabled;
    });
  }

  function updateDockFeedback() {
    const slot = appMount.querySelector('[data-dock-feedback]');
    if (!slot) return;
    if (state.snackbar) {
      const undoBtn = state.snackbar.canUndo
        ? `<button type="button" class="gq-snackbar-undo" data-action="undo" aria-label="Undo last action, shortcut Z">${icon('undo', { small: true })}<span>Undo</span></button>`
        : '';
      slot.innerHTML = `
        <div class="gq-snackbar" role="status">
          <span class="gq-snackbar-text">${escapeHtml(state.snackbar.message)}</span>
          ${undoBtn}
        </div>`;
    } else {
      slot.innerHTML = `<span class="gq-dock-hint">Swipe cards or use dial</span>`;
    }
  }

  function updateSettingsUI() {
    const pop = appMount.querySelector('#gq-settings-popover');
    const btns = appMount.querySelectorAll('[data-action="toggle-settings"]');
    if (pop) pop.hidden = !state.settingsOpen;
    btns.forEach((b) => {
      if (b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', String(state.settingsOpen));
    });
  }

  function syncGlobalReset() {
    if (globalResetBtn) globalResetBtn.hidden = !hasChanges();
  }

  // ── Content Slot Templates (Inbox Cards / Reading View / Empty State) ──
  function renderAttachmentChips(thread) {
    if (!thread.attachments.length || thread.quiet) return '';
    return `
      <div class="gq-chip-row" aria-label="Attachments for ${escapeHtml(thread.subject)}">
        ${thread.attachments
          .map(
            (f) => `
          <button
            type="button"
            class="gq-att-chip gq-att-chip--${escapeHtml(f.kind)}"
            data-action="open-file"
            data-thread-id="${escapeHtml(thread.id)}"
            data-file-name="${escapeHtml(f.name)}"
            aria-label="${escapeHtml(f.name)} (${escapeHtml(f.size)}) — preview attachment"
          >
            ${icon(f.icon, { small: true })}
            <span>${escapeHtml(f.name)}</span>
          </button>`
          )
          .join('')}
      </div>`;
  }

  function renderCardListHTML() {
    const visible = getVisibleThreads();
    const activeTarget = getActiveTarget();

    if (visible.length === 0) {
      const emptyCopy = {
        focus: { title: 'Focus clear', desc: 'Priority threads are handled. No clutter left behind.' },
        all: { title: 'Inbox quiet', desc: 'Every message is archived or snoozed cleanly.' },
        waiting: { title: 'Nothing waiting', desc: 'No replies pending right now.' },
        starred: { title: 'No starred threads', desc: 'Click any star icon or press K to save an important thread here.' },
        snoozed: { title: 'Nothing snoozed', desc: 'Swipe a card left or click Later Today / Tomorrow / Next Week.' },
        sent: { title: 'No sent replies yet', desc: 'Open a thread and click Reply (or press R) to send a quick response.' },
        drafts: { title: 'No drafts saved', desc: 'Your draft tray is completely calm.' },
      };
      const key = state.nav === 'inbox' ? state.filter : state.nav;
      const meta = emptyCopy[key] || emptyCopy.all;
      return `
        <div class="gq-zero-state">
          <span class="gq-zero-mark" aria-hidden="true">${icon('check')}</span>
          <h3 class="gq-zero-title">${escapeHtml(meta.title)}</h3>
          <p class="gq-zero-desc">${escapeHtml(meta.desc)}</p>
          <div class="gq-zero-actions">
            ${state.history.length > 0 ? '<button type="button" class="gq-zero-btn" data-action="undo">Undo last</button>' : ''}
            ${hasChanges() ? '<button type="button" class="gq-zero-btn gq-zero-btn--primary" data-action="reset">Reset demo</button>' : ''}
          </div>
        </div>`;
    }

    let insertedQuietDivider = false;
    const items = visible
      .map((t) => {
        const dividerHtml =
          state.nav === 'inbox' && state.filter === 'focus' && t.quiet && !insertedQuietDivider
            ? ((insertedQuietDivider = true), '<li class="gq-quiet-divider"><span>Quietly filed below</span></li>')
            : '';
        const isElevated = !t.quiet;
        const isSelected = activeTarget && activeTarget.id === t.id && !t.quiet;
        const isRestored = state.restoredId === t.id;
        const faceClasses = [
          'gq-card-face',
          isElevated ? 'gq-card-face--elevated' : 'gq-card-face--quiet',
          !t.unread ? 'gq-card-face--read' : '',
          isSelected ? 'gq-card-face--selected' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const readIcon = t.unread ? 'mark_email_read' : 'mark_email_unread';
        const readLabel = t.unread ? `Mark as read: ${t.subject}` : `Mark as unread: ${t.subject}`;
        const sublineText = t.status === 'snoozed' && t.snoozedUntil ? `Snoozed until ${t.snoozedUntil} · ${t.subline}` : t.subline;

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
                  class="gq-card-trigger"
                  data-action="open-thread"
                  data-thread-id="${escapeHtml(t.id)}"
                  aria-label="${escapeHtml(t.sender)} — ${escapeHtml(t.subject)}, ${escapeHtml(t.time)}"
                >
                  <span class="gq-card-main">
                    <span class="gq-card-title">${escapeHtml(t.sender)} — ${escapeHtml(t.subject)}</span>
                    <span class="gq-card-subline">${escapeHtml(sublineText)}</span>
                  </span>
                  <time class="gq-card-time">${escapeHtml(t.time)}</time>
                </button>

                ${renderAttachmentChips(t)}

                <div class="gq-quick-actions" role="group" aria-label="Quick actions for ${escapeHtml(t.subject)}">
                  <button type="button" class="gq-qa-btn" data-action="qa-archive" data-thread-id="${escapeHtml(t.id)}" aria-label="Archive ${escapeHtml(t.subject)}">
                    ${icon('archive', { small: true })}
                  </button>
                  <button type="button" class="gq-qa-btn" data-action="qa-snooze" data-thread-id="${escapeHtml(t.id)}" aria-label="Snooze ${escapeHtml(t.subject)}">
                    ${icon('schedule', { small: true })}
                  </button>
                  <button type="button" class="gq-qa-btn" data-action="qa-toggle-read" data-thread-id="${escapeHtml(t.id)}" aria-label="${escapeHtml(readLabel)}">
                    ${icon(readIcon, { small: true })}
                  </button>
                  <button type="button" class="gq-qa-btn gq-qa-btn--star" data-action="qa-toggle-star" data-thread-id="${escapeHtml(t.id)}" aria-pressed="${t.starred ? 'true' : 'false'}" aria-label="${t.starred ? 'Remove star from' : 'Star'} ${escapeHtml(t.subject)}">
                    ${icon('star', { small: true, filled: t.starred })}
                  </button>
                </div>
              </div>
            </div>
          </li>`;
      })
      .join('');

    return `<ul class="gq-card-list" role="list">${items}</ul>`;
  }

  function renderReadingHTML(thread) {
    const activeFileObj =
      state.selectedFile && state.selectedFile.threadId === thread.id
        ? thread.attachments.find((f) => f.name === state.selectedFile.name) || null
        : null;

    const filesHtml = thread.attachments.length
      ? `<div class="gq-file-cards">
          ${thread.attachments
            .map((f) => {
              const active = activeFileObj && activeFileObj.name === f.name;
              return `
              <button
                type="button"
                class="gq-file-card gq-file-card--${escapeHtml(f.kind)}"
                data-action="toggle-file"
                data-thread-id="${escapeHtml(thread.id)}"
                data-file-name="${escapeHtml(f.name)}"
                aria-pressed="${active ? 'true' : 'false'}"
                aria-label="${escapeHtml(f.name)} (${escapeHtml(f.size)}) — preview attachment"
              >
                ${icon(f.icon, { small: true })}
                <span class="gq-file-card-name">${escapeHtml(f.name)}</span>
                <span class="gq-file-size">${escapeHtml(f.size)}</span>
              </button>`;
            })
            .join('')}
        </div>`
      : '<p class="gq-file-empty">No attachments on this thread.</p>';

    const previewHtml = activeFileObj
      ? `<div class="gq-file-preview-strip" role="status">
          <span><strong>${escapeHtml(activeFileObj.name)}</strong></span>
          <span class="gq-file-preview-meta">${escapeHtml(activeFileObj.meta)}</span>
        </div>`
      : '';

    const replyHtml = state.replyOpen
      ? `<form class="gq-reply-bar" data-reply-form>
          <label class="sr-only" for="gq-reply-input">Quick reply</label>
          <input
            id="gq-reply-input"
            type="text"
            class="gq-reply-input"
            data-reply-input
            value="${escapeHtml(state.replyDraft)}"
            placeholder="Write a quick reply to ${escapeHtml(thread.sender)}…"
            autocomplete="off"
          >
          <button type="button" class="gq-reply-cancel" data-action="cancel-reply">Cancel</button>
          <button type="submit" class="gq-reply-send">Send</button>
        </form>`
      : '';

    return `
      <div class="gq-reading-view">
        <div class="gq-reading-nav">
          <button type="button" class="gq-back-btn" data-action="back" aria-label="Back to inbox">
            ${icon('arrow_back', { small: true })}
            <span>Inbox</span>
          </button>
          <span class="gq-card-time">${escapeHtml(thread.time)}</span>
        </div>

        <div class="gq-reading-head">
          <div>
            <h2 class="gq-reading-title">${escapeHtml(thread.subject)}</h2>
            <div class="gq-reading-meta"><strong>${escapeHtml(thread.sender)}</strong> · ${escapeHtml(thread.role)}</div>
          </div>
        </div>

        <div class="gq-pinned-grid">
          <div class="gq-pinned-panel">
            <p class="gq-pinned-label">Pinned File Tray</p>
            ${filesHtml}
          </div>
          <div class="gq-pinned-panel">
            <p class="gq-pinned-label">Key Decisions</p>
            <ul class="gq-decisions-list" role="list">
              ${thread.decisions.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
            </ul>
          </div>
        </div>

        ${previewHtml}

        <div class="gq-reading-body">
          ${thread.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
        </div>

        ${replyHtml}
      </div>`;
  }

  function updateMainContent(focusSelector) {
    const slot = appMount.querySelector('[data-content-slot]');
    if (!slot) return;
    windowEl.dataset.screen = state.openThreadId ? 'thread' : 'inbox';
    const openThread = state.openThreadId ? getThreadById(state.openThreadId) : null;
    slot.innerHTML = openThread ? renderReadingHTML(openThread) : renderCardListHTML();
    state.restoredId = null;

    if (focusSelector) {
      const target = appMount.querySelector(focusSelector);
      if (target) target.focus();
    }
  }

  function syncAll(focusSelector) {
    updateThemeUI();
    updateNavUI();
    updateFilterUI();
    updateWhyPopover();
    updateMainContent(focusSelector);
    updateSnoozeUI();
    updateDockButtons();
    updateDockFeedback();
    updateSettingsUI();
    syncGlobalReset();
  }

  // ── Snackbar Helper ──
  function clearSnackbarTimer() {
    if (snackbarTimer) {
      clearTimeout(snackbarTimer);
      snackbarTimer = null;
    }
  }

  function showSnackbar(message, canUndo) {
    clearSnackbarTimer();
    state.snackbar = { message, canUndo: Boolean(canUndo) };
    updateDockFeedback();
    snackbarTimer = setTimeout(() => {
      snackbarTimer = null;
      state.snackbar = null;
      updateDockFeedback();
    }, 6500);
  }

  // ── Actions ──
  function snapshotThread(t, label) {
    return {
      threadId: t.id,
      prevStatus: t.status,
      prevBucket: t.bucket,
      prevUrgent: t.urgent,
      prevQuiet: t.quiet,
      prevShowInFocusReceded: t.showInFocusReceded,
      prevStarred: t.starred,
      prevUnread: t.unread,
      prevSnoozedUntil: t.snoozedUntil,
      label,
    };
  }

  function triageThread(kind, threadId) {
    const target = threadId ? getThreadById(threadId) : getActiveTarget();
    if (!target) return;

    if (kind === 'archive' || kind === 'snooze') {
      const detent = SNOOZE_DETENTS[state.snoozeStep];
      state.history.push(snapshotThread(target, kind === 'archive' ? 'Archived' : 'Snoozed'));
      const wasReceipt = target.quiet;
      target.status = kind === 'archive' ? 'archived' : 'snoozed';
      target.snoozedUntil = kind === 'snooze' ? detent.snackbarUntil : null;
      state.openThreadId = null;
      state.whyFocusOpen = false;
      state.selectedFile = null;
      state.replyOpen = false;
      state.replyDraft = '';
      const remaining = getVisibleThreads();
      state.selectedThreadId = remaining[0] ? remaining[0].id : null;

      const msg =
        kind === 'archive'
          ? wasReceipt
            ? 'Receipt archived'
            : 'Email archived'
          : `Snoozed until ${detent.snackbarUntil}`;

      showSnackbar(msg, true);
      syncAll();
      announce(`${msg} — Undo`);
      return;
    }

    if (kind === 'star') {
      state.history.push(snapshotThread(target, target.starred ? 'Unstarred' : 'Starred'));
      target.starred = !target.starred;
      syncAll();
      announce(target.starred ? `Starred ${target.subject}` : `Removed star from ${target.subject}`);
      return;
    }

    if (kind === 'toggle-read') {
      state.history.push(snapshotThread(target, target.unread ? 'Marked read' : 'Marked unread'));
      target.unread = !target.unread;
      syncAll();
      announce(target.unread ? `Marked unread: ${target.subject}` : `Marked read: ${target.subject}`);
      return;
    }

    if (kind === 'reply') {
      state.openThreadId = target.id;
      state.selectedThreadId = target.id;
      state.whyFocusOpen = false;
      state.selectedFile = null;
      state.replyOpen = true;
      syncAll('[data-reply-input]');
      announce(`Replying to ${target.sender}`);
    }
  }

  function demoteFromFocus(threadId) {
    const target = getThreadById(threadId);
    if (!target) return;
    state.history.push(snapshotThread(target, 'Moved out of Focus'));
    target.bucket = 'other';
    target.urgent = false;
    state.whyFocusOpen = false;
    const remaining = getVisibleThreads();
    state.selectedThreadId = remaining[0] ? remaining[0].id : null;
    showSnackbar('Moved out of Focus', true);
    syncAll('[data-action="undo"]');
    announce('Moved out of Focus — Undo');
  }

  function undoLast() {
    const entry = state.history.pop();
    if (!entry) return;
    const t = getThreadById(entry.threadId);
    if (!t) return;
    clearSnackbarTimer();
    state.snackbar = null;
    t.status = entry.prevStatus;
    t.bucket = entry.prevBucket;
    t.urgent = entry.prevUrgent;
    t.quiet = entry.prevQuiet;
    t.showInFocusReceded = entry.prevShowInFocusReceded;
    t.starred = entry.prevStarred;
    t.unread = entry.prevUnread;
    t.snoozedUntil = entry.prevSnoozedUntil;
    state.selectedThreadId = t.id;
    state.restoredId = t.id;
    syncAll();
    announce(`Undid ${entry.label.toLowerCase()} · ${t.sender}`);
  }

  function resetDemo() {
    clearSnackbarTimer();
    state.snackbar = null;
    state.threads = cloneThreads();
    state.history = [];
    state.nav = 'inbox';
    state.filter = 'focus';
    state.searchQuery = '';
    state.whyFocusOpen = false;
    state.settingsOpen = false;
    state.openThreadId = null;
    state.selectedThreadId = 'elena-roadmap';
    state.selectedFile = null;
    state.replyOpen = false;
    state.replyDraft = '';
    state.snoozeStep = 1;
    const searchInput = appMount.querySelector('[data-search-input]');
    if (searchInput) searchInput.value = '';
    syncAll();
    announce('Demo reset to Focus inbox');
  }

  function setSnoozeStep(nextStep) {
    state.snoozeStep = ((nextStep % SNOOZE_DETENTS.length) + SNOOZE_DETENTS.length) % SNOOZE_DETENTS.length;
    updateSnoozeUI();
    announce(`Snooze preset: ${SNOOZE_DETENTS[state.snoozeStep].full}`);
  }

  function commitCardWithAnimation(threadId, kind) {
    if (reducedMotionMq.matches) {
      triageThread(kind, threadId);
      return;
    }
    const card = appMount.querySelector(`[data-swipe-card="${threadId}"]`);
    const item = appMount.querySelector(`[data-thread-item="${threadId}"]`);
    const wrap = appMount.querySelector(`[data-swipe-wrap="${threadId}"]`);
    if (!card || !item || !wrap) {
      triageThread(kind, threadId);
      return;
    }
    wrap.dataset.swipeDir = kind === 'archive' ? 'right' : 'left';
    card.classList.remove('is-dragging', 'is-spring-back');
    card.classList.add(kind === 'archive' ? 'is-commit-right' : 'is-commit-left');
    setTimeout(() => {
      item.style.maxHeight = `${item.offsetHeight}px`;
      void item.offsetHeight;
      item.classList.add('gq-card-item--collapsing');
      setTimeout(() => triageThread(kind, threadId), 190);
    }, 170);
  }

  // ── Swipe-to-Triage Pointer / Drag Gesture Controller ──
  let swipe = null;

  appMount.addEventListener('pointerdown', (e) => {
    const card = e.target.closest('[data-swipe-card]');
    if (!card) return;
    if (e.target.closest('.gq-att-chip, .gq-qa-btn')) return;
    if (e.button && e.button !== 0) return;

    const threadId = card.dataset.swipeCard;
    const wrap = card.closest('[data-swipe-wrap]');
    swipe = {
      card,
      wrap,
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
      if (Math.abs(rawDx) > 8 && Math.abs(rawDx) > Math.abs(rawDy)) {
        swipe.locked = true;
        swipe.card.classList.add('is-dragging');
        swipe.card.classList.remove('is-spring-back');
        if (swipe.card.setPointerCapture) {
          try {
            swipe.card.setPointerCapture(swipe.pointerId);
          } catch (_) {
            // ignore synthetic pointer events without capture
          }
        }
      } else if (Math.abs(rawDy) > 12) {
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

    swipe.card.style.transform = `translateX(${visualDx}px)`;
    swipe.wrap.dataset.swipeDir = rawDx >= 0 ? 'right' : 'left';
    swipe.wrap.style.setProperty('--swipe-scale', badgeScale.toFixed(3));
    swipe.wrap.classList.toggle('is-swipe-commit', abs > SWIPE_THRESHOLD);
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
    current.card.classList.remove('is-dragging');
    current.card.classList.add('is-spring-back');
    current.card.style.transform = 'translateX(0px)';
    current.wrap.classList.remove('is-swipe-commit');
    current.wrap.style.setProperty('--swipe-scale', '0.8');
    setTimeout(() => {
      if (!current.wrap.classList.contains('is-dragging')) {
        delete current.wrap.dataset.swipeDir;
      }
      current.card.classList.remove('is-spring-back');
    }, reducedMotionMq.matches ? 0 : 380);
  }

  window.addEventListener('pointerup', endSwipe);
  window.addEventListener('pointercancel', endSwipe);

  // ── Rotary Dial Drag ──
  let dialDrag = null;
  appMount.addEventListener('pointerdown', (e) => {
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
      const clamped = Math.max(0, Math.min(SNOOZE_DETENTS.length - 1, dialDrag.startStep + offset));
      if (clamped !== state.snoozeStep) setSnoozeStep(clamped);
    }
  });

  window.addEventListener('pointerup', () => {
    if (!dialDrag) return;
    const moved = dialDrag.moved;
    dialDrag = null;
    if (moved) appMount.dataset.skipDialClick = 'true';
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
      if (next === 'after') requestAnimationFrame(positionFilterIndicator);
      announce(next === 'after' ? 'Showing After: Quiet Surface' : 'Showing Before: Legacy Gmail');
    });
  });

  // ── Delegated Clicks inside Material 3 Window ──
  appMount.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (Date.now() < suppressClickUntil && (action === 'open-thread' || action === 'open-file')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (action === 'set-theme') {
      state.theme = btn.dataset.themeTarget === 'dark' ? 'dark' : 'light';
      updateThemeUI();
      announce(state.theme === 'dark' ? 'Switched to Dark mode' : 'Switched to Light mode');
    } else if (action === 'toggle-settings') {
      state.settingsOpen = !state.settingsOpen;
      updateSettingsUI();
    } else if (action === 'nav') {
      state.nav = btn.dataset.navId;
      state.openThreadId = null;
      state.whyFocusOpen = false;
      state.settingsOpen = false;
      state.selectedFile = null;
      state.replyOpen = false;
      const visible = getVisibleThreads();
      state.selectedThreadId = visible[0] ? visible[0].id : null;
      syncAll();
      announce(`Opened ${state.nav}`);
    } else if (action === 'filter') {
      state.filter = btn.dataset.filterOpt;
      state.whyFocusOpen = false;
      state.openThreadId = null;
      const visible = getVisibleThreads();
      state.selectedThreadId = visible[0] ? visible[0].id : null;
      syncAll();
      announce(`Filtered to ${state.filter}`);
    } else if (action === 'toggle-why') {
      state.whyFocusOpen = !state.whyFocusOpen;
      updateFilterUI();
      updateWhyPopover();
    } else if (action === 'demote-focus') {
      demoteFromFocus(btn.dataset.threadId);
    } else if (action === 'open-thread') {
      const t = getThreadById(btn.dataset.threadId);
      if (!t) return;
      state.openThreadId = t.id;
      state.selectedThreadId = t.id;
      state.whyFocusOpen = false;
      state.selectedFile = null;
      state.replyOpen = false;
      syncAll('[data-action="back"]');
      announce(`Opened ${t.subject}`);
    } else if (action === 'open-file') {
      const t = getThreadById(btn.dataset.threadId);
      if (!t) return;
      state.openThreadId = t.id;
      state.selectedThreadId = t.id;
      state.whyFocusOpen = false;
      state.selectedFile = { threadId: t.id, name: btn.dataset.fileName };
      state.replyOpen = false;
      syncAll('[data-action="back"]');
      announce(`Previewing ${btn.dataset.fileName}`);
    } else if (action === 'toggle-file') {
      const same =
        state.selectedFile &&
        state.selectedFile.threadId === btn.dataset.threadId &&
        state.selectedFile.name === btn.dataset.fileName;
      state.selectedFile = same ? null : { threadId: btn.dataset.threadId, name: btn.dataset.fileName };
      updateMainContent(`[data-action="toggle-file"][data-file-name="${btn.dataset.fileName}"]`);
    } else if (action === 'back') {
      const prevId = state.openThreadId;
      state.openThreadId = null;
      state.selectedFile = null;
      state.replyOpen = false;
      syncAll(prevId ? `[data-action="open-thread"][data-thread-id="${prevId}"]` : null);
    } else if (action === 'qa-archive') {
      commitCardWithAnimation(btn.dataset.threadId, 'archive');
    } else if (action === 'qa-snooze') {
      commitCardWithAnimation(btn.dataset.threadId, 'snooze');
    } else if (action === 'qa-toggle-read') {
      triageThread('toggle-read', btn.dataset.threadId);
    } else if (action === 'qa-toggle-star') {
      triageThread('star', btn.dataset.threadId);
    } else if (action === 'dock-archive') {
      const t = getActiveTarget();
      if (t && !state.openThreadId) commitCardWithAnimation(t.id, 'archive');
      else triageThread('archive');
    } else if (action === 'dock-star') {
      triageThread('star');
    } else if (action === 'dock-reply') {
      triageThread('reply');
    } else if (action === 'cycle-dial') {
      if (appMount.dataset.skipDialClick === 'true') {
        delete appMount.dataset.skipDialClick;
        return;
      }
      setSnoozeStep(state.snoozeStep + 1);
    } else if (action === 'snooze-chip') {
      const idx = Number(btn.dataset.snoozeIdx);
      setSnoozeStep(idx);
      const t = getActiveTarget();
      if (t && !state.openThreadId) commitCardWithAnimation(t.id, 'snooze');
      else triageThread('snooze');
    } else if (action === 'cancel-reply') {
      state.replyOpen = false;
      state.replyDraft = '';
      updateMainContent('[data-action="dock-reply"]');
    } else if (action === 'undo') {
      undoLast();
    } else if (action === 'reset') {
      resetDemo();
    }
  });

  // Live search input (preserves focus cleanly)
  appMount.addEventListener('input', (e) => {
    if (e.target.matches('[data-search-input]')) {
      state.searchQuery = e.target.value;
      updateMainContent();
      updateDockButtons();
    } else if (e.target.matches('[data-reply-input]')) {
      state.replyDraft = e.target.value;
    }
  });

  appMount.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-reply-form]')) return;
    e.preventDefault();
    const t = state.openThreadId ? getThreadById(state.openThreadId) : null;
    if (!t || !state.replyDraft.trim()) return;
    t.replied = true;
    state.replyOpen = false;
    state.replyDraft = '';
    showSnackbar(`Reply sent to ${t.sender}`, false);
    syncAll('[data-action="back"]');
    announce(`Reply sent to ${t.sender}`);
  });

  // Close settings popover on outside click
  document.addEventListener('click', (e) => {
    if (state.settingsOpen && !e.target.closest('.gq-settings-wrap') && !e.target.closest('[data-action="toggle-settings"]')) {
      state.settingsOpen = false;
      updateSettingsUI();
    }
  });

  if (globalResetBtn) {
    globalResetBtn.addEventListener('click', resetDemo);
  }

  // ── Keyboard Shortcuts ──
  window.addEventListener('keydown', (e) => {
    if (state.view !== 'after') return;
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);

    if (e.key === 'Escape') {
      if (state.settingsOpen) {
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
      const t = getActiveTarget();
      if (t && !state.openThreadId) commitCardWithAnimation(t.id, 'archive');
      else triageThread('archive');
      e.preventDefault();
    } else if (key === 's') {
      const t = getActiveTarget();
      if (t && !state.openThreadId) commitCardWithAnimation(t.id, 'snooze');
      else triageThread('snooze');
      e.preventDefault();
    } else if (key === 'k') {
      triageThread('star');
      e.preventDefault();
    } else if (key === 'r') {
      triageThread('reply');
      e.preventDefault();
    } else if (key === 'z') {
      undoLast();
      e.preventDefault();
    }
  });

  window.addEventListener('resize', () => {
    requestAnimationFrame(positionFilterIndicator);
  });

  // ── Init ──
  renderShellOnce();
  syncAll();
  setTimeout(positionFilterIndicator, 60);
})();
