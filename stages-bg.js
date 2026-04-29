// Renders a static dimmed background of the My Stages page (for drawer overlays)
(function () {
  function renderBg() {
    const html = `
      <div id="sidebar-mount"></div>
      <main class="main">
        <div id="topbar-mount"></div>
        <div class="content">
          <div class="page-head">
            <div>
              <div class="page-title">My Stages</div>
              <div class="page-sub tnum">47 stages assigned to you · Tue, Jan 28</div>
            </div>
            <div class="page-actions">
              <div class="segment"><button class="active">Today</button><button>This Week</button><button>All Active</button></div>
              <button class="btn btn-secondary">Filter</button>
              <button class="btn btn-secondary">Sort: SLA risk</button>
            </div>
          </div>
          <div class="banner error">
            <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
            <div><strong>3 stages breached SLA.</strong> Action required immediately.</div>
            <a class="right" href="#">View breaches →</a>
          </div>
          <div class="group">
            <div class="group-head breached"><span class="gname">Breached</span><span class="gcount tnum">3</span></div>
            <div class="group-body">${stubRows([
              ["breached","Medical Test","TechFlow LLC · IFZA Employment Visa Outside · Sub-order 4 of 9","Bab Al Falah","3 of 6","2d overdue"],
              ["breached","MEA Attestation","Mehta Holdings · Attestation India to UAE · Sub-order 1 of 1","Top Mark Global","3 of 5","1d overdue"],
              ["breached","License Issuance","Al Maktoum Trading · MEYDAN FZ · Sub-order 1 of 4","Internal","5 of 5","3d overdue"],
            ])}</div>
          </div>
          <div class="group">
            <div class="group-head atrisk"><span class="gname">At Risk — Due Today</span><span class="gcount tnum">8</span></div>
            <div class="group-body">${stubRows([
              ["atrisk","Visa Stamping","Olivia Carter Consulting · IFZA Inside · Sub-order 4 of 6","Cosmo","5 of 6","4h left"],
              ["atrisk","Biometrics","Vivek Sethi & Associates · RAKEZ 1 Visa · Sub-order 5 of 6","Twaiba","4 of 6","6h left"],
              ["atrisk","Emirates ID Processing","Noor Capital · Mainland 1 Visa · Sub-order 4 of 5","Twaiba","6 of 6","Tomorrow 10am"],
            ])}</div>
          </div>
          <div class="group">
            <div class="group-head ontrack"><span class="gname">On Track</span><span class="gcount tnum">15</span></div>
            <div class="group-body">${stubRows([
              ["ontrack","Visa Stamping","Crescent Bay Capital · SHAMS 1 Visa · Sub-order 4 of 6","Cosmo","5 of 6","5d left"],
              ["ontrack","VAT Filing","TechFlow LLC · VAT Service","Billimoria","1 of 1","1d left"],
            ])}</div>
          </div>
        </div>
      </main>`;
    document.getElementById('app-bg').innerHTML = html;
  }

  function stubRows(arr) {
    return arr.map(r => {
      const [urg, stage, ctx, vendor, stageN, left] = r;
      const fillPct = urg==='breached'?100:urg==='atrisk'?88:urg==='ontrack'?35:60;
      return `<div class="stage-row">
        <div class="stage-bar ${urg}"></div>
        <div class="stage-main"><div class="stage-name">${stage}</div><div class="stage-ctx">${ctx}</div></div>
        <div class="stage-vendor"><div class="vchip ${vendor==='Internal'?'internal':''}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/></svg><span>${vendor}</span></div></div>
        <div class="stage-deps"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/></svg><span class="tnum">Stage ${stageN}</span></div>
        <div class="stage-sla">
          <div class="sla-track"><div class="sla-fill ${urg}" style="width:${fillPct}%"></div></div>
          <div class="sla-label"><span class="text ${urg} tnum">${left}</span></div>
        </div>
        <button class="iconbtn" style="width:28px;height:28px"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg></button>
      </div>`;
    }).join('');
  }

  window.renderStagesBg = renderBg;
})();
