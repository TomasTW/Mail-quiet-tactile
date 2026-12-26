/* ==========================================================================
   GMAIL QUIET — TACTILE CRAFT EDITION
   Single-source-of-truth interactive controller rendering pixel-aligned
   Warm Google Paper (light) and Swiss Tactile Dark (dark) surfaces.
   ========================================================================== */
(function initGmailQuietApp() {
  const section = document.getElementById('gmail-quiet');
  if (!section) return;

  const frame = section.querySelector('.gq-frame');
  const afterStage = section.querySelector('.gq-after-stage');
  const darkSurface = section.querySelector('[data-gq-surface="dark"]');
  const lightSurface = section.querySelector('[data-gq-surface="light"]');
  const dividerHandle = section.querySelector('.gq-divider-handle');
  const beforeStage = section.querySelector('.gq-before-stage');
  const liveRegion = document.getElementById('gq-live-status');
  const globalResetBtn = document.getElementById('gq-global-reset');
  const themeButtons = Array.from(section.querySelectorAll('.gq-theme-btn'));
  const modeButtons = Array.from(section.querySelectorAll('.gq-mode-btn'));
  const mobileThemeButtons = Array.from(section.querySelectorAll('.gq-mobile-theme-btn'));

  if (!frame || !afterStage || !darkSurface || !lightSurface) return;

  const MIN_SPLIT = 8;
  const MAX_SPLIT = 92;

  const FILTER_HEADINGS = {
    focus: 'Priority — Focus',
    all: 'All Inbox',
    waiting: 'Waiting — Awaiting Reply',
  };

  if (document.fonts && document.fonts.load) {
    const checkMaterialSymbols = () => {
      const hasLoadedFace = Array.from(document.fonts).some(
        (face) =>
          face.family.replace(/['"]/g, '') === 'Material Symbols Rounded' &&
          face.status === 'loaded'
      );
      if (hasLoadedFace) {
        document.documentElement.classList.add('has-material-symbols');
      }
    };
    document.fonts.load('400 20px "Material Symbols Rounded"').then(checkMaterialSymbols).catch(() => {});
    document.fonts.ready.then(checkMaterialSymbols).catch(() => {});
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener('loadingdone', checkMaterialSymbols);
    }
  }

  const M3_ICON_SVGS = {
    inbox:
      '<path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M3 13h5l2 3h4l2-3h5"/>',
    star:
      '<polygon points="12 3 14.9 8.8 21.3 9.7 16.6 14.2 17.7 20.6 12 17.6 6.3 20.6 7.4 14.2 2.7 9.7 9.1 8.8 12 3"/>',
    send:
      '<path d="M21 3 14.2 21l-3.6-7.6L3 9.8 21 3Z"/><line x1="21" y1="3" x2="10.6" y2="13.4"/>',
    draft:
      '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><polyline points="14 3 14 8 19 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>',
    chat_bubble:
      '<path d="M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z"/>',
    groups:
      '<circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9.5" r="2.2"/><path d="M17.2 14.5a4.5 4.5 0 0 1 3.8 4.5"/>',
    videocam:
      '<rect x="3" y="6" width="13" height="12" rx="2.5"/><polygon points="16 10 21 7 21 17 16 14"/>',
    search:
      '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>',
    tune:
      '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="11" cy="17" r="2"/>',
    archive:
      '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><line x1="10" y1="13" x2="14" y2="13"/>',
    schedule:
      '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    bookmark:
      '<path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4Z"/>',
    reply:
      '<polyline points="9 14 4 9 9 4"/><path d="M20 20v-6a5 5 0 0 0-5-5H4"/>',
    arrow_back:
      '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="11 18 5 12 11 6"/>',
    check:
      '<polyline points="20 6 9 17 4 12"/>',
    info:
      '<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  };

  function renderM3Icon(name, filled) {
    let svgInner = M3_ICON_SVGS[name] || '';
    let fillAttr = filled ? 'currentColor' : 'none';
    if (name === 'inbox' && filled) {
      svgInner =
        '<path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M3 13h5l2 3h4l2-3h5v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="currentColor" stroke="none"/>';
      fillAttr = 'none';
    }
    const cls = filled ? 'gq-m3-icon gq-m3-icon--filled' : 'gq-m3-icon';
    return `<span class="${cls}" aria-hidden="true"><span class="material-symbols-rounded">${name}</span><svg class="gq-m3-svg" width="18" height="18" viewBox="0 0 24 24" fill="${fillAttr}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${svgInner}</svg></span>`;
  }

  const SNOOZE_DETENTS = [
    { label: 'Later Today', short: '4 PM', snackbarUntil: 'Today 4 PM', full: 'Later Today (4:00 PM)' },
    { label: 'Tomorrow', short: 'Tom. 9 AM', snackbarUntil: 'Tomorrow 9 AM', full: 'Tomorrow (9:00 AM)' },
    { label: 'Next Week', short: 'Mon 9 AM', snackbarUntil: 'Next Mon 9 AM', full: 'Next Week (Mon 9:00 AM)' },
  ];

  const INITIAL_THREADS = [
    {
      id: 'elena-roadmap',
      sender: 'Elena Rostova',
      role: 'Product Lead',
      subject: 'Urgent: Q1 Product Roadmap',
      snippet: 'Updated the schedule and quiet inbox scope after yesterday’s review — ready for sign-off before 3 PM.',
      time: '10:14 AM',
      bucket: 'focus',
      urgent: true,
      quiet: false,
      focusReason: 'Direct human thread with due date & attachment',
      attachments: [
        {
          name: 'Roadmap_Q1_v2.pdf',
          kind: 'pdf',
          label: 'PDF',
          size: '2.4 MB',
          meta: 'PDF · 8 pages · Q1 launch schedule',
        },
        {
          name: 'Timeline_2026.csv',
          kind: 'csv',
          label: 'CSV',
          size: '640 KB',
          meta: 'CSV · 14 milestones · Q1–Q4 dates',
        },
      ],
      decisions: [
        'Sign-off deadline: Thu 3:00 PM',
        'Lock Q1 priority inbox & triage scope',
        'Review Timeline_2026.csv before crit',
      ],
      body: [
        'Hi Tomas — I trimmed the Q1 roadmap to focus on calmer scanning and fewer loud labels. Both Roadmap_Q1_v2.pdf and Timeline_2026.csv are pinned above.',
        'If the schedule and hierarchy feel right to you, reply before 3 PM Thursday so we can share them with the review team.',
      ],
    },
    {
      id: 'marcus-proofs',
      sender: 'Marcus Lin',
      role: 'Design Partner',
      subject: 'Print Packaging Proofs — Final Bleed Check',
      snippet: 'Sent the press-ready dieline to the print shop and waiting on matte paper stock confirmation.',
      time: 'Yesterday',
      bucket: 'waiting',
      urgent: false,
      quiet: false,
      attachments: [
        {
          name: 'packaging_proof_r3.pdf',
          kind: 'pdf',
          label: 'PDF',
          size: '3.1 MB',
          meta: 'PDF · 4 pages · CMYK dieline & fold marks',
        },
      ],
      decisions: [
        'Waiting on printer stock confirmation',
        'No action needed until Fri AM reply',
      ],
      body: [
        'I uploaded the round-three packaging proof with the corrected bleed margins. The print shop expects to confirm stock availability by Friday morning.',
        'Keeping this in Waiting so it stays out of your Focus list until they write back.',
      ],
    },
    {
      id: 'acme-billing',
      sender: 'Acme Billing',
      role: 'Billing',
      subject: 'Invoice #4821-904 for December workspace plan ($15.00)',
      snippet: 'Receipt for December workspace plan paid on December 24.',
      time: '9:48 AM',
      bucket: 'receipt',
      urgent: false,
      quiet: true,
      quietTag: 'Receipt',
      attachments: [],
      decisions: [
        'Paid $15.00 · Auto-filed to Receipts',
        'Invoice #4821-904',
      ],
      body: [
        'Thank you for your payment of $15.00 USD to Acme Billing on December 24, 2026 for your December workspace plan.',
        'No reply is required. Routine receipts stay visually quiet so urgent messages remain easy to spot.',
      ],
    },
    {
      id: 'apple-receipt',
      sender: 'Apple Store',
      role: 'Order Update',
      subject: 'Order confirmation W904218 — USB-C Woven Cable',
      snippet: 'Your order is confirmed and scheduled to arrive Friday.',
      time: 'Yesterday',
      bucket: 'receipt',
      urgent: false,
      quiet: true,
      quietTag: 'Receipt',
      attachments: [],
      decisions: [
        'Order W904218 · Arriving Friday',
        'Auto-filed to Receipts',
      ],
      body: [
        'We received your order W904218 for one USB-C Woven Charge Cable (2 m). Standard delivery is estimated for Friday.',
        'Stored quietly below your priority threads for reference when you need it.',
      ],
    },
    {
      id: 'fedex-delivery',
      sender: 'FedEx Delivery',
      role: 'Shipment Update',
      subject: 'Out for delivery: Package #7849-2210',
      snippet: 'Scheduled to arrive today before 5:00 PM at front desk.',
      time: '10:21 AM',
      bucket: 'other',
      urgent: false,
      quiet: true,
      quietTag: 'Delivery',
      attachments: [],
      decisions: [
        'Estimated arrival: Today before 5:00 PM',
        'No signature required',
      ],
      body: [
        'Package #7849-2210 is out for delivery and scheduled to arrive at the front desk before 5:00 PM today.',
        'Filed out of Focus so shipping updates stay easy to find in All without interrupting priority work.',
      ],
    },
    {
      id: 'ux-weekly',
      sender: 'UX Weekly',
      role: 'Newsletter',
      subject: 'Issue #214: Designing calmer interfaces at scale',
      snippet: 'Plus 8 case studies on typography, motion, and grid systems.',
      time: '10:18 AM',
      bucket: 'other',
      urgent: false,
      quiet: true,
      quietTag: 'Newsletter',
      attachments: [],
      decisions: [
        'Weekly reading · Saved in All',
        'No action required',
      ],
      body: [
        'This week’s issue explores calm hierarchy, restrained color roles, and tactile micro-interactions across everyday productivity tools.',
        'Newsletters stay tucked into All so you can read them on your own schedule.',
      ],
    },
    {
      id: 'calendar-sync',
      sender: 'Google Calendar',
      role: 'Calendar Reminder',
      subject: 'Reminder: Weekly Design Sync @ 11:00 AM',
      snippet: 'Video call link and agenda notes attached for attendees.',
      time: '8:30 AM',
      bucket: 'other',
      urgent: false,
      quiet: true,
      quietTag: 'Calendar',
      attachments: [],
      decisions: [
        'Starts at 11:00 AM today',
        'Agenda shared with design team',
      ],
      body: [
        'Weekly Design Sync starts at 11:00 AM with the shared agenda and video link ready in the invite.',
        'Grouped calmly inside All so reminders remain searchable without crowding Focus.',
      ],
    },
    {
      id: 'figma-comment',
      sender: 'Figma',
      role: 'Comment Notification',
      subject: 'Elena Rostova commented on Quiet Surface Exploration',
      snippet: '“Spacing around the bottom bar feels much cleaner now.”',
      time: 'Yesterday',
      bucket: 'other',
      urgent: false,
      quiet: true,
      quietTag: 'Update',
      attachments: [],
      decisions: [
        'Positive feedback on bottom bar spacing',
        'No reply required',
      ],
      body: [
        'Elena left a quick note on the Quiet Surface Exploration frame: “Spacing around the bottom bar feels much cleaner now.”',
        'App notifications stay visually quiet in All until you are ready to review them.',
      ],
    },
  ];

  function cloneThreads() {
    return INITIAL_THREADS.map((t) => ({
      ...t,
      status: 'inbox',
      kept: false,
      replied: false,
      snoozedUntil: null,
    }));
  }

  const state = {
    view: 'after',
    surfaceMode: 'split',
    mobileTheme: 'light',
    splitPct: 50,
    filter: 'focus',
    openThreadId: null,
    selectedThreadId: 'elena-roadmap',
    whyFocusThreadId: null,
    selectedFile: null,
    replyOpen: false,
    replyDraft: '',
    snoozeStep: 0,
    threads: cloneThreads(),
    history: [],
    statusMessage: '',
    lastAction: null,
    snackbar: null,
  };

  let snackbarTimer = null;

  const mobileMq = window.matchMedia('(max-width: 767px)');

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

  function getThreadsForFilter(filterName) {
    return state.threads.filter((t) => {
      if (t.status !== 'inbox') return false;
      if (filterName === 'focus') return t.bucket === 'focus' || t.bucket === 'receipt';
      if (filterName === 'waiting') return t.bucket === 'waiting';
      return true;
    });
  }

  function getVisibleThreads() {
    return getThreadsForFilter(state.filter);
  }

  function getActiveTargetThread() {
    if (state.openThreadId) return getThreadById(state.openThreadId);
    const visible = getVisibleThreads();
    const sel = visible.find((t) => t.id === state.selectedThreadId);
    if (sel) return sel;
    return visible[0] || null;
  }

  function computeDefaultStatus() {
    const visible = getVisibleThreads();
    const urgentCount = visible.filter((t) => t.urgent).length;
    const receiptCount = visible.filter((t) => t.quiet).length;
    if (visible.length === 0) return 'All clear';
    if (state.filter === 'focus') {
      const parts = [];
      if (urgentCount > 0) parts.push(`${urgentCount} urgent`);
      if (receiptCount > 0) parts.push(`${receiptCount} quiet receipt${receiptCount === 1 ? '' : 's'}`);
      return parts.join(' · ') || `${visible.length} thread${visible.length === 1 ? '' : 's'}`;
    }
    if (state.filter === 'waiting') {
      return `${visible.length} awaiting reply`;
    }
    return `${visible.length} thread${visible.length === 1 ? '' : 's'} · balanced view`;
  }

  function hasChanges() {
    return (
      state.history.length > 0 ||
      state.threads.some((t) => t.status !== 'inbox' || t.kept || t.replied)
    );
  }

  function syncGlobalResetVisibility() {
    if (globalResetBtn) {
      globalResetBtn.hidden = !hasChanges();
    }
  }

  function getActiveSurfaceKey() {
    if (mobileMq.matches) {
      return state.mobileTheme === 'light' ? 'light' : 'dark';
    }
    return state.surfaceMode === 'light' ? 'light' : 'dark';
  }

  function syncSurfaceInteractivity() {
    const isBefore = state.view === 'before';
    if (afterStage) {
      afterStage.inert = isBefore;
      if (isBefore) afterStage.setAttribute('aria-hidden', 'true');
      else afterStage.removeAttribute('aria-hidden');
    }
    if (beforeStage) {
      beforeStage.inert = !isBefore;
      if (!isBefore) beforeStage.setAttribute('aria-hidden', 'true');
      else beforeStage.removeAttribute('aria-hidden');
    }

    const activeKey = getActiveSurfaceKey();
    if (activeKey === 'light') {
      lightSurface.inert = false;
      lightSurface.removeAttribute('aria-hidden');
      darkSurface.inert = true;
      darkSurface.setAttribute('aria-hidden', 'true');
    } else {
      darkSurface.inert = false;
      darkSurface.removeAttribute('aria-hidden');
      lightSurface.inert = true;
      lightSurface.setAttribute('aria-hidden', 'true');
    }

    if (dividerHandle) {
      const showDivider = !mobileMq.matches && state.view === 'after' && state.surfaceMode === 'split';
      dividerHandle.tabIndex = showDivider ? 0 : -1;
      dividerHandle.setAttribute('aria-hidden', showDivider ? 'false' : 'true');
    }
  }

  function setSplit(nextPct) {
    state.splitPct = Math.max(MIN_SPLIT, Math.min(MAX_SPLIT, Math.round(nextPct * 10) / 10));
    frame.style.setProperty('--gq-split', `${state.splitPct}%`);
    if (dividerHandle) {
      const rounded = Math.round(state.splitPct);
      dividerHandle.setAttribute('aria-valuenow', String(rounded));
      dividerHandle.setAttribute(
        'aria-valuetext',
        `${rounded}% Material 3 Light mode, ${100 - rounded}% Material 3 Dark mode`
      );
    }
  }

  function renderAttachmentIcon(kind) {
    if (kind === 'csv') return 'gq-file-badge--csv';
    if (kind === 'png') return 'gq-file-badge--png';
    return 'gq-file-badge--pdf';
  }

  function renderInboxHTML(surfaceKey) {
    const visible = getVisibleThreads();
    const activeTarget = getActiveTargetThread();

    if (visible.length === 0) {
      const titleMap = {
        focus: 'Focus clear',
        all: 'Inbox quiet',
        waiting: 'Nothing waiting',
      };
      const descMap = {
        focus: 'You triaged every priority thread. No clutter, no leftover noise.',
        all: 'Every message is archived or snoozed into a calm schedule.',
        waiting: 'No pending replies right now. Switch back to Focus or All.',
      };
      return `
        <div class="gq-stage-main">
          <div class="gq-zero-state">
            <span class="gq-zero-mark" aria-hidden="true">${renderM3Icon('check')}</span>
            <h3 class="gq-zero-title">${escapeHtml(titleMap[state.filter] || 'Inbox quiet')}</h3>
            <p class="gq-zero-desc">${escapeHtml(descMap[state.filter] || 'Everything is calm.')}</p>
            <div class="gq-zero-actions">
              ${state.history.length > 0 ? '<button type="button" class="gq-zero-btn" data-gq-action="undo" aria-label="Undo last action">Undo last</button>' : ''}
              <button type="button" class="gq-zero-btn gq-zero-btn--primary" data-gq-action="reset" aria-label="Reset demo inbox">Reset demo</button>
            </div>
          </div>
        </div>
      `;
    }

    const rowsHtml = visible
      .map((t) => {
        const isSelected = activeTarget && activeTarget.id === t.id && !t.quiet;
        const rowClass = t.urgent
          ? 'gq-row gq-row--urgent'
          : t.quiet
            ? 'gq-row gq-row--quiet'
            : 'gq-row gq-row--standard';
        const dotHtml = t.urgent
          ? '<span class="gq-priority-dot"></span>'
          : t.quiet
            ? '<span class="gq-quiet-dash"></span>'
            : '<span class="gq-waiting-dot"></span>';

        const chipsHtml =
          t.attachments.length > 0 && !t.quiet
            ? `<div class="gq-attachment-tray" aria-label="Attachments for ${escapeHtml(t.subject)}">
                ${t.attachments
                  .map(
                    (f) => `
                  <button
                    type="button"
                    class="gq-attachment-chip"
                    data-gq-action="open-file"
                    data-thread-id="${escapeHtml(t.id)}"
                    data-file-name="${escapeHtml(f.name)}"
                    aria-label="${escapeHtml(f.name)} (${escapeHtml(f.size)}) — preview attachment"
                  >
                    <span class="gq-file-badge ${renderAttachmentIcon(f.kind)}" aria-hidden="true">${escapeHtml(f.label)}</span>
                    <span>${escapeHtml(f.name)}</span>
                    <span class="gq-file-size">${escapeHtml(f.size)}</span>
                  </button>`
                  )
                  .join('')}
              </div>`
            : '';

        const hasWhyControl = t.bucket === 'focus' && Boolean(t.focusReason);
        const isWhyOpen = hasWhyControl && state.whyFocusThreadId === t.id;
        const whyPanelId = `gq-why-panel-${surfaceKey}-${escapeHtml(t.id)}`;
        const whyBtnHtml = hasWhyControl
          ? `<button
              type="button"
              class="gq-why-btn"
              data-gq-action="toggle-why-focus"
              data-thread-id="${escapeHtml(t.id)}"
              aria-expanded="${isWhyOpen ? 'true' : 'false'}"
              aria-controls="${whyPanelId}"
              aria-label="Why Focus? Explain priority for ${escapeHtml(t.subject)}"
            >
              ${renderM3Icon('info')}
              <span>Why Focus?</span>
            </button>`
          : '';

        const footerHtml =
          chipsHtml || whyBtnHtml
            ? `<div class="gq-card-footer">${chipsHtml}${whyBtnHtml}</div>`
            : '';

        const whyPanelHtml = isWhyOpen
          ? `<div id="${whyPanelId}" class="gq-why-panel" role="region" aria-label="Focus explanation for ${escapeHtml(t.subject)}">
              <div class="gq-why-copy">
                <span class="gq-why-eyebrow">Why Focus?</span>
                <span class="gq-why-reason">${escapeHtml(t.focusReason)}</span>
              </div>
              <button
                type="button"
                class="gq-demote-btn"
                data-gq-action="demote-focus"
                data-thread-id="${escapeHtml(t.id)}"
                aria-label="Move out of Focus: ${escapeHtml(t.subject)}"
              >Move out of Focus</button>
            </div>`
          : '';

        if (t.quiet) {
          return `
            <li class="${rowClass}">
              <div class="gq-row-dot-slot" aria-hidden="true">${dotHtml}</div>
              <div class="gq-row-content">
                <button
                  type="button"
                  class="gq-row-trigger"
                  data-gq-action="open-thread"
                  data-thread-id="${escapeHtml(t.id)}"
                  aria-label="${escapeHtml(t.sender)}: ${escapeHtml(t.subject)}, ${escapeHtml(t.quietTag || 'Receipt')}, ${escapeHtml(t.time)}"
                >
                  <span class="gq-row-trigger-main">
                    <span class="gq-sender">${escapeHtml(t.sender)}</span>
                    <span class="gq-subject">${escapeHtml(t.subject)}</span>
                    <span class="gq-quiet-tag">${escapeHtml(t.quietTag || 'Receipt')}</span>
                  </span>
                  <time class="gq-time">${escapeHtml(t.time)}</time>
                </button>
              </div>
            </li>`;
        }

        return `
          <li class="${rowClass}${isSelected ? ' gq-row--selected' : ''}">
            <div class="gq-row-dot-slot" aria-hidden="true">${dotHtml}</div>
            <div class="gq-row-content">
              <button
                type="button"
                class="gq-row-trigger"
                data-gq-action="open-thread"
                data-thread-id="${escapeHtml(t.id)}"
                aria-label="${escapeHtml(t.sender)}: ${escapeHtml(t.subject)}, ${escapeHtml(t.time)}"
              >
                <span class="gq-row-trigger-main">
                  <span class="gq-row-topline">
                    <span class="gq-sender">${escapeHtml(t.sender)}</span>
                    <span class="gq-sender-role">· ${escapeHtml(t.role)}</span>
                    ${t.urgent ? '<span class="gq-urgent-pill">Urgent</span>' : ''}
                    ${t.kept ? '<span class="gq-kept-pill">Kept</span>' : ''}
                    ${t.replied ? '<span class="gq-kept-pill">Replied</span>' : ''}
                  </span>
                  <span class="gq-subject">${escapeHtml(t.subject)}</span>
                  <span class="gq-snippet">${escapeHtml(t.snippet)}</span>
                </span>
                <time class="gq-time">${escapeHtml(t.time)}</time>
              </button>
              ${footerHtml}
              ${whyPanelHtml}
            </div>
          </li>`;
      })
      .join('');

    return `
      <div class="gq-stage-main">
        <ul class="gq-mail-list" role="list">${rowsHtml}</ul>
      </div>
    `;
  }

  function renderReadingHTML(thread, surfaceKey) {
    const replyFieldId = `gq-reply-field-${surfaceKey}-${thread.id}`;
    const activeFileObj =
      state.selectedFile && state.selectedFile.threadId === thread.id
        ? thread.attachments.find((f) => f.name === state.selectedFile.name) || null
        : null;

    const filesHtml =
      thread.attachments.length > 0
        ? `<div class="gq-file-cards">
            ${thread.attachments
              .map((f) => {
                const isActive = activeFileObj && activeFileObj.name === f.name;
                return `
                <button
                  type="button"
                  class="gq-file-card"
                  data-gq-action="toggle-file"
                  data-thread-id="${escapeHtml(thread.id)}"
                  data-file-name="${escapeHtml(f.name)}"
                  aria-pressed="${isActive ? 'true' : 'false'}"
                  aria-label="${escapeHtml(f.name)} (${escapeHtml(f.size)}) — preview attachment"
                >
                  <span class="gq-file-badge ${renderAttachmentIcon(f.kind)}" aria-hidden="true">${escapeHtml(f.label)}</span>
                  <span class="gq-file-card-name">${escapeHtml(f.name)}</span>
                  <span class="gq-file-size">${escapeHtml(f.size)}</span>
                </button>`;
              })
              .join('')}
          </div>`
        : '<p class="gq-file-empty">No files attached to this message.</p>';

    const previewHtml = activeFileObj
      ? `<div class="gq-file-preview-strip" role="status">
          <span><strong>${escapeHtml(activeFileObj.name)}</strong></span>
          <span class="gq-file-preview-meta">${escapeHtml(activeFileObj.meta)}</span>
        </div>`
      : '';

    const replyHtml = state.replyOpen
      ? `<form class="gq-reply-bar" data-gq-reply-form>
          <label class="sr-only" for="${escapeHtml(replyFieldId)}">Quick reply</label>
          <input
            id="${escapeHtml(replyFieldId)}"
            type="text"
            class="gq-reply-input"
            data-gq-reply-input
            value="${escapeHtml(state.replyDraft)}"
            placeholder="Write a quick reply to ${escapeHtml(thread.sender)}…"
            autocomplete="off"
          >
          <button type="button" class="gq-reply-cancel" data-gq-action="cancel-reply" aria-label="Cancel quick reply">Cancel</button>
          <button type="submit" class="gq-reply-send" aria-label="Send quick reply">Send</button>
        </form>`
      : '';

    return `
      <div class="gq-stage-main gq-reading-view">
        <div class="gq-reading-head">
          <div>
            <h3 class="gq-reading-title">${escapeHtml(thread.subject)}</h3>
            <div class="gq-reading-meta">
              <span><strong>${escapeHtml(thread.sender)}</strong> · ${escapeHtml(thread.role)}</span>
              ${thread.urgent ? '<span class="gq-urgent-pill">Urgent</span>' : ''}
              ${thread.kept ? '<span class="gq-kept-pill">Kept</span>' : ''}
              ${thread.replied ? '<span class="gq-kept-pill">Replied</span>' : ''}
            </div>
          </div>
          <time class="gq-time">${escapeHtml(thread.time)}</time>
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
      </div>
    `;
  }

  function renderNavRailHTML() {
    return `
      <nav class="gq-m3-rail" aria-label="Gmail navigation">
        <button type="button" class="gq-rail-item gq-rail-item--active" data-gq-action="rail-inbox" aria-current="page" aria-label="Inbox">
          <span class="gq-rail-indicator">${renderM3Icon('inbox', true)}</span>
          <span class="gq-rail-label">Inbox</span>
        </button>
        <span class="gq-rail-item" aria-hidden="true">
          <span class="gq-rail-indicator">${renderM3Icon('star')}</span>
          <span class="gq-rail-label">Starred</span>
        </span>
        <span class="gq-rail-item" aria-hidden="true">
          <span class="gq-rail-indicator">${renderM3Icon('send')}</span>
          <span class="gq-rail-label">Sent</span>
        </span>
        <span class="gq-rail-item" aria-hidden="true">
          <span class="gq-rail-indicator">${renderM3Icon('draft')}</span>
          <span class="gq-rail-label">Drafts</span>
        </span>
        <span class="gq-rail-divider" aria-hidden="true"></span>
        <span class="gq-rail-item" aria-hidden="true">
          <span class="gq-rail-indicator">${renderM3Icon('chat_bubble')}</span>
          <span class="gq-rail-label">Chat</span>
        </span>
        <span class="gq-rail-item" aria-hidden="true">
          <span class="gq-rail-indicator">${renderM3Icon('groups')}</span>
          <span class="gq-rail-label">Spaces</span>
        </span>
        <span class="gq-rail-item" aria-hidden="true">
          <span class="gq-rail-indicator">${renderM3Icon('videocam')}</span>
          <span class="gq-rail-label">Meet</span>
        </span>
      </nav>
    `;
  }

  function renderCanvasTopbarHTML(openThread) {
    const heading = FILTER_HEADINGS[state.filter] || 'Priority — Focus';
    const statusText = openThread ? state.statusMessage || 'Reading view' : state.statusMessage || computeDefaultStatus();
    const leftHtml = openThread
      ? `<button type="button" class="gq-back-btn" data-gq-action="back" aria-label="Inbox — return to message list">${renderM3Icon('arrow_back')}<span>Inbox</span></button>`
      : `<span class="gq-stream-heading">${escapeHtml(heading)}</span>`;

    const focusCount = getThreadsForFilter('focus').length;
    const allCount = getThreadsForFilter('all').length;
    const waitingCount = getThreadsForFilter('waiting').length;

    return `
      <div class="gq-canvas-topbar">
        <div class="gq-canvas-left">${leftHtml}</div>

        <div class="gq-detent-switch" role="group" aria-label="Inbox filter mode">
          <span class="gq-detent-thumb" aria-hidden="true"></span>
          <button
            type="button"
            class="gq-detent-btn"
            data-gq-action="filter"
            data-filter-opt="focus"
            aria-pressed="${state.filter === 'focus'}"
            aria-label="Focus ${focusCount} email${focusCount === 1 ? '' : 's'}"
          >
            <span>Focus</span><span class="gq-detent-count">${focusCount}</span>
          </button>
          <button
            type="button"
            class="gq-detent-btn"
            data-gq-action="filter"
            data-filter-opt="all"
            aria-pressed="${state.filter === 'all'}"
            aria-label="All ${allCount} email${allCount === 1 ? '' : 's'}"
          >
            <span>All</span><span class="gq-detent-count">${allCount}</span>
          </button>
          <button
            type="button"
            class="gq-detent-btn"
            data-gq-action="filter"
            data-filter-opt="waiting"
            aria-pressed="${state.filter === 'waiting'}"
            aria-label="Waiting ${waitingCount} email${waitingCount === 1 ? '' : 's'}"
          >
            <span>Waiting</span><span class="gq-detent-count">${waitingCount}</span>
          </button>
        </div>

        <span class="gq-stream-status">${escapeHtml(statusText)}</span>
      </div>
    `;
  }

  function renderTriageBarHTML() {
    const detent = SNOOZE_DETENTS[state.snoozeStep];
    const target = getActiveTargetThread();
    const disabledAttr = target ? '' : ' disabled';

    const chipsHtml = SNOOZE_DETENTS.map(
      (d, idx) => `
      <button
        type="button"
        class="gq-snooze-chip"
        data-gq-action="set-snooze-step"
        data-snooze-idx="${idx}"
        aria-pressed="${state.snoozeStep === idx}"
        aria-label="${escapeHtml(d.label)} — snooze until ${escapeHtml(d.snackbarUntil)}"${disabledAttr}
      >${escapeHtml(d.label)}</button>`
    ).join('');

    return `
      <div class="gq-triage-wrap">
        <div class="gq-triage-bar" role="toolbar" aria-label="Tactile triage toolbar">
          <button
            type="button"
            class="gq-triage-btn"
            data-gq-action="archive"
            data-active="${state.lastAction === 'archive'}"
            aria-label="Archive current email, shortcut E"${disabledAttr}
          >
            ${renderM3Icon('archive')}
            <span>Archive</span>
            <span class="gq-kbd" aria-hidden="true">E</span>
          </button>

          <button
            type="button"
            class="gq-triage-btn"
            data-gq-action="snooze"
            data-active="${state.lastAction === 'snooze'}"
            aria-label="Snooze current email until ${escapeHtml(detent.snackbarUntil)}, shortcut S"${disabledAttr}
          >
            ${renderM3Icon('schedule')}
            <span>Snooze</span>
            <span class="gq-kbd" aria-hidden="true">S</span>
          </button>

          <span class="gq-triage-sep" aria-hidden="true"></span>

          <div class="gq-dial-module">
            <button
              type="button"
              class="gq-dial-btn"
              data-gq-action="cycle-dial"
              aria-label="Rotary snooze dial: ${escapeHtml(detent.full)}. Click, drag, or use arrow keys to preview preset."
            >
              <svg class="gq-dial-ticks" viewBox="0 0 54 54" aria-hidden="true">
                <line class="${state.snoozeStep === 0 ? 'gq-dial-tick--active' : ''}" x1="11" y1="9" x2="14" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></line>
                <line class="${state.snoozeStep === 1 ? 'gq-dial-tick--active' : ''}" x1="27" y1="2" x2="27" y2="6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></line>
                <line class="${state.snoozeStep === 2 ? 'gq-dial-tick--active' : ''}" x1="43" y1="9" x2="40" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></line>
              </svg>
              <span class="gq-dial-knob" aria-hidden="true">
                <span class="gq-dial-needle"></span>
              </span>
            </button>
            <div class="gq-snooze-chips" role="group" aria-label="One-click snooze presets">${chipsHtml}</div>
          </div>

          <span class="gq-triage-sep" aria-hidden="true"></span>

          <button
            type="button"
            class="gq-triage-btn"
            data-gq-action="keep"
            data-active="${target && target.kept ? 'true' : 'false'}"
            aria-label="${target && target.kept ? 'Kept' : 'Keep'} email in Focus, shortcut K"${disabledAttr}
          >
            ${renderM3Icon('bookmark', Boolean(target && target.kept))}
            <span>${target && target.kept ? 'Kept' : 'Keep'}</span>
            <span class="gq-kbd" aria-hidden="true">K</span>
          </button>

          <button
            type="button"
            class="gq-triage-btn gq-triage-btn--primary"
            data-gq-action="reply"
            data-active="${state.replyOpen ? 'true' : 'false'}"
            aria-label="Reply to current email, shortcut R"${disabledAttr}
          >
            ${renderM3Icon('reply')}
            <span>Reply</span>
            <span class="gq-kbd" aria-hidden="true">R</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderSnackbarHTML(surfaceKey) {
    if (!state.snackbar) return '';
    const roleAttr = surfaceKey === getActiveSurfaceKey() ? ' role="status"' : '';
    const undoHtml = state.snackbar.canUndo
      ? '<button type="button" class="gq-snackbar-undo" data-gq-action="undo" aria-label="Undo last action, shortcut Z"><span>Undo</span><span class="gq-kbd gq-kbd--inverse" aria-hidden="true">Z</span></button>'
      : '';
    return `
      <div class="gq-snackbar"${roleAttr}>
        <span class="gq-snackbar-text">${escapeHtml(state.snackbar.message)}</span>
        ${undoHtml}
        <button type="button" class="gq-snackbar-dismiss" data-gq-action="dismiss-snackbar" aria-label="Dismiss notification">✕</button>
      </div>
    `;
  }

  function renderSurfaceHTML(surfaceKey) {
    const isLight = surfaceKey === 'light';
    const chromeLeft = isLight
      ? `<div class="gq-chrome-left">
          <div class="gq-traffic-lights" aria-hidden="true">
            <span class="gq-traffic-dot"></span>
            <span class="gq-traffic-dot"></span>
            <span class="gq-traffic-dot"></span>
          </div>
          <span class="gq-surface-badge">M3 Light · Warm Paper</span>
        </div>`
      : `<div class="gq-chrome-left">
          <div class="gq-traffic-lights" aria-hidden="true">
            <span class="gq-traffic-dot"></span>
            <span class="gq-traffic-dot"></span>
            <span class="gq-traffic-dot"></span>
          </div>
        </div>`;

    const chromeRight = isLight
      ? '<div class="gq-chrome-meta"></div>'
      : '<div class="gq-chrome-meta"><span class="gq-surface-badge">M3 Dark · High Contrast</span></div>';

    const openThread = state.openThreadId ? getThreadById(state.openThreadId) : null;
    const bodyHtml = openThread ? renderReadingHTML(openThread, surfaceKey) : renderInboxHTML(surfaceKey);

    return `
      <div class="gq-browser-chrome">
        ${chromeLeft}
        <div class="gq-url-pill" aria-hidden="true">mail.google.com/quiet</div>
        ${chromeRight}
      </div>

      <div class="gq-app-bar">
        <div class="gq-brand">
          <span class="gq-brand-mark" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2.5"></rect>
              <path d="M4 7l8 6 8-6"></path>
            </svg>
          </span>
          <span class="gq-brand-name">Gmail <span class="gq-brand-edition">Quiet</span></span>
        </div>

        <div class="gq-m3-search" aria-hidden="true">
          <span class="gq-m3-search-left">
            ${renderM3Icon('search')}
            <span class="gq-m3-search-placeholder">Search in mail</span>
          </span>
          ${renderM3Icon('tune')}
        </div>

        <div class="gq-app-bar-right" aria-hidden="true">
          <span class="gq-avatar">TC</span>
        </div>
      </div>

      <div class="gq-workspace-shell">
        ${renderNavRailHTML()}
        <div class="gq-inbox-canvas">
          ${renderCanvasTopbarHTML(openThread)}
          ${bodyHtml}
          ${renderTriageBarHTML()}
          ${renderSnackbarHTML(surfaceKey)}
        </div>
      </div>
    `;
  }

  function getInteractiveSurface() {
    return getActiveSurfaceKey() === 'light' ? lightSurface : darkSurface;
  }

  function renderSurfaces(focusSelector) {
    frame.dataset.filter = state.filter;
    frame.dataset.snoozeStep = String(state.snoozeStep);
    frame.dataset.surfaceMode = state.surfaceMode;
    frame.dataset.screen = state.openThreadId ? 'thread' : 'inbox';

    darkSurface.innerHTML = renderSurfaceHTML('dark');
    lightSurface.innerHTML = renderSurfaceHTML('light');

    syncSurfaceInteractivity();
    syncGlobalResetVisibility();

    if (focusSelector) {
      const target = getInteractiveSurface().querySelector(focusSelector);
      if (target) target.focus();
    }
  }

  // ── Core State Actions ──
  function setFilter(nextFilter) {
    if (!FILTER_HEADINGS[nextFilter]) return;
    state.filter = nextFilter;
    state.openThreadId = null;
    state.whyFocusThreadId = null;
    state.selectedFile = null;
    state.replyOpen = false;
    state.replyDraft = '';
    state.statusMessage = '';
    state.lastAction = null;
    const visible = getVisibleThreads();
    if (visible.length > 0 && !visible.some((t) => t.id === state.selectedThreadId)) {
      state.selectedThreadId = visible[0].id;
    }
    renderSurfaces(`[data-filter-opt="${nextFilter}"]`);
    announce(`Filter set to ${FILTER_HEADINGS[nextFilter]}`);
  }

  function setSurfaceMode(mode, focusTarget) {
    if (mode !== 'light' && mode !== 'split' && mode !== 'dark') return;
    state.surfaceMode = mode;
    frame.dataset.surfaceMode = mode;
    themeButtons.forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.surfaceTarget === mode));
    });
    if (mode === 'light' || mode === 'dark') {
      state.mobileTheme = mode;
      frame.dataset.mobileTheme = mode;
      mobileThemeButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.themeTarget === mode));
      });
    }
    syncSurfaceInteractivity();
    afterStage.querySelectorAll('.gq-snackbar').forEach((el) => el.removeAttribute('role'));
    const activeSnack = getInteractiveSurface().querySelector('.gq-snackbar');
    if (activeSnack) activeSnack.setAttribute('role', 'status');

    if (focusTarget) {
      const btn = section.querySelector(`.gq-theme-btn[data-surface-target="${mode}"]`);
      if (btn) btn.focus();
    }
    const labelMap = {
      light: 'Switched to Material 3 Light mode',
      dark: 'Switched to Material 3 Dark mode',
      split: 'Switched to Split Light and Dark comparison mode',
    };
    announce(labelMap[mode]);
  }

  function toggleWhyFocus(threadId) {
    const thread = getThreadById(threadId);
    if (!thread) return;
    const isOpening = state.whyFocusThreadId !== threadId;
    state.whyFocusThreadId = isOpening ? threadId : null;
    renderSurfaces(`[data-gq-action="toggle-why-focus"][data-thread-id="${threadId}"]`);
    announce(
      isOpening
        ? `Why Focus: ${thread.focusReason}. Option available to Move out of Focus.`
        : 'Closed Why Focus explanation'
    );
  }

  function demoteFromFocus(threadId) {
    const thread = getThreadById(threadId);
    if (!thread) return;
    state.history.push({
      threadId: thread.id,
      prevStatus: thread.status,
      prevKept: thread.kept,
      prevSnoozedUntil: thread.snoozedUntil,
      prevBucket: thread.bucket,
      prevUrgent: thread.urgent,
      prevQuiet: thread.quiet,
      prevQuietTag: thread.quietTag,
      actionLabel: 'Moved out of Focus',
    });
    thread.bucket = 'other';
    thread.urgent = false;
    thread.quiet = false;
    state.whyFocusThreadId = null;
    state.lastAction = null;
    state.statusMessage = `Moved to All · ${thread.sender}`;
    showSnackbar('Moved out of Focus', true);

    const remaining = getVisibleThreads();
    state.selectedThreadId = remaining[0] ? remaining[0].id : null;
    renderSurfaces('[data-gq-action="undo"]');
    announce('Moved out of Focus — Undo');
  }

  function openThread(threadId, fileName) {
    const thread = getThreadById(threadId);
    if (!thread) return;
    state.openThreadId = thread.id;
    state.selectedThreadId = thread.id;
    state.whyFocusThreadId = null;
    state.selectedFile = fileName ? { threadId: thread.id, name: fileName } : null;
    state.replyOpen = false;
    state.replyDraft = '';
    state.statusMessage = fileName ? `Pinned file · ${fileName}` : 'Reading view';
    state.lastAction = null;
    renderSurfaces('[data-gq-action="back"]');
    announce(`Opened thread ${thread.subject} from ${thread.sender}`);
  }

  function closeThread() {
    const prevId = state.openThreadId;
    state.openThreadId = null;
    state.selectedFile = null;
    state.replyOpen = false;
    state.replyDraft = '';
    state.statusMessage = '';
    renderSurfaces(prevId ? `[data-gq-action="open-thread"][data-thread-id="${prevId}"]` : null);
    announce('Returned to inbox');
  }

  function toggleFile(threadId, fileName) {
    const isSame =
      state.selectedFile &&
      state.selectedFile.threadId === threadId &&
      state.selectedFile.name === fileName;
    state.selectedFile = isSame ? null : { threadId, name: fileName };
    if (state.selectedFile) {
      state.replyOpen = false;
    }
    state.statusMessage = state.selectedFile ? `Previewing · ${fileName}` : 'Reading view';
    renderSurfaces(`[data-gq-action="toggle-file"][data-file-name="${fileName}"]`);
    announce(state.selectedFile ? `Showing details for ${fileName}` : `Closed preview for ${fileName}`);
  }

  function clearSnackbarTimer() {
    if (snackbarTimer) {
      clearTimeout(snackbarTimer);
      snackbarTimer = null;
    }
  }

  function showSnackbar(message, canUndo) {
    clearSnackbarTimer();
    state.snackbar = { message, canUndo: Boolean(canUndo) };
    snackbarTimer = setTimeout(() => {
      snackbarTimer = null;
      state.snackbar = null;
      afterStage.querySelectorAll('.gq-snackbar').forEach((el) => el.remove());
    }, 6500);
  }

  function dismissSnackbar() {
    clearSnackbarTimer();
    state.snackbar = null;
    afterStage.querySelectorAll('.gq-snackbar').forEach((el) => el.remove());
  }

  function triageThread(kind) {
    const target = getActiveTargetThread();
    if (!target) return;

    const prevId = target.id;
    if (kind === 'archive' || kind === 'snooze') {
      const detent = SNOOZE_DETENTS[state.snoozeStep];
      state.history.push({
        threadId: target.id,
        prevStatus: target.status,
        prevKept: target.kept,
        prevSnoozedUntil: target.snoozedUntil,
        prevBucket: target.bucket,
        prevUrgent: target.urgent,
        prevQuiet: target.quiet,
        prevQuietTag: target.quietTag,
        actionLabel: kind === 'archive' ? 'Archived' : 'Snoozed',
      });
      const wasReceipt = Boolean(target.quiet);
      target.status = kind === 'archive' ? 'archived' : 'snoozed';
      target.snoozedUntil = kind === 'snooze' ? detent.snackbarUntil : null;
      state.openThreadId = null;
      state.whyFocusThreadId = null;
      state.selectedFile = null;
      state.replyOpen = false;
      state.replyDraft = '';
      state.lastAction = kind;
      state.statusMessage =
        kind === 'archive'
          ? `Archived · ${target.sender}`
          : `Snoozed until ${detent.snackbarUntil} · ${target.sender}`;

      const snackMsg =
        kind === 'archive'
          ? wasReceipt
            ? 'Receipt archived'
            : 'Email archived'
          : `Snoozed until ${detent.snackbarUntil}`;

      showSnackbar(snackMsg, true);

      const remaining = getVisibleThreads();
      state.selectedThreadId = remaining[0] ? remaining[0].id : null;
      renderSurfaces(remaining.length === 0 ? '[data-gq-action="undo"]' : null);
      announce(`${snackMsg} — Undo`);
      return;
    }

    if (kind === 'keep') {
      state.history.push({
        threadId: target.id,
        prevStatus: target.status,
        prevKept: target.kept,
        prevSnoozedUntil: target.snoozedUntil,
        prevBucket: target.bucket,
        prevUrgent: target.urgent,
        prevQuiet: target.quiet,
        prevQuietTag: target.quietTag,
        actionLabel: target.kept ? 'Unkept' : 'Kept',
      });
      target.kept = !target.kept;
      state.lastAction = 'keep';
      state.statusMessage = target.kept
        ? `Kept in Focus · ${target.sender}`
        : `Removed Keep mark · ${target.sender}`;
      showSnackbar(target.kept ? 'Kept in Focus' : 'Removed Keep mark', true);
      renderSurfaces();
      announce(state.statusMessage);
      return;
    }

    if (kind === 'reply') {
      state.openThreadId = prevId;
      state.selectedThreadId = prevId;
      state.whyFocusThreadId = null;
      state.selectedFile = null;
      state.replyOpen = true;
      state.lastAction = 'reply';
      state.statusMessage = `Quick reply · ${target.sender}`;
      renderSurfaces('[data-gq-reply-input]');
      announce(`Replying to ${target.sender}`);
    }
  }

  function submitReply() {
    const thread = state.openThreadId ? getThreadById(state.openThreadId) : null;
    if (!thread) return;
    const text = state.replyDraft.trim();
    if (!text) {
      announce('Type a short reply before sending');
      return;
    }
    thread.replied = true;
    state.replyOpen = false;
    state.replyDraft = '';
    state.lastAction = null;
    state.statusMessage = `Reply sent to ${thread.sender}`;
    renderSurfaces('[data-gq-action="back"]');
    announce(`Reply sent to ${thread.sender}`);
  }

  function undoLast() {
    const entry = state.history.pop();
    if (!entry) return;
    const thread = getThreadById(entry.threadId);
    if (!thread) return;
    clearSnackbarTimer();
    state.snackbar = null;
    thread.status = entry.prevStatus;
    thread.kept = entry.prevKept;
    thread.snoozedUntil = entry.prevSnoozedUntil;
    if ('prevBucket' in entry) thread.bucket = entry.prevBucket;
    if ('prevUrgent' in entry) thread.urgent = entry.prevUrgent;
    if ('prevQuiet' in entry) thread.quiet = entry.prevQuiet;
    if ('prevQuietTag' in entry) thread.quietTag = entry.prevQuietTag;
    state.whyFocusThreadId = null;
    state.selectedThreadId = thread.id;
    state.statusMessage = `Undid ${entry.actionLabel.toLowerCase()} · ${thread.sender}`;
    state.lastAction = null;
    renderSurfaces(`[data-gq-action="open-thread"][data-thread-id="${thread.id}"]`);
    announce(state.statusMessage);
  }

  function resetDemo() {
    clearSnackbarTimer();
    state.snackbar = null;
    state.threads = cloneThreads();
    state.history = [];
    state.filter = 'focus';
    state.openThreadId = null;
    state.selectedThreadId = 'elena-roadmap';
    state.whyFocusThreadId = null;
    state.selectedFile = null;
    state.replyOpen = false;
    state.replyDraft = '';
    state.snoozeStep = 0;
    state.lastAction = null;
    state.statusMessage = '';
    renderSurfaces();
    announce('Demo reset to default Focus inbox');
  }

  function setSnoozeStep(nextStep, focusTarget) {
    state.snoozeStep = ((nextStep % SNOOZE_DETENTS.length) + SNOOZE_DETENTS.length) % SNOOZE_DETENTS.length;
    const detent = SNOOZE_DETENTS[state.snoozeStep];
    state.statusMessage = `Snooze · ${detent.full}`;

    // Update in place across both surfaces so the CSS spring rotation animates smoothly
    frame.dataset.snoozeStep = String(state.snoozeStep);
    afterStage.querySelectorAll('.gq-dial-btn').forEach((btn) => {
      btn.setAttribute(
        'aria-label',
        `Rotary snooze dial: ${detent.full}. Click, drag, or use arrow keys to preview preset.`
      );
      btn.querySelectorAll('.gq-dial-ticks line').forEach((line, idx) => {
        line.classList.toggle('gq-dial-tick--active', idx === state.snoozeStep);
      });
    });
    afterStage.querySelectorAll('.gq-snooze-chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(Number(chip.dataset.snoozeIdx) === state.snoozeStep));
    });
    afterStage.querySelectorAll('[data-gq-action="snooze"]').forEach((btn) => {
      btn.setAttribute('aria-label', `Snooze current email until ${detent.snackbarUntil}, shortcut S`);
    });
    afterStage.querySelectorAll('.gq-stream-status').forEach((el) => {
      el.textContent = state.statusMessage;
    });

    if (focusTarget === 'dial' || focusTarget === true) {
      const target = getInteractiveSurface().querySelector('[data-gq-action="cycle-dial"]');
      if (target) target.focus();
    } else if (focusTarget === 'chip') {
      const target = getInteractiveSurface().querySelector(
        `[data-gq-action="set-snooze-step"][data-snooze-idx="${state.snoozeStep}"]`
      );
      if (target) target.focus();
    }
    announce(`Snooze preset set to ${detent.full}`);
  }

  // ── 1. Standalone Light / Split / Dark Toggle (Desktop) ──
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setSurfaceMode(btn.dataset.surfaceTarget, false);
    });
  });

  // ── 2. Top-Right Before / After Toggle ──
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetView = btn.dataset.viewTarget;
      if (!targetView || state.view === targetView) return;
      state.view = targetView;
      section.dataset.view = targetView;
      modeButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.viewTarget === targetView));
      });
      syncSurfaceInteractivity();
      announce(
        targetView === 'after'
          ? 'Showing After: Quiet Surface view'
          : 'Showing Before: Legacy Gmail classic inbox layout'
      );
    });
  });

  // ── 3. Mobile Theme Toggle Pill (< 768px) ──
  mobileThemeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.themeTarget;
      if (!theme) return;
      state.mobileTheme = theme;
      state.surfaceMode = theme;
      frame.dataset.mobileTheme = theme;
      frame.dataset.surfaceMode = theme;
      mobileThemeButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.themeTarget === theme));
      });
      themeButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.surfaceTarget === theme));
      });
      syncSurfaceInteractivity();
      afterStage.querySelectorAll('.gq-snackbar').forEach((el) => el.removeAttribute('role'));
      const activeSnack = getInteractiveSurface().querySelector('.gq-snackbar');
      if (activeSnack) activeSnack.setAttribute('role', 'status');
      announce(theme === 'light' ? 'Switched to Material 3 Light mode' : 'Switched to Material 3 Dark mode');
    });
  });

  // ── 4. Draggable Vertical Split Divider ──
  if (dividerHandle) {
    let dragging = false;

    function updateFromClientX(clientX) {
      const rect = frame.getBoundingClientRect();
      if (rect.width <= 0) return;
      setSplit(((clientX - rect.left) / rect.width) * 100);
    }

    dividerHandle.addEventListener('pointerdown', (e) => {
      if (mobileMq.matches || state.view !== 'after' || state.surfaceMode !== 'split') return;
      dragging = true;
      frame.classList.add('is-dragging');
      dividerHandle.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
      e.preventDefault();
    });

    dividerHandle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      frame.classList.remove('is-dragging');
      if (dividerHandle.hasPointerCapture && dividerHandle.hasPointerCapture(e.pointerId)) {
        dividerHandle.releasePointerCapture(e.pointerId);
      }
    }

    dividerHandle.addEventListener('pointerup', endDrag);
    dividerHandle.addEventListener('pointercancel', endDrag);

    dividerHandle.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 1 : 5;
      if (e.key === 'ArrowLeft') {
        setSplit(state.splitPct - step);
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        setSplit(state.splitPct + step);
        e.preventDefault();
      } else if (e.key === 'Home') {
        setSplit(MIN_SPLIT);
        e.preventDefault();
      } else if (e.key === 'End') {
        setSplit(MAX_SPLIT);
        e.preventDefault();
      }
    });
  }

  // ── 5. Delegated Click / Drag / Submit Handlers inside Split Surfaces ──
  let dialDrag = null;

  afterStage.addEventListener('pointerdown', (e) => {
    const dialBtn = e.target.closest('[data-gq-action="cycle-dial"]');
    if (!dialBtn) return;
    dialDrag = { startX: e.clientX, startStep: state.snoozeStep, moved: false };
  });

  window.addEventListener('pointermove', (e) => {
    if (!dialDrag) return;
    const dx = e.clientX - dialDrag.startX;
    if (Math.abs(dx) > 12) {
      dialDrag.moved = true;
      const offset = Math.round(dx / 28);
      const clamped = Math.max(0, Math.min(SNOOZE_DETENTS.length - 1, dialDrag.startStep + offset));
      if (clamped !== state.snoozeStep) {
        setSnoozeStep(clamped, null);
      }
    }
  });

  window.addEventListener('pointerup', () => {
    if (!dialDrag) return;
    const wasMoved = dialDrag.moved;
    dialDrag = null;
    if (wasMoved) {
      afterStage.dataset.skipNextDialClick = 'true';
    }
  });

  afterStage.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-gq-action]');
    if (!btn) return;
    const action = btn.dataset.gqAction;

    if (action === 'filter') {
      setFilter(btn.dataset.filterOpt);
    } else if (action === 'open-thread') {
      openThread(btn.dataset.threadId, null);
    } else if (action === 'open-file') {
      openThread(btn.dataset.threadId, btn.dataset.fileName);
    } else if (action === 'toggle-file') {
      toggleFile(btn.dataset.threadId, btn.dataset.fileName);
    } else if (action === 'toggle-why-focus') {
      toggleWhyFocus(btn.dataset.threadId);
    } else if (action === 'demote-focus') {
      demoteFromFocus(btn.dataset.threadId);
    } else if (action === 'back') {
      closeThread();
    } else if (action === 'rail-inbox') {
      if (state.openThreadId) closeThread();
    } else if (action === 'archive' || action === 'snooze' || action === 'keep' || action === 'reply') {
      triageThread(action);
    } else if (action === 'cycle-dial') {
      if (afterStage.dataset.skipNextDialClick === 'true') {
        delete afterStage.dataset.skipNextDialClick;
        return;
      }
      setSnoozeStep(state.snoozeStep + 1, 'dial');
    } else if (action === 'set-snooze-step') {
      const idx = Number(btn.dataset.snoozeIdx);
      setSnoozeStep(idx, null);
      if (getActiveTargetThread()) {
        triageThread('snooze');
      }
    } else if (action === 'dismiss-snackbar') {
      dismissSnackbar();
    } else if (action === 'cancel-reply') {
      state.replyOpen = false;
      state.replyDraft = '';
      state.statusMessage = 'Reading view';
      renderSurfaces('[data-gq-action="reply"]');
    } else if (action === 'undo') {
      undoLast();
    } else if (action === 'reset') {
      resetDemo();
    }
  });

  // Mirror quick-reply input directly onto the twin surface without re-rendering
  afterStage.addEventListener('input', (e) => {
    if (!e.target.matches('[data-gq-reply-input]')) return;
    state.replyDraft = e.target.value;
    afterStage.querySelectorAll('[data-gq-reply-input]').forEach((input) => {
      if (input !== e.target) input.value = state.replyDraft;
    });
  });

  afterStage.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-gq-reply-form]')) return;
    e.preventDefault();
    submitReply();
  });

  afterStage.addEventListener('keydown', (e) => {
    if (e.target.closest('[data-gq-action="cycle-dial"]')) {
      if (e.key === 'ArrowLeft') {
        setSnoozeStep(state.snoozeStep - 1, 'dial');
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        setSnoozeStep(state.snoozeStep + 1, 'dial');
        e.preventDefault();
      }
    }
  });

  if (globalResetBtn) {
    globalResetBtn.addEventListener('click', resetDemo);
  }

  // ── 6. Keyboard Shortcuts (E / S / K / R / Z / Esc) ──
  window.addEventListener('keydown', (e) => {
    if (state.view !== 'after') return;
    const tag = (e.target && e.target.tagName) || '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;

    if (e.key === 'Escape') {
      if (state.replyOpen) {
        state.replyOpen = false;
        state.replyDraft = '';
        state.statusMessage = 'Reading view';
        renderSurfaces('[data-gq-action="reply"]');
        e.preventDefault();
      } else if (state.whyFocusThreadId) {
        const prevId = state.whyFocusThreadId;
        state.whyFocusThreadId = null;
        renderSurfaces(`[data-gq-action="toggle-why-focus"][data-thread-id="${prevId}"]`);
        e.preventDefault();
      } else if (state.openThreadId) {
        closeThread();
        e.preventDefault();
      }
      return;
    }

    if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key.toLowerCase();
    if (key === 'e') {
      triageThread('archive');
      e.preventDefault();
    } else if (key === 's') {
      triageThread('snooze');
      e.preventDefault();
    } else if (key === 'k') {
      triageThread('keep');
      e.preventDefault();
    } else if (key === 'r') {
      triageThread('reply');
      e.preventDefault();
    } else if (key === 'z') {
      undoLast();
      e.preventDefault();
    }
  });

  // ── Viewport Sync & Initial Render ──
  if (mobileMq.addEventListener) {
    mobileMq.addEventListener('change', syncSurfaceInteractivity);
  } else if (mobileMq.addListener) {
    mobileMq.addListener(syncSurfaceInteractivity);
  }

  setSplit(50);
  renderSurfaces();
})();
