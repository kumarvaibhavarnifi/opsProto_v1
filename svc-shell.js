// Shared Service Operations Manager shell — sidebar + topbar injection.
// Replaces the hardcoded sidebar that used to live inline in files 01-04.
(function () {
  const NAV = [
    {n:"Dashboard",          k:"dashboard",   route:null,                                           svg:'<path d="M3 12l2-2 7 7 9-9 2 2"/>'},
    {n:"Service Catalog",    k:"catalog",     route:"01 Vendor Items.html",         badge:"3",     svg:'<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'},
    {n:"Sales Orders",       k:"orders",      route:null,                                           svg:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'},
    {n:"Sub-orders & SLA",   k:"subs",        route:null,                                           svg:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'},
    {n:"Vendors",            k:"vendors",     route:null,                                           svg:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>'},
    {n:"Pricing & Fees",     k:"pricing",     route:null,                                           svg:'<path d="M3 3h18v4H3zM3 11h18v4H3zM3 19h18v2H3z"/>'}
  ];

  const REPORTS = [
    {n:"SLA Performance",    k:"sla",         route:null,                                           svg:'<path d="M3 3v18h18"/><path d="M7 12l4-4 4 4 5-5"/>'},
    {n:"Audit Log",          k:"audit",       route:"24 Audit Trail.html",                          svg:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'},
    {n:"Settings",           k:"settings",    route:null,                                           svg:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'}
  ];

  function navItem(n, current) {
    const isActive = (n.route && current === n.route);
    const href = n.route || '#';
    return `<a class="nav-item ${isActive ? 'active' : ''}" href="${href}" data-nav-key="${n.k}">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${n.svg}</svg>
      ${n.n}
      ${n.badge ? `<span class="badge">${n.badge}</span>` : ''}
    </a>`;
  }

  function renderShell(opts) {
    opts = opts || {};
    const crumbs = opts.crumbs || ['Service Catalog'];
    const current = window.location.pathname.split('/').pop();
    const decoded = decodeURIComponent(current);
    document.body.dataset.persona = 'svc-ops-mgr';

    const navHtml    = NAV.map(n => navItem(n, decoded)).join('');
    const reportHtml = REPORTS.map(n => navItem(n, decoded)).join('');

    const sidebar = `
      <aside class="sidebar">
        <div class="sidebar-top">
          <div class="brand">
            <div class="brand-mark">A</div>
            <div class="brand-name">Arnifi Ops</div>
          </div>
          <div class="workspace" title="Switch workspace">
            <div>
              <div class="workspace-label">Workspace</div>
              <div class="workspace-name">Service Operations</div>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7280" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>
        <div class="nav-section">
          <div class="nav-label">Workspace</div>
          <nav class="nav">${navHtml}</nav>
          <div class="nav-label" style="margin-top:12px">Reports</div>
          <nav class="nav">${reportHtml}</nav>
        </div>
        <div class="sidebar-bottom">
          <div class="avatar">PS</div>
          <div class="user-meta">
            <div class="user-name">Priyanka Sharma</div>
            <div class="user-role">Service Ops Manager</div>
          </div>
        </div>
      </aside>`;

    const cr = crumbs.map((c, i) => i === crumbs.length - 1
      ? `<span class="cur">${c}</span>`
      : `<span>${c}</span><span class="sep">/</span>`).join('');

    const topbar = `
      <div class="topbar">
        <div class="crumbs">${cr}</div>
        <div class="search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
          <span>Search items, services, vendors…</span>
          <kbd>⌘K</kbd>
        </div>
        <div class="topright">
          <button class="iconbtn" data-kind="bell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span class="dot"></span></button>
          <div class="avatar">PS</div>
        </div>
      </div>`;

    const sm = document.getElementById('sidebar-mount');
    if (sm) sm.outerHTML = sidebar;
    const tm = document.getElementById('topbar-mount');
    if (tm) tm.outerHTML = topbar;
  }

  window.renderSvcShell = renderShell;
})();
