// Shared Sales Executive shell — sidebar + topbar injection.
// Persona: Sana Khan (canonical name across all screens).
(function () {
  const NAV = [
    {n:"My Pipeline",     k:"pipeline",   route:"10 My Pipeline.html",                                    svg:'<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>'},
    {n:"Leads",           k:"leads",      route:null,                                       badge:"12",  svg:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 11h-6"/><path d="M19 8v6"/>'},
    {n:"Clients",         k:"clients",    route:null,                                                    svg:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'},
    {n:"Quotes",          k:"quotes",     route:null,                                                    svg:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" x2="15" y1="13" y2="13"/><line x1="9" x2="15" y1="17" y2="17"/>'},
    {n:"Handoffs",        k:"handoffs",   route:"12 Sales-Ops Handoff - Incomplete.html",   badge:"2",   svg:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'},
    {n:"Reports",         k:"reports",    route:null,                                                    svg:'<path d="M3 3v18h18"/><path d="M7 12l4-4 4 4 5-5"/>'},
    {n:"Notifications",   k:"notif",      route:null,                                       badge:"3",   svg:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'}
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
    const crumbs = opts.crumbs || ['My Pipeline'];
    const current = decodeURIComponent(window.location.pathname.split('/').pop());
    document.body.dataset.persona = 'sales-exec';

    const navHtml = NAV.map(n => navItem(n, current)).join('');

    const sidebar = `
      <aside class="sidebar">
        <div class="sidebar-top">
          <div class="brand">
            <div class="brand-mark">A</div>
            <div class="brand-name">Arnifi Sales</div>
          </div>
        </div>
        <div class="nav-section">
          <div class="nav-label">Workspace</div>
          <nav class="nav">${navHtml}</nav>
        </div>
        <div class="sidebar-bottom">
          <div class="avatar" style="background:#BE185D">SK</div>
          <div class="user-meta">
            <div class="user-name">Sana Khan</div>
            <div class="user-role">Sales Executive</div>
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
          <span>Search leads, clients, quotes…</span>
          <kbd>⌘K</kbd>
        </div>
        <div class="topright">
          <button class="iconbtn" data-kind="bell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span class="dot"></span></button>
          <div class="avatar" style="background:#BE185D">SK</div>
        </div>
      </div>`;

    const sm = document.getElementById('sidebar-mount');
    if (sm) sm.outerHTML = sidebar;
    const tm = document.getElementById('topbar-mount');
    if (tm) tm.outerHTML = topbar;
  }

  window.renderSalesShell = renderShell;
})();
