/**
 * Arnifi Internal Ops Platform — Layer 1 Interactivity
 * --------------------------------------------------------------------------
 * Loaded on every screen after demo-data.js + app-state.js. Provides:
 *   1.1 Sidebar nav routing + Switch Persona dropdown
 *   1.2 Topbar dropdowns (notification bell, user avatar)
 *   1.3 Drawer / modal close (X, Esc, backdrop)
 *   1.4 Tab navigation (catalog, visa, finance — full-page nav for now)
 *   1.5 Toast notification system (window.showToast)
 *   1.6 Keyboard shortcuts (Cmd+K palette, Esc, /, j, k, Enter)
 *   1.7 Style injections for affordances introduced by this file
 *
 * Design notes:
 *   - All event handling uses delegation on document.body so it survives
 *     shells mounting their sidebar/topbar after this file executes.
 *   - Every globally-styled affordance has an `arnifi-` prefix to avoid
 *     collisions with persona CSS (sales.css, visa.css, etc.).
 *   - Public API: window.showToast(msg, type), window.openPalette(),
 *     window.closeAllOverlays(), window.arnifi.{ navigate, persona }.
 */
(function () {
  'use strict';

  // =========================================================================
  // 0. SCREEN INDEX — used by Cmd+K palette and Switch Persona dropdown
  // =========================================================================
  const SCREEN_INDEX = [
    { persona: 'Service Operations Manager', personaKey: 'svc-ops-mgr', color: '#1E1B4B', screens: [
      { num: '01', name: 'Vendor Items',                    href: '01 Vendor Items.html' },
      { num: '02', name: 'Services',                        href: '02 Services.html' },
      { num: '03', name: 'Stage Templates',                 href: '03 Stage Templates.html' },
      { num: '04', name: 'Vendor Item Edit Drawer',         href: '04 Vendor Item Edit Drawer.html' }
    ]},
    { persona: 'Operations Executive',       personaKey: 'ops-exec',    color: '#1E1B4B', screens: [
      { num: '05', name: 'My Stages — Heavy Day',           href: '05 My Stages - Heavy.html' },
      { num: '06', name: 'My Stages — Light Day',           href: '06 My Stages - Light.html' },
      { num: '07', name: 'Stage Drawer — Breached',         href: '07 Stage Drawer - Breached.html' },
      { num: '08', name: 'Stage Drawer — Blocked',          href: '08 Stage Drawer - Blocked.html' },
      { num: '09', name: 'Filter Sidebar',                  href: '09 Filter Sidebar.html' }
    ]},
    { persona: 'Operations Manager',         personaKey: 'ops-mgr',     color: '#4338CA', screens: [
      { num: '27', name: 'Ops Manager Console (V2 stub)',   href: '27 Ops Manager Stub.html' }
    ]},
    { persona: 'Sales Executive',            personaKey: 'sales-exec',  color: '#BE185D', screens: [
      { num: '10', name: 'My Pipeline (Kanban)',            href: '10 My Pipeline.html' },
      { num: '11', name: 'Lead Detail Drawer',              href: '11 Lead Detail Drawer.html' },
      { num: '12', name: 'Sales→Ops Handoff — Incomplete',  href: '12 Sales-Ops Handoff - Incomplete.html' },
      { num: '13', name: 'Sales→Ops Handoff — Confirmed',   href: '13 Sales-Ops Handoff - Confirmed.html' },
      { num: '14', name: 'New Lead Quick Capture',          href: '14 New Lead Quick Capture.html' }
    ]},
    { persona: 'Sales Manager',              personaKey: 'sales-mgr',   color: '#4338CA', screens: [
      { num: '15', name: 'Sales Manager Console',           href: '15 Sales Manager Console.html' },
      { num: '16', name: 'Bulk Assign Modal',               href: '16 Bulk Assign Modal.html' }
    ]},
    { persona: 'Visa Executive',             personaKey: 'visa-exec',   color: '#0E7490', screens: [
      { num: '17', name: 'Visa New Orders',                 href: '17 Visa New Orders.html' },
      { num: '18', name: 'Visa Renewals Calendar',          href: '18 Visa Renewals Calendar.html' },
      { num: '19', name: 'Visa Passport Watchlist',         href: '19 Visa Passport Watchlist.html' },
      { num: '20', name: 'Visa Raise Handoff Issue',        href: '20 Visa Raise Handoff Issue.html' }
    ]},
    { persona: 'Legal Executive',            personaKey: 'legal-exec',  color: '#6B21A8', screens: [
      { num: '28', name: 'Legal Desk (V2 stub)',            href: '28 Legal Executive Stub.html' }
    ]},
    { persona: 'Finance Executive',          personaKey: 'fin-exec',    color: '#065F46', screens: [
      { num: '21', name: 'Finance Desk — General WIP',      href: '21 Finance Desk - General WIP.html' },
      { num: '22', name: 'Finance Desk — Billimoria Pipeline', href: '22 Finance Desk - Billimoria Pipeline.html' }
    ]},
    { persona: 'Top Management',             personaKey: 'top-mgmt',    color: '#1F2937', screens: [
      { num: '23', name: 'Leadership Console',              href: '23 Leadership Console.html' },
      { num: '24', name: 'Audit Trail',                     href: '24 Audit Trail.html' },
      { num: '25', name: 'SLA Compliance Detail',           href: '25 SLA Compliance Detail.html' }
    ]},
    { persona: 'Cross-Persona',              personaKey: 'cross',       color: '#1E1B4B', screens: [
      { num: '26', name: 'Order Detail (SO-00148)',         href: '26 Order Detail.html' }
    ]}
  ];

  // First screen of each persona = "persona home" for Switch Persona dropdown
  const PERSONA_HOMES = SCREEN_INDEX.map(g => ({
    label: g.persona,
    personaKey: g.personaKey,
    color: g.color,
    href: g.screens[0].href
  }));

  // Tab text → href map for Layer 1 tab navigation (full-page for now;
  // Step 4 may upgrade to in-page swap for the catalog tabs).
  const TAB_ROUTES = {
    // Catalog tabs (Service Ops)
    'Vendor Items':                '01 Vendor Items.html',
    'Services':                    '02 Services.html',
    'Stage Templates':             '03 Stage Templates.html',
    // Visa workspace tabs
    'New Orders':                  '17 Visa New Orders.html',
    'Renewals':                    '18 Visa Renewals Calendar.html',
    'Passport Expiry Watchlist':   '19 Visa Passport Watchlist.html',
    // Finance desk tabs
    'General Finance WIP':         '21 Finance Desk - General WIP.html',
    'Billimoria Pipeline':         '22 Finance Desk - Billimoria Pipeline.html',
    'SGC Pipeline':                null  // not built — clicking shows toast
  };

  // =========================================================================
  // 1. STYLE INJECTION — affordances introduced by this file
  //    All classes prefixed `arnifi-` to avoid collision with persona CSS.
  // =========================================================================
  function injectStyles() {
    if (document.getElementById('arnifi-l1-styles')) return;
    const s = document.createElement('style');
    s.id = 'arnifi-l1-styles';
    s.textContent = `
      /* Toast container + items */
      .arnifi-toast-container { position: fixed; right: 20px; bottom: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
      .arnifi-toast { pointer-events: auto; min-width: 280px; max-width: 420px; padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; box-shadow: 0 8px 24px rgba(0,0,0,0.18); display: flex; align-items: center; gap: 10px; transform: translateX(120%); opacity: 0; transition: transform 220ms cubic-bezier(.2,.8,.2,1), opacity 220ms; cursor: grab; }
      .arnifi-toast.show { transform: translateX(0); opacity: 1; }
      .arnifi-toast .arnifi-toast-x { margin-left: auto; cursor: pointer; opacity: 0.6; padding: 2px 4px; border-radius: 3px; font-weight: 600; line-height: 1; }
      .arnifi-toast .arnifi-toast-x:hover { opacity: 1; background: rgba(0,0,0,0.1); }
      .arnifi-toast svg { width: 16px; height: 16px; flex-shrink: 0; }
      .arnifi-toast.success { background: #065F46; color: #fff; }
      .arnifi-toast.info    { background: #1E40AF; color: #fff; }
      .arnifi-toast.warning { background: #92400E; color: #fff; }
      .arnifi-toast.error   { background: #991B1B; color: #fff; }

      /* Cmd+K command palette */
      .arnifi-palette-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,0.55); z-index: 9000; display: none; align-items: flex-start; justify-content: center; padding-top: 14vh; opacity: 0; transition: opacity 150ms; }
      .arnifi-palette-backdrop.show { display: flex; opacity: 1; }
      .arnifi-palette { width: 640px; max-width: calc(100vw - 32px); max-height: 60vh; background: #fff; border-radius: 10px; box-shadow: 0 24px 60px rgba(0,0,0,0.35); display: flex; flex-direction: column; overflow: hidden; }
      .arnifi-palette-search { padding: 14px 18px; border-bottom: 1px solid #E5E7EB; display: flex; align-items: center; gap: 10px; }
      .arnifi-palette-search svg { width: 16px; height: 16px; color: #9CA3AF; flex-shrink: 0; }
      .arnifi-palette-search input { flex: 1; border: none; outline: none; font: inherit; font-size: 14px; color: #111827; background: transparent; }
      .arnifi-palette-search kbd { font-family: inherit; font-size: 11px; background: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 4px; padding: 2px 6px; color: #6B7280; }
      .arnifi-palette-results { flex: 1; overflow-y: auto; padding: 6px 0; }
      .arnifi-palette-group { padding: 6px 18px 4px; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #9CA3AF; }
      .arnifi-palette-item { display: flex; align-items: center; gap: 12px; padding: 8px 18px; cursor: pointer; font-size: 13px; color: #111827; }
      .arnifi-palette-item:hover, .arnifi-palette-item.arnifi-active { background: #F3F4F6; }
      .arnifi-palette-item .num { font-family: 'JetBrains Mono', SFMono-Regular, Menlo, monospace; font-size: 11px; color: #9CA3AF; min-width: 22px; }
      .arnifi-palette-item .nm { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .arnifi-palette-item .pers { font-size: 10px; padding: 1px 6px; border-radius: 3px; background: #F1F3F6; color: #4B5563; font-weight: 600; letter-spacing: 0.02em; }
      .arnifi-palette-empty { padding: 22px 18px; text-align: center; color: #9CA3AF; font-size: 13px; }
      .arnifi-palette-foot { padding: 8px 18px; border-top: 1px solid #F1F3F6; background: #FAFBFC; font-size: 11px; color: #6B7280; display: flex; gap: 14px; align-items: center; }
      .arnifi-palette-foot kbd { font-family: inherit; font-size: 10px; background: #fff; border: 1px solid #E5E7EB; border-radius: 3px; padding: 1px 5px; color: #4B5563; }

      /* Switch Persona dropdown (in sidebar bottom) */
      .arnifi-switch-persona { margin: 8px 12px 0; padding-top: 8px; border-top: 1px dashed #E5E7EB; position: relative; }
      .arnifi-switch-persona-btn { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 6px 8px; border-radius: 6px; background: transparent; border: 1px dashed #D1D5DB; cursor: pointer; font: inherit; font-size: 11px; color: #6B7280; font-weight: 500; }
      .arnifi-switch-persona-btn:hover { background: #F9FAFB; color: #1E1B4B; border-color: #1E1B4B; }
      .arnifi-switch-persona-btn svg { width: 12px; height: 12px; }
      .arnifi-persona-menu { position: absolute; bottom: calc(100% + 6px); left: 0; right: 0; background: #fff; border: 1px solid #E5E7EB; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.15); padding: 4px; max-height: 320px; overflow-y: auto; display: none; z-index: 50; }
      .arnifi-persona-menu.show { display: block; }
      .arnifi-persona-menu-item { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 5px; cursor: pointer; font-size: 12px; color: #111827; }
      .arnifi-persona-menu-item:hover { background: #F3F4F6; }
      .arnifi-persona-menu-item.arnifi-current { background: #EEF2FF; color: #1E1B4B; font-weight: 600; }
      .arnifi-persona-menu-item .swatch { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

      /* Topbar dropdowns (bell + avatar) */
      .arnifi-topbar-dropdown { position: absolute; top: 44px; right: 0; min-width: 280px; max-width: 360px; background: #fff; border: 1px solid #E5E7EB; border-radius: 8px; box-shadow: 0 12px 32px rgba(0,0,0,0.15); padding: 4px; display: none; z-index: 100; }
      .arnifi-topbar-dropdown.show { display: block; }
      .arnifi-topbar-dropdown .head { padding: 8px 12px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #6B7280; border-bottom: 1px solid #F1F3F6; }
      .arnifi-topbar-dropdown .item { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 5px; cursor: pointer; font-size: 12px; color: #111827; line-height: 1.4; }
      .arnifi-topbar-dropdown .item:hover { background: #F3F4F6; }
      .arnifi-topbar-dropdown .item.unread { background: #F8FAFC; }
      .arnifi-topbar-dropdown .item .ico { width: 18px; height: 18px; border-radius: 4px; display: grid; place-items: center; flex-shrink: 0; margin-top: 1px; }
      .arnifi-topbar-dropdown .item .ico.crit { background: #FEE2E2; color: #991B1B; }
      .arnifi-topbar-dropdown .item .ico.warn { background: #FEF3C7; color: #92400E; }
      .arnifi-topbar-dropdown .item .ico.info { background: #DBEAFE; color: #1E40AF; }
      .arnifi-topbar-dropdown .item .ico svg { width: 11px; height: 11px; }
      .arnifi-topbar-dropdown .item .body { flex: 1; min-width: 0; }
      .arnifi-topbar-dropdown .item .ti { font-weight: 600; font-size: 12px; color: #111827; }
      .arnifi-topbar-dropdown .item .ds { font-size: 11px; color: #6B7280; margin-top: 2px; }
      .arnifi-topbar-dropdown .item .when { font-size: 10px; color: #9CA3AF; margin-top: 3px; font-feature-settings: 'tnum'; }
      .arnifi-topbar-dropdown .empty { padding: 22px 14px; text-align: center; color: #9CA3AF; font-size: 12px; }
      .arnifi-topbar-dropdown.user .item { padding: 10px 12px; }

      /* Topbar dropdown anchors — make iconbtn / topright avatar relatively
         positioned containers for absolute child dropdowns. */
      .topbar .iconbtn, .topbar .avatar { position: relative; }

      /* Row-selected (j/k navigation) */
      .arnifi-row-selected { box-shadow: inset 4px 0 0 #1E1B4B; background: #EEF2FF !important; }

      /* Body offset when persistent journey banner is visible */
      body.arnifi-has-journey-banner { padding-top: 60px; }

      /* Tab cursor — make div tabs feel clickable */
      .tabs .tab { cursor: pointer; }
    `;
    document.head.appendChild(s);
  }

  // =========================================================================
  // 2. TOAST SYSTEM — window.showToast(message, type='info', durationMs=4000)
  // =========================================================================
  let toastContainer = null;

  function ensureToastContainer() {
    if (toastContainer && document.body.contains(toastContainer)) return toastContainer;
    toastContainer = document.createElement('div');
    toastContainer.className = 'arnifi-toast-container';
    document.body.appendChild(toastContainer);
    return toastContainer;
  }

  const TOAST_ICONS = {
    success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>',
    info:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>',
    error:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>'
  };

  function showToast(message, type, durationMs) {
    type = type || 'info';
    durationMs = durationMs || 4000;
    const container = ensureToastContainer();
    const t = document.createElement('div');
    t.className = 'arnifi-toast ' + type;
    t.innerHTML = (TOAST_ICONS[type] || TOAST_ICONS.info) + '<span>' + escapeHtml(String(message)) + '</span><span class="arnifi-toast-x">×</span>';
    container.appendChild(t);
    // Force layout then animate in
    requestAnimationFrame(() => t.classList.add('show'));

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      t.classList.remove('show');
      setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 240);
    };

    setTimeout(dismiss, durationMs);
    t.querySelector('.arnifi-toast-x').addEventListener('click', dismiss);

    // Swipe-to-dismiss (very simple: any horizontal drag > 60px)
    let startX = null;
    t.addEventListener('pointerdown', (e) => { startX = e.clientX; t.style.transition = 'none'; });
    t.addEventListener('pointermove', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      if (dx > 0) t.style.transform = 'translateX(' + dx + 'px)';
    });
    t.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      t.style.transition = '';
      if (dx > 60) dismiss();
      else t.style.transform = '';
      startX = null;
    });

    return dismiss;
  }
  window.showToast = showToast;

  // =========================================================================
  // 3. DRAWER / MODAL CLOSE — Esc, backdrop click, X button
  //    Strategy for Layer 1: Many "drawer" pages (07, 08, 09, 11, 16, 20)
  //    are full-page renderings of the overlay state. So "closing" them
  //    means navigating BACK to the parent page (e.g., 07 → 05). Step 4
  //    will upgrade priority drawers to true overlay loading.
  // =========================================================================
  // Map of drawer/modal page → parent page to navigate to on close
  const DRAWER_PARENTS = {
    '07 Stage Drawer - Breached.html':           '05 My Stages - Heavy.html',
    '08 Stage Drawer - Blocked.html':            '05 My Stages - Heavy.html',
    '09 Filter Sidebar.html':                    '05 My Stages - Heavy.html',
    '11 Lead Detail Drawer.html':                '10 My Pipeline.html',
    '12 Sales-Ops Handoff - Incomplete.html':    '10 My Pipeline.html',
    '13 Sales-Ops Handoff - Confirmed.html':     '10 My Pipeline.html',
    '14 New Lead Quick Capture.html':            '10 My Pipeline.html',
    '16 Bulk Assign Modal.html':                 '15 Sales Manager Console.html',
    '20 Visa Raise Handoff Issue.html':          '17 Visa New Orders.html',
    '04 Vendor Item Edit Drawer.html':           '01 Vendor Items.html'
  };

  function currentPageFile() {
    const path = window.location.pathname.split('/').pop();
    return decodeURIComponent(path || '');
  }

  function closeAllOverlays() {
    // 1. Hide any in-page overlays we control (palette, dropdowns)
    closePalette();
    closeAllTopbarDropdowns();
    closePersonaMenu();

    // 2. If the current page IS a drawer/modal page, navigate to its parent
    const current = currentPageFile();
    const parent = DRAWER_PARENTS[current];
    if (parent) {
      // Prefer history.back if possible (preserves scroll), else go to parent
      if (window.history.length > 1 && document.referrer) {
        window.history.back();
      } else {
        window.location.href = parent;
      }
      return true;
    }

    // 3. Otherwise hide any visible drawer-overlay / modal-overlay nodes
    //    by toggling an inline display:none. Step 4 will replace this with
    //    proper open/close state on injected fragments.
    const overlays = document.querySelectorAll('.drawer-overlay, .modal-overlay');
    let didHide = false;
    overlays.forEach(o => {
      if (o.style.display !== 'none') { o.style.display = 'none'; didHide = true; }
    });
    document.querySelectorAll('.drawer, .modal, .filter-side').forEach(d => {
      if (d.style.display !== 'none') { d.style.display = 'none'; didHide = true; }
    });
    return didHide;
  }
  window.closeAllOverlays = closeAllOverlays;

  // Click handlers (delegated to body)
  function handleBodyClick(e) {
    const t = e.target;

    // 1. Click on backdrop — only when click is directly on the overlay node
    //    (not on a child).
    if (t.classList && (t.classList.contains('drawer-overlay') || t.classList.contains('modal-overlay'))) {
      e.preventDefault();
      closeAllOverlays();
      return;
    }

    // 2. Explicit X button — any [data-dismiss], .modal-close, .drawer-close,
    //    or an iconbtn that is the *first* child of a header inside an
    //    overlay panel (existing pattern in 07/08).
    const explicit = t.closest('[data-dismiss], .modal-close, .drawer-close, .arnifi-close');
    if (explicit) {
      e.preventDefault();
      closeAllOverlays();
      return;
    }

    // X icon inside a drawer/modal — heuristic: an iconbtn whose only SVG
    // is an X (line x1 + line x2). The 07/08 drawers use this pattern.
    const iconbtn = t.closest('.iconbtn');
    if (iconbtn && iconbtn.closest('.drawer, .modal, .filter-side')) {
      const svg = iconbtn.querySelector('svg');
      if (svg && svg.innerHTML.includes('x1="18"') && svg.innerHTML.includes('x2="6"')) {
        e.preventDefault();
        closeAllOverlays();
        return;
      }
    }

    // 3. Tab clicks (TAB_ROUTES)
    const tab = t.closest('.tab');
    if (tab && !tab.matches('a') && !e.defaultPrevented) {
      const label = (tab.textContent || '').trim().split('\n')[0].trim();
      // Strip trailing count badges like "Vendor Items 30" → "Vendor Items"
      const cleanLabel = label.replace(/\s+\d+\s*$/, '').trim();
      // Find matching key (could be exact or starts-with)
      const route = TAB_ROUTES[cleanLabel];
      if (route !== undefined) {
        e.preventDefault();
        if (route === null) {
          showToast(cleanLabel + ' is not built yet — coming in V2', 'info');
        } else if (route !== currentPageFile()) {
          window.location.href = route;
        }
      }
      return;
    }

    // 4. Topbar bell / avatar — toggle dropdown
    const bellBtn = t.closest('.topbar .iconbtn');
    if (bellBtn && !iconbtn) { /* (nothing — already handled above if it's a close X) */ }
    if (bellBtn && bellBtn.querySelector('.dot') !== null || (bellBtn && bellBtn.dataset.kind === 'bell')) {
      // Heuristic: topbar iconbtn that contains a .dot (notification dot) is the bell
      const isBell = bellBtn.querySelector('.dot') || bellBtn.dataset.kind === 'bell';
      if (isBell) {
        e.preventDefault();
        toggleTopbarDropdown(bellBtn, 'bell');
        return;
      }
    }
    const topAvatar = t.closest('.topbar .avatar, .topbar .topright .avatar');
    if (topAvatar) {
      e.preventDefault();
      toggleTopbarDropdown(topAvatar, 'user');
      return;
    }

    // 5. Switch Persona button
    const spBtn = t.closest('.arnifi-switch-persona-btn');
    if (spBtn) {
      e.preventDefault();
      togglePersonaMenu();
      return;
    }
    const spItem = t.closest('.arnifi-persona-menu-item');
    if (spItem && spItem.dataset.href) {
      e.preventDefault();
      window.location.href = spItem.dataset.href;
      return;
    }

    // 6. Click anywhere else closes any open dropdown / palette
    if (!t.closest('.arnifi-topbar-dropdown') && !t.closest('.topbar')) closeAllTopbarDropdowns();
    if (!t.closest('.arnifi-persona-menu') && !t.closest('.arnifi-switch-persona')) closePersonaMenu();
    if (!t.closest('.arnifi-palette')) { /* palette closes on own backdrop */ }
  }

  // =========================================================================
  // 4. KEYBOARD SHORTCUTS
  // =========================================================================
  let rowNavIndex = -1;

  function handleKeydown(e) {
    const inField = ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(document.activeElement && document.activeElement.tagName) !== -1
      || (document.activeElement && document.activeElement.isContentEditable);

    // Cmd+K / Ctrl+K → palette
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      togglePalette();
      return;
    }

    // Esc closes any overlay / palette / dropdown
    if (e.key === 'Escape') {
      if (paletteEl && paletteEl.classList.contains('show')) {
        e.preventDefault(); closePalette(); return;
      }
      if (document.querySelector('.arnifi-topbar-dropdown.show')) {
        e.preventDefault(); closeAllTopbarDropdowns(); return;
      }
      if (document.querySelector('.arnifi-persona-menu.show')) {
        e.preventDefault(); closePersonaMenu(); return;
      }
      // For now this navigates back if on a drawer page
      if (closeAllOverlays()) e.preventDefault();
      return;
    }

    if (inField) return;

    // "/" focuses first search input on the page
    if (e.key === '/' && !inField) {
      const input = document.querySelector('.fb-search input, .search input, input[type="search"], input[placeholder*="earch" i]');
      const fakeSearchSpan = document.querySelector('.fb-search span, .search span');
      if (input) {
        e.preventDefault();
        input.focus();
      } else if (fakeSearchSpan) {
        e.preventDefault();
        // Existing screens use a fake search (span). Open the palette instead.
        togglePalette();
      }
      return;
    }

    // j / k row navigation
    if (e.key === 'j' || e.key === 'k') {
      const rows = getNavigableRows();
      if (!rows.length) return;
      e.preventDefault();
      if (rowNavIndex < 0) rowNavIndex = 0;
      else rowNavIndex = e.key === 'j' ? Math.min(rowNavIndex + 1, rows.length - 1) : Math.max(rowNavIndex - 1, 0);
      rows.forEach(r => r.classList.remove('arnifi-row-selected'));
      const target = rows[rowNavIndex];
      target.classList.add('arnifi-row-selected');
      target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }

    // Enter on selected row → click it
    if (e.key === 'Enter' && rowNavIndex >= 0) {
      const rows = getNavigableRows();
      const target = rows[rowNavIndex];
      if (target) {
        e.preventDefault();
        target.click();
      }
    }
  }

  function getNavigableRows() {
    // Look for: table tbody tr, .stage-row, .kcard, list rows in order
    const candidates = document.querySelectorAll(
      '.fin-table tbody tr, .audit-table tbody tr, .breach-table tbody tr, .perf-table tbody tr, ' +
      '.team-table tbody tr, .renewals-table tbody tr, .watch-table tbody tr, .upsell-table tbody tr, ' +
      '.lo-table tbody tr, .stage-row, .esc-item, .activity-item'
    );
    return Array.prototype.filter.call(candidates, el => el.offsetParent !== null);
  }

  // =========================================================================
  // 5. CMD+K COMMAND PALETTE
  // =========================================================================
  let paletteEl = null;
  let paletteFilteredItems = [];
  let paletteActiveIdx = 0;

  function ensurePalette() {
    if (paletteEl) return paletteEl;
    paletteEl = document.createElement('div');
    paletteEl.className = 'arnifi-palette-backdrop';
    paletteEl.innerHTML = `
      <div class="arnifi-palette" role="dialog" aria-label="Command palette">
        <div class="arnifi-palette-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
          <input type="text" placeholder="Jump to a screen…" autocomplete="off" spellcheck="false" />
          <kbd>esc</kbd>
        </div>
        <div class="arnifi-palette-results"></div>
        <div class="arnifi-palette-foot">
          <span><kbd>↑↓</kbd> navigate</span>
          <span><kbd>enter</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
          <span style="margin-left:auto">28 screens · 9 personas</span>
        </div>
      </div>`;
    document.body.appendChild(paletteEl);

    // Backdrop click closes
    paletteEl.addEventListener('click', (e) => {
      if (e.target === paletteEl) closePalette();
    });

    const input = paletteEl.querySelector('input');
    input.addEventListener('input', () => renderPaletteResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        paletteActiveIdx = Math.min(paletteActiveIdx + 1, paletteFilteredItems.length - 1);
        updatePaletteActive();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        paletteActiveIdx = Math.max(paletteActiveIdx - 1, 0);
        updatePaletteActive();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = paletteFilteredItems[paletteActiveIdx];
        if (item) window.location.href = item.href;
      }
    });

    return paletteEl;
  }

  function renderPaletteResults(query) {
    const results = paletteEl.querySelector('.arnifi-palette-results');
    const q = (query || '').trim().toLowerCase();
    paletteFilteredItems = [];
    paletteActiveIdx = 0;
    if (!q) {
      // Show all, grouped
      let html = '';
      SCREEN_INDEX.forEach(group => {
        html += `<div class="arnifi-palette-group">${escapeHtml(group.persona)}</div>`;
        group.screens.forEach(s => {
          paletteFilteredItems.push(s);
          const idx = paletteFilteredItems.length - 1;
          html += `
            <div class="arnifi-palette-item" data-idx="${idx}" data-href="${escapeHtml(s.href)}">
              <span class="num">${escapeHtml(s.num)}</span>
              <span class="nm">${escapeHtml(s.name)}</span>
              <span class="pers">${escapeHtml(group.personaKey)}</span>
            </div>`;
        });
      });
      results.innerHTML = html;
    } else {
      // Filter flat across all
      let html = '';
      SCREEN_INDEX.forEach(group => {
        group.screens.forEach(s => {
          const hay = (s.name + ' ' + s.num + ' ' + group.persona + ' ' + group.personaKey).toLowerCase();
          if (hay.indexOf(q) !== -1) {
            paletteFilteredItems.push(s);
            const idx = paletteFilteredItems.length - 1;
            html += `
              <div class="arnifi-palette-item" data-idx="${idx}" data-href="${escapeHtml(s.href)}">
                <span class="num">${escapeHtml(s.num)}</span>
                <span class="nm">${escapeHtml(s.name)}</span>
                <span class="pers">${escapeHtml(group.personaKey)}</span>
              </div>`;
          }
        });
      });
      results.innerHTML = html || '<div class="arnifi-palette-empty">No matches for "' + escapeHtml(query) + '"</div>';
    }
    // Wire clicks
    results.querySelectorAll('.arnifi-palette-item').forEach((el, idx) => {
      el.addEventListener('click', () => {
        window.location.href = el.dataset.href;
      });
      el.addEventListener('mouseenter', () => {
        paletteActiveIdx = parseInt(el.dataset.idx, 10);
        updatePaletteActive();
      });
    });
    updatePaletteActive();
  }

  function updatePaletteActive() {
    if (!paletteEl) return;
    paletteEl.querySelectorAll('.arnifi-palette-item').forEach((el, idx) => {
      el.classList.toggle('arnifi-active', idx === paletteActiveIdx);
    });
    const active = paletteEl.querySelector('.arnifi-palette-item.arnifi-active');
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function togglePalette() {
    ensurePalette();
    if (paletteEl.classList.contains('show')) closePalette();
    else openPalette();
  }

  function openPalette() {
    ensurePalette();
    paletteEl.classList.add('show');
    const input = paletteEl.querySelector('input');
    input.value = '';
    renderPaletteResults('');
    setTimeout(() => input.focus(), 50);
  }
  window.openPalette = openPalette;

  function closePalette() {
    if (!paletteEl) return;
    paletteEl.classList.remove('show');
  }

  // =========================================================================
  // 6. TOPBAR DROPDOWNS — bell + user avatar
  // =========================================================================
  function closeAllTopbarDropdowns() {
    document.querySelectorAll('.arnifi-topbar-dropdown.show').forEach(d => d.classList.remove('show'));
  }

  function toggleTopbarDropdown(anchor, kind) {
    closeAllTopbarDropdowns();
    closePersonaMenu();
    let dd = anchor.querySelector(':scope > .arnifi-topbar-dropdown');
    if (dd) {
      dd.classList.toggle('show');
      return;
    }
    dd = document.createElement('div');
    dd.className = 'arnifi-topbar-dropdown ' + kind;

    if (kind === 'bell') {
      const notifications = window.appState ? appState.get('notifications') : [];
      const unread = notifications.filter(n => !n.read);
      let html = '<div class="head">Notifications · ' + unread.length + ' unread</div>';
      if (!notifications.length) {
        html += '<div class="empty">All caught up.</div>';
      } else {
        notifications.slice(0, 5).forEach(n => {
          const icoCls = n.severity === 'critical' ? 'crit' : (n.severity === 'warning' ? 'warn' : 'info');
          html += `
            <div class="item ${n.read ? '' : 'unread'}" data-href="${escapeHtml(n.link || '')}" data-id="${escapeHtml(n.id)}">
              <div class="ico ${icoCls}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${
                  icoCls === 'crit' ? '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'
                  : icoCls === 'warn' ? '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/>'
                  : '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/>'
                }</svg>
              </div>
              <div class="body">
                <div class="ti">${escapeHtml(n.title)}</div>
                <div class="ds">${escapeHtml(n.body)}</div>
                <div class="when">${formatRelative(n.createdAt)}</div>
              </div>
            </div>`;
        });
      }
      dd.innerHTML = html;
      dd.addEventListener('click', (e) => {
        const item = e.target.closest('.item');
        if (!item) return;
        const id = item.dataset.id;
        const href = item.dataset.href;
        // Mark read
        if (window.appState) {
          appState.update('notifications', list => {
            const n = list.find(x => x.id === id);
            if (n) n.read = true;
            return list;
          });
        }
        if (href) window.location.href = href;
      });
    } else {
      // user avatar dropdown
      const u = window.appState ? appState.get('currentUser') : { name: 'Guest', role: '—' };
      let html = `<div class="head">${escapeHtml(u.name)} · ${escapeHtml(u.role)}</div>
        <div class="item" data-action="profile"><div class="body"><div class="ti">View profile</div><div class="ds">Coming in V2</div></div></div>
        <div class="item" data-action="switch"><div class="body"><div class="ti">Switch role</div><div class="ds">Open Switch Persona menu</div></div></div>
        <div class="item" data-action="signout"><div class="body"><div class="ti">Sign out</div><div class="ds">Returns to navigator</div></div></div>`;
      dd.innerHTML = html;
      dd.addEventListener('click', (e) => {
        const item = e.target.closest('.item');
        if (!item) return;
        const action = item.dataset.action;
        if (action === 'profile') showToast('Profile is coming in V2', 'info');
        else if (action === 'switch') {
          closeAllTopbarDropdowns();
          // Open Switch Persona dropdown if available
          const sp = document.querySelector('.arnifi-switch-persona-btn');
          if (sp) sp.click();
          else showToast('No persona switcher on this page', 'warning');
        }
        else if (action === 'signout') window.location.href = 'index.html';
      });
    }

    anchor.appendChild(dd);
    requestAnimationFrame(() => dd.classList.add('show'));
  }

  // =========================================================================
  // 7. SWITCH PERSONA DROPDOWN — injected into sidebar bottom
  // =========================================================================
  function injectSwitchPersona() {
    const sidebarBottom = document.querySelector('.sidebar .sidebar-bottom');
    if (!sidebarBottom) return;
    if (sidebarBottom.parentNode.querySelector('.arnifi-switch-persona')) return;

    const wrap = document.createElement('div');
    wrap.className = 'arnifi-switch-persona';
    let menuHtml = '<div class="arnifi-persona-menu">';
    const currentPersonaKey = (document.body.dataset.persona || '').trim();
    PERSONA_HOMES.forEach(p => {
      const isCurrent = p.personaKey === currentPersonaKey;
      menuHtml += `
        <div class="arnifi-persona-menu-item ${isCurrent ? 'arnifi-current' : ''}" data-href="${escapeHtml(p.href)}" data-key="${escapeHtml(p.personaKey)}">
          <span class="swatch" style="background:${escapeHtml(p.color)}"></span>
          <span>${escapeHtml(p.label)}</span>
        </div>`;
    });
    menuHtml += '</div>';
    wrap.innerHTML = `
      <button class="arnifi-switch-persona-btn" type="button">
        <span>Switch Persona (dev)</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      ${menuHtml}`;
    // Insert BEFORE sidebar-bottom so it appears above the user info
    sidebarBottom.parentNode.insertBefore(wrap, sidebarBottom);
  }

  function togglePersonaMenu() {
    const m = document.querySelector('.arnifi-persona-menu');
    if (!m) return;
    closeAllTopbarDropdowns();
    m.classList.toggle('show');
  }

  function closePersonaMenu() {
    const m = document.querySelector('.arnifi-persona-menu');
    if (m) m.classList.remove('show');
  }

  // =========================================================================
  // 8. SHELL OBSERVER — re-inject Switch Persona once shells finish mounting
  // =========================================================================
  function observeShellMount() {
    // Initial attempt
    injectSwitchPersona();
    // Watch body for changes (shells replace #sidebar-mount via outerHTML)
    const obs = new MutationObserver(() => {
      injectSwitchPersona();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  // =========================================================================
  // 9. UTILITIES
  // =========================================================================
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  }

  function formatRelative(iso) {
    if (!iso) return '';
    const then = new Date(iso).getTime();
    if (isNaN(then)) return '';
    const now = Date.now();
    const diff = Math.floor((now - then) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    return Math.floor(diff / 86400) + 'd ago';
  }

  // =========================================================================
  // 10. PUBLIC API
  // =========================================================================
  window.arnifi = {
    showToast: showToast,
    openPalette: openPalette,
    closeAllOverlays: closeAllOverlays,
    navigate: (href) => { window.location.href = href; },
    SCREEN_INDEX: SCREEN_INDEX
  };

  // =========================================================================
  // 11. INIT
  // =========================================================================
  function init() {
    injectStyles();
    ensureToastContainer();
    document.addEventListener('click', handleBodyClick);
    document.addEventListener('keydown', handleKeydown);
    observeShellMount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
