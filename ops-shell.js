// Shared Ops Executive shell — sidebar + topbar injection.
(function () {
  const NAV = [
    {n:"Dashboard",       k:"dashboard", route:null,                                     svg:'<path d="M3 12l2-2 7 7 9-9 2 2"/>'},
    {n:"My Stages",       k:"stages",    route:"05 My Stages - Heavy.html", badge:"47", svg:'<path d="M3 6h13"/><path d="M3 12h13"/><path d="M3 18h13"/><path d="M19 6l1 1 2-2"/><path d="M19 12l1 1 2-2"/><path d="M19 18l1 1 2-2"/>'},
    {n:"Pipeline",        k:"pipeline",  route:null,                                     svg:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>'},
    {n:"Clients",         k:"clients",   route:null,                                     svg:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>'},
    {n:"Services",        k:"services",  route:"02 Services.html",                       svg:'<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'},
    {n:"Reports",         k:"reports",   route:null,                                     svg:'<path d="M3 3v18h18"/><path d="M7 12l4-4 4 4 5-5"/>'},
    {n:"Notifications",   k:"notif",     route:null,                       badge:"3",   svg:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'}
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
    const crumbs = opts.crumbs || ['My Stages'];
    const current = decodeURIComponent(window.location.pathname.split('/').pop());
    document.body.dataset.persona = 'ops-exec';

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
          <div class="nav-label">Workspace</div>
          <nav class="nav">${navHtml}</nav>
        </div>
        <div class="sidebar-bottom">
          <div class="avatar">RI</div>
          <div class="user-meta">
            <div class="user-name">Ripon Islam</div>
            <div class="user-role">Operations Executive</div>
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
          <span>Search stages, clients, orders…</span>
          <kbd>⌘K</kbd>
        </div>
        <div class="topright">
          <button class="iconbtn" data-kind="bell"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span class="dot"></span></button>
          <div class="avatar">RI</div>
        </div>
      </div>`;

    const sm = document.getElementById('sidebar-mount');
    if (sm) sm.outerHTML = sidebar;
    const tm = document.getElementById('topbar-mount');
    if (tm) tm.outerHTML = topbar;
  }

  window.renderOpsShell = renderShell;
})();
