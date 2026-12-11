// Hero ₹100 grid and the sticky section bar.
(function () {
  const P = window.PFT;
  const f1 = d3.format(',.1f');
  const enc = (s) => String(s).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
  const where = (o) => Object.entries(o).map(([k, v]) => enc(k) + '=' + enc(v)).join('&');
  const ALL = 'All-India', AVG = '2022-25 (3-yr)';
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  P.hero = P.hero || 'gp';
  function mark(src, field, w, text) {
    const s = document.createElement('span'); s.dataset.source = src; s.dataset.field = field; s.dataset.where = where(w); s.textContent = text; return s;
  }

  // Three buckets that mean the same thing for a panchayat and a city.
  const BUCKETS = [
    { key: 'own', name: 'Raised itself', col: () => dash.colors[0] },
    { key: 'other', name: 'Interest, loans and other', col: () => 'color-mix(in oklab, var(--cds-chart-muted) 55%, var(--color-panel))' },
    { key: 'grants', name: 'Grants handed down', col: () => 'var(--cds-chart-muted)' },
  ];
  const OPTIONS = [['gp', 'Village panchayat'], ['city', 'Average city'], ['Mumbai', 'Mumbai']];
  function heroRow() {
    if (P.hero === 'gp') {
      const d = dash.data('receipts'); if (d.status !== 'ok') return null;
      const r = d.data.find((x) => x.state === ALL && x.year === AVG); if (!r) return null;
      return { kind: 'gp', r, own: r.core_osr_share_pct, grants: r.grant_share_pct, other: Math.max(0, 100 - r.core_osr_share_pct - r.grant_share_pct) };
    }
    const d = dash.data('cities'); if (d.status !== 'ok') return null;
    const rows = d.data.filter((x) => x.has_data === 'yes');
    if (P.hero === 'city') {
      const own = d3.mean(rows, (x) => x.own_share_pct), grants = d3.mean(rows, (x) => x.grants_pct);
      return { kind: 'city', n: rows.length, own, grants, other: Math.max(0, 100 - own - grants) };
    }
    const r = rows.find((x) => x.city === P.hero); if (!r) return null;
    return { kind: 'one', r, own: r.own_share_pct, grants: r.grants_pct, other: Math.max(0, 100 - r.own_share_pct - r.grants_pct) };
  }
  function cells(h) {                                   // largest remainder, 100 squares in bucket order
    const raw = BUCKETS.map((b) => h[b.key]); const sum = d3.sum(raw) || 1;
    const sc = raw.map((v) => (v / sum) * 100), fl = sc.map(Math.floor); let left = 100 - d3.sum(fl);
    sc.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { fl[i]++; left--; } });
    const out = []; fl.forEach((n, i) => { for (let k = 0; k < n; k++) out.push(i); }); return out;
  }
  const redrawHero = () => ['hero-toggle', 'hero-wf', 'hero-text', 'hero-key'].forEach((n) => dash.draw(n));

  dash.draw('hero-toggle', (el) => {
    el.replaceChildren(...OPTIONS.map(([k, lab]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.setAttribute('aria-pressed', String(P.hero === k));
      b.addEventListener('click', () => { if (P.hero !== k) { P.hero = k; redrawHero(); } });
      return b;
    }));
  });

  dash.draw('hero-wf', (el) => {
    const h = heroRow(); if (!h) { if (!el.querySelector('svg')) el.textContent = '—'; return; }
    const S = Math.min(340, Math.max(220, el.clientWidth)), gap = 3, cell = (S - gap * 9) / 10;
    const order = cells(h);
    let svg = d3.select(el).select('svg.hero-svg');
    const first = svg.empty();
    if (first) {
      el.textContent = '';
      svg = d3.select(el).append('svg').attr('class', 'hero-svg').attr('role', 'img');
      svg.selectAll('rect').data(d3.range(100)).join('rect').attr('rx', 3);
    }
    svg.attr('width', S).attr('height', S).attr('viewBox', `0 0 ${S} ${S}`)
      .attr('aria-label', 'Of every ₹100: ' + BUCKETS.map((b) => b.name + ' ₹' + f1(h[b.key])).join(', '));
    const rects = svg.selectAll('rect').data(order)
      .attr('x', (gi, k) => (k % 10) * (cell + gap)).attr('y', (gi, k) => Math.floor(k / 10) * (cell + gap))
      .attr('width', cell).attr('height', cell);
    if (calm()) { rects.style('fill', (gi) => BUCKETS[gi].col()).style('opacity', 1); return; }
    if (first) {
      rects.style('fill', (gi) => BUCKETS[gi].col()).style('opacity', 0)
        .transition().delay((gi, k) => 120 + k * 9).duration(260).style('opacity', 1);
    } else {
      rects.transition().delay((gi, k) => k * 6).duration(320).style('fill', (gi) => BUCKETS[gi].col());
    }
  });

  dash.draw('hero-text', (el) => {
    const h = heroRow(); if (!h) { el.textContent = '—'; return; }
    const hd = document.createElement('p'); hd.className = 'hero-h';
    const sub = document.createElement('p'); sub.className = 'hero-sub';
    if (h.kind === 'gp') {
      hd.replaceChildren('A village panchayat raises ₹', mark('receipts', 'core_osr_share_pct', { state: ALL, year: AVG }, f1(h.own)), ' of every ₹100 it receives. ₹', mark('receipts', 'grant_share_pct', { state: ALL, year: AVG }, f1(h.grants)), ' is handed down as grants.');
      sub.textContent = 'All-India average per Gram Panchayat, 2022-25, from RBI’s panel of 2.25 lakh panchayats. Money raised locally means property tax, fees and charges, not interest.';
    } else if (h.kind === 'city') {
      hd.textContent = 'The average city government raises ₹' + f1(h.own) + ' of every ₹100 itself. Grants bring in ₹' + f1(h.grants) + '.';
      sub.textContent = 'Simple average of ' + h.n + ' city governments, 2023-24, from Praja Foundation’s study of city budgets.';
    } else {
      hd.replaceChildren(h.r.city + ' raises ₹', mark('cities', 'own_share_pct', { city: h.r.city }, f1(h.own)), ' of every ₹100 itself, and gets ₹', mark('cities', 'grants_pct', { city: h.r.city }, f1(h.grants)), ' in grants.');
      sub.textContent = 'Brihanmumbai Municipal Corporation, 2023-24. Most of its own money is fees, charges and other non-tax income; property tax is about ₹3.';
    }
    el.replaceChildren(hd, sub);
  });

  dash.draw('hero-key', (el) => {
    const h = heroRow(); if (!h) { el.textContent = ''; return; }
    el.replaceChildren(...BUCKETS.map((b) => {
      const s = document.createElement('span'); const i = document.createElement('i'); i.className = 'sw'; i.style.background = b.col();
      const v = document.createElement('b'); v.textContent = '₹' + f1(h[b.key]);
      s.append(i, b.name + ' ', v); return s;
    }));
  });

  // ---------- sticky section bar with the current section marked ----------
  const SECTIONS = [
    ['Villages', [['findings', 'Key findings'], ['rupee', '₹100 breakdown'], ['map', 'Map'], ['compare', 'Compare states'], ['profile', 'State profile'], ['readiness', 'Finance Commission test'], ['idle', 'Unspent grants'], ['coverage', 'Data gaps']]],
    ['Cities', [['cities', 'How cities earn']]],
  ];
  P.navOn = P.navOn || 'findings';
  dash.draw('nav', (el) => {
    const parts = [];
    SECTIONS.forEach(([grp, links]) => {
      const g = document.createElement('span'); g.className = 'grp'; g.textContent = grp; parts.push(g);
      links.forEach(([id, lab]) => {
        const a = document.createElement('a'); a.href = '#' + id; a.textContent = lab;
        if (P.navOn === id) a.setAttribute('aria-current', 'location');
        parts.push(a);
      });
    });
    el.replaceChildren(...parts);
    const cur = el.querySelector('[aria-current]');
    if (cur && el.scrollWidth > el.clientWidth) el.scrollTo({ left: cur.offsetLeft - 24, behavior: calm() ? 'auto' : 'smooth' });
  });
  if ('IntersectionObserver' in window) {
    const ids = SECTIONS.flatMap(([, l]) => l.map(([id]) => id));
    const seen = new Map();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      const vis = ids.filter((id) => seen.get(id) != null);
      if (!vis.length) return;
      const top = vis.reduce((a, b) => (Math.abs(seen.get(a)) <= Math.abs(seen.get(b)) ? a : b));
      if (top !== P.navOn) { P.navOn = top; dash.draw('nav'); }
    }, { rootMargin: '-15% 0px -70% 0px' });
    const watch = () => ids.forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  }
})();
