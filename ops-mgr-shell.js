// Shared Operations Manager shell (V2 placeholder).
// Persona: Vikram Joshi. Used by 27 Ops Manager Stub.html so the Switch
// Persona dropdown has a 9th valid destination. Real screens come in V2.
(function () {
  const NAV = [
    {n:"Ops Console",        k:"console",     route:"27 Ops Manager Stub.html",  svg:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'},
    {n:"Team Workload",      k:"team",        route:null,                        svg:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'},
    {n:"Auto-Assignment",    k:"assign",      route:null,                        svg:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'},
    {n:"SLA Risk",           k:"sla",         route:null,                        svg:'<path d="M3 3v18h18"/><path d="M7 12l4-4 4 4 5-5"/>'},
    {n:"Pipeline",           k:"pipeline",    route:null,                        svg:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>'},
    {n:"Reports",            k:"reports",     route:null,                        svg:'<path d="M3 3h18v4H3zM3 11h18v4H3zM3 19h18v2H3z"/>'}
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
    const crumbs = opts.crumbs || ['Operations','Manager Console'];
    const current = decodeURIComponent(window.location.pathname.split('/').pop());
    document.body.dataset.persona = 'ops-mgr';

    const navHtml = NAV.map(n => navItem(n, current)).join('');

    const sidebar = `
      <aside class="sidebar">
        <div class="sidebar-top">
          <div class="brand">
            <div class="brand-mark">A</div>
            <div class="brand-name">Arnifi Ops</div>
          </div>
        </div>
        <div class="nav-section">
          <div class="nav-label">Manager</div>
          <nav class="nav">${navHtml}</nav>
        </div>
        <div class="sidebar-bottom">
          <div class="avatar" style="background:#4338CA">VJ</div>
          <div class="user-meta">
            <div class="user-name">Vikram Joshi</div>
            <div class="user-role">Operations Manager</div>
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
          <span>Search team, orders, escalations…</span>
          <kbd>⌘K</kbd>
        </div>
        <div class="topright">
          <button class="iconbtn" data-kind="bell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span class="dot"></span></button>
          <div class="avatar" style="background:#4338CA">VJ</div>
        </div>
      </div>`;

    const sm = document.getElementById('sidebar-mount');
    if (sm) sm.outerHTML = sidebar;
    const tm = document.getElementById('topbar-mount');
    if (tm) tm.outerHTML = topbar;
  }

  window.renderOpsMgrShell = renderShell;
})();
