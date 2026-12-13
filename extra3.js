// Cities: how municipal corporations earn (Praja Foundation, Fiscal Empowerment of City Governments Report 2026).
(function () {
  const P = window.PFT;
  const f0 = d3.format(','), f1 = d3.format(',.1f');
  const enc = (s) => String(s).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
  const where = (o) => Object.entries(o).map(([k, v]) => enc(k) + '=' + enc(v)).join('&');
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  P.city = P.city || 'Mumbai';
  P.cityB = P.cityB || 'avg';
  P.cityGroup = P.cityGroup || 'all';
  P.citySort = P.citySort || 'own_share_pct';
  P.cityTableSort = P.cityTableSort || 'budget_2025_26_cr';

  function mark(field, city, text) {
    const s = document.createElement('span');
    s.dataset.source = 'cities'; s.dataset.field = field; s.dataset.where = where({ city });
    s.textContent = text; return s;
  }
  function pending(el, d) {
    if (d.status === 'ok') return false;
    el.textContent = d.status === 'error' ? 'Couldn’t load the city data.' : '—';
    return true;
  }
  function tipper(el) {
    let t = el.querySelector(':scope > .tip');
    if (!t) { t = document.createElement('div'); t.className = 'tip'; t.hidden = true; el.appendChild(t); }
    return {
      show(e, title, lines) {
        const head = document.createElement('div'); head.className = 't'; head.textContent = title;
        t.replaceChildren(head, ...lines.map((v) => { const d = document.createElement('div'); d.textContent = v; return d; }));
        t.hidden = false;
        const [px, py] = d3.pointer(e, el); const w = t.offsetWidth, h = t.offsetHeight;
        t.style.left = Math.max(0, Math.min(px + 14, el.clientWidth - w)) + 'px';
        t.style.top = Math.max(0, (py + h + 20 > el.clientHeight ? py - h - 10 : py + 14)) + 'px';
      },
      hide() { t.hidden = true; }
    };
  }
  function seg(el, opts, cur, pick) {
    el.replaceChildren(...opts.map(([k, lab]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.setAttribute('aria-pressed', String(cur === k));
      b.addEventListener('click', () => pick(k)); return b;
    }));
  }
  const withData = (rows) => rows.filter((r) => r.has_data === 'yes');

  const PARTS = [
    { key: 'property_tax_pct', name: 'Property tax', desc: 'tax on homes, shops and land', col: () => dash.colors[0] },
    { key: 'other_tax_pct', name: 'Other taxes', desc: 'all other taxes the city collects, such as advertisement and entertainment tax', col: () => dash.colors[1] },
    { key: 'fees_charges_pct', name: 'Fees and charges', desc: 'user charges, building and development fees, rent and other non-tax income', col: () => dash.colors[2] },
    { key: 'grants_pct', name: 'Grants', desc: 'from the state and the Centre, for running costs and for projects', col: () => 'var(--cds-chart-muted)' },
    { key: 'other_receipts_pct', name: 'Loans and other receipts', desc: 'borrowing, deposits and other capital receipts', col: () => 'color-mix(in oklab, var(--cds-chart-muted) 55%, var(--color-panel))' },
  ];
  const share = (r, q) => r[q.key] || 0;
  function average(rows) {
    const d = withData(rows); const a = { city: 'Average of ' + d.length + ' cities', avg: true };
    PARTS.forEach((q) => { a[q.key] = d3.mean(d, (r) => r[q.key]); });
    a.own_share_pct = d3.mean(d, (r) => r.own_share_pct); a.income_per_person = d3.mean(d, (r) => r.income_per_person);
    return a;
  }
  function squares(r) {
    const raw = PARTS.map((q) => share(r, q)); const sum = d3.sum(raw) || 1;
    const scaled = raw.map((v) => (v / sum) * 100); const fl = scaled.map(Math.floor);
    let left = 100 - d3.sum(fl);
    scaled.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { fl[i]++; left--; } });
    const out = []; fl.forEach((n, i) => { for (let k = 0; k < n; k++) out.push(i); }); return out;
  }
  function waffle(host, r, tip) {
    const label = r.city;
    const box = document.createElement('figure'); box.className = 'waffle';
    const cap = document.createElement('figcaption'); cap.textContent = label;
    const W = Math.min(220, Math.max(140, (host.clientWidth - 40) / 2)), gap = 2, cell = (W - gap * 9) / 10;
    const svg = d3.create('svg').attr('width', W).attr('height', W).attr('role', 'img')
      .attr('aria-label', label + ': ' + PARTS.map((q) => q.name + ' ₹' + f1(share(r, q))).join(', '));
    squares(r).forEach((gi, k) => {
      const q = PARTS[gi];
      svg.append('rect').attr('x', (k % 10) * (cell + gap)).attr('y', Math.floor(k / 10) * (cell + gap)).attr('width', cell).attr('height', cell).attr('rx', 2)
        .attr('class', 'sq g' + gi).style('fill', q.col())
        .on('mousemove', (e) => {
          host.querySelectorAll('rect.sq').forEach((x) => { x.style.opacity = x.classList.contains('g' + gi) ? 1 : 0.25; });
          tip.show(e, label + ': ' + q.name, ['₹' + f1(share(r, q)) + ' of every ₹100', '≈ ₹' + f0(Math.round(r.income_per_person * share(r, q) / 100)) + ' per resident a year', q.desc]);
        })
        .on('mouseleave', () => { host.querySelectorAll('rect.sq').forEach((x) => { x.style.opacity = 1; }); tip.hide(); });
    });
    box.append(svg.node(), cap); return box;
  }

  // ---------- findings ----------
  const cyOwn = (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    el.textContent = '₹' + f1(d3.median(withData(d.data), (r) => r.own_share_pct));
  };
  dash.draw('cy-own', cyOwn); dash.draw('cy-own-big', cyOwn);
  const cyPt = (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    el.textContent = '₹' + f1(d3.median(withData(d.data).filter((r) => !r.note), (r) => r.property_tax_pct));
  };
  dash.draw('cy-pt', cyPt); dash.draw('cy-pt-big', cyPt);
  dash.draw('cy-dep', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    const w = withData(d.data);
    el.textContent = w.filter((r) => r.grants_pct > r.own_share_pct).length + ' of ' + w.length;
  });
  dash.draw('cy-mumbai', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    const m = d.data.find((r) => r.city === 'Mumbai'); if (!m) return;
    el.replaceChildren('₹', mark('budget_2025_26_cr', 'Mumbai', f0(m.budget_2025_26_cr)), ' cr');
  });
  dash.draw('cy-mumbai-note', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    const b = d.data.filter((r) => r.budget_2025_26_cr && r.city !== 'Mumbai').sort((a, c) => c.budget_2025_26_cr - a.budget_2025_26_cr);
    const m = d.data.find((r) => r.city === 'Mumbai'); let n = 0, s = 0;
    while (n < b.length && s + b[n].budget_2025_26_cr < m.budget_2025_26_cr) { s += b[n].budget_2025_26_cr; n++; }
    el.textContent = 'is more than the next ' + n + ' city budgets put together (' + b.slice(0, n).map((r) => r.city).join(', ') + ': ₹' + f0(s) + ' cr).';
  });

  // ---------- every ₹100: one city against another, or the average ----------
  const fillCities = (s, rows, first) => { if (first) s.add(new Option(first[1], first[0])); withData(rows).map((r) => r.city).sort().forEach((c) => s.add(new Option(c, c))); };
  dash.draw('city-select', () => {
    const d = dash.data('cities'); if (d.status !== 'ok') return;
    const s = document.getElementById('pft-city'); if (!s || s.options.length) return;
    fillCities(s, d.data); s.value = P.city;
    s.addEventListener('change', () => { P.city = s.value; dash.draw('city-rupee'); dash.draw('city-bars'); });
  });
  dash.draw('city-select-b', () => {
    const d = dash.data('cities'); if (d.status !== 'ok') return;
    const s = document.getElementById('pft-city-b'); if (!s || s.options.length) return;
    fillCities(s, d.data, ['avg', 'Average of all cities']); s.value = P.cityB;
    s.addEventListener('change', () => { P.cityB = s.value; dash.draw('city-rupee'); });
  });
  dash.draw('city-rupee', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    const find = (c) => d.data.find((r) => r.city === c && r.has_data === 'yes');
    const a = P.cityB === 'avg' ? average(d.data) : (find(P.cityB) || average(d.data)), c = find(P.city);
    const tip = tipper(el); [...el.children].forEach((x) => { if (!x.classList.contains('tip')) x.remove(); });
    const row = document.createElement('div'); row.className = 'waffles';
    row.append(waffle(el, a, tip)); if (c) row.append(waffle(el, c, tip));
    const tbl = document.createElement('table'); tbl.className = 'parts';
    const hd = tbl.createTHead().insertRow(); ['', a.avg ? 'Average' : a.city, c ? c.city : ''].forEach((h) => { const th = document.createElement('th'); th.textContent = h; hd.appendChild(th); });
    const body = tbl.createTBody();
    const cellFor = (td, r, field, txt) => { if (!r) { td.textContent = '—'; return; } if (r.avg) td.textContent = '₹' + txt; else td.append('₹', mark(field, r.city, txt)); };
    PARTS.forEach((q, gi) => {
      const tr = body.insertRow(); tr.className = 'hl'; const c0 = tr.insertCell();
      const sw = document.createElement('i'); sw.className = 'sw'; sw.style.background = q.col();
      const nm = document.createElement('span'); nm.className = 'pn'; nm.textContent = q.name;
      const ds = document.createElement('div'); ds.className = 'muted'; ds.textContent = q.desc;
      c0.append(sw, nm, ds);
      cellFor(tr.insertCell(), a, q.key, f1(share(a, q)));
      cellFor(tr.insertCell(), c, q.key, c ? f1(share(c, q)) : '');
      tr.addEventListener('mouseenter', () => el.querySelectorAll('rect.sq').forEach((x) => { x.style.opacity = x.classList.contains('g' + gi) ? 1 : 0.25; }));
      tr.addEventListener('mouseleave', () => el.querySelectorAll('rect.sq').forEach((x) => { x.style.opacity = 1; }));
    });
    const tr = body.insertRow(); tr.className = 'tot';
    tr.insertCell().textContent = 'Income per resident a year';
    cellFor(tr.insertCell(), a, 'income_per_person', f0(Math.round(a.income_per_person)));
    cellFor(tr.insertCell(), c, 'income_per_person', c ? f0(c.income_per_person) : '');
    row.append(tbl); el.prepend(row);
    const nt = el.querySelector('.city-note') || document.createElement('p'); nt.className = 'muted city-note';
    nt.textContent = '2023-24. Each square is ₹1 of every ₹100 the city government received. ' +
      (c ? c.city + ' (' + c.state + ') had a 2025-26 budget of ₹' + f0(c.budget_2025_26_cr) + ' crore. ' : '') + 'Hover a square or a row to pick out one source.';
    el.appendChild(nt);
  });

  // ---------- all cities, ranked ----------
  const GROUPS = [['all', 'All cities'], ['Over 30 lakh people', 'Over 30 lakh people'], ['10 to 30 lakh people', '10–30 lakh'], ['Under 10 lakh people', 'Under 10 lakh']];
  const SORTS = [['own_share_pct', 'Raised itself'], ['property_tax_pct', 'Property tax'], ['grants_pct', 'Grants'], ['income_per_person', 'Income per resident']];
  dash.draw('city-filter', (el) => seg(el, GROUPS, P.cityGroup, (k) => { P.cityGroup = k; dash.draw('city-filter'); dash.draw('city-bars'); }));
  dash.draw('city-sort', (el) => seg(el, SORTS, P.citySort, (k) => { P.citySort = k; dash.draw('city-sort'); dash.draw('city-bars'); }));
  dash.draw('city-bars', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    let rows = withData(d.data); if (P.cityGroup !== 'all') rows = rows.filter((r) => r.size_group === P.cityGroup);
    const key = P.citySort; rows.sort((a, b) => b[key] - a[key]);
    const isMoney = key === 'income_per_person';
    const tip = tipper(el); [...el.children].forEach((x) => { if (!x.classList.contains('tip')) x.remove(); });
    const lg = document.createElement('div'); lg.className = 'legend keys';
    const focusPart = (qi) => el.querySelectorAll('rect.seg').forEach((x) => { x.style.opacity = qi == null || x.classList.contains('p' + qi) ? 1 : 0.15; });
    PARTS.forEach((q, qi) => {
      const s = document.createElement('span'); s.className = 'key'; s.tabIndex = 0;
      const i = document.createElement('i'); i.className = 'sw'; i.style.background = q.col(); s.append(i, q.name);
      ['mouseenter', 'focus'].forEach((ev) => s.addEventListener(ev, () => focusPart(qi)));
      ['mouseleave', 'blur'].forEach((ev) => s.addEventListener(ev, () => focusPart(null)));
      lg.appendChild(s);
    });
    const W = Math.max(320, el.clientWidth), narrow = W < 560;
    const left = narrow ? 112 : 150, right = isMoney ? 70 : 54, rowH = 22, top = 22;
    const H = top + rows.length * rowH + 6;
    const x = d3.scaleLinear().domain([0, 100]).range([left, W - right]);
    const lab = SORTS.find((s) => s[0] === key)[1];
    const svg = d3.create('svg').attr('width', W).attr('height', H).attr('role', 'img')
      .attr('aria-label', 'Where each city’s 2023-24 income came from, sorted by ' + lab.toLowerCase() + ': ' + rows.map((r) => r.city + ' ' + (isMoney ? '₹' + f0(r[key]) : f1(r[key]) + '%')).join(', '));
    [0, 50, 100].forEach((v) => {
      svg.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', top - 4).attr('y2', H - 4).style('stroke', 'var(--color-border-line)').style('stroke-dasharray', v === 50 ? '3 3' : null);
      svg.append('text').attr('x', x(v)).attr('y', top - 8).attr('text-anchor', v === 0 ? 'start' : v === 100 ? 'end' : 'middle').attr('class', 'axis-t').text(v === 50 ? 'half' : '₹' + v);
    });
    if (isMoney) svg.append('text').attr('x', W - right + 6).attr('y', top - 8).attr('class', 'axis-t').text('per head');
    const pick = (r) => {
      P.city = r.city; const s = document.getElementById('pft-city'); if (s) s.value = r.city; dash.draw('city-rupee'); dash.draw('city-bars');
      const t = document.getElementById('city-rupee-anchor'); if (t) t.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
    };
    rows.forEach((r, i) => {
      const y = top + i * rowH, sel = r.city === P.city;
      const g = svg.append('g').attr('class', 'crow' + (sel ? ' sel' : '')).attr('tabindex', 0).attr('role', 'button')
        .attr('aria-label', r.city + ': ' + lab + ' ' + (isMoney ? '₹' + f0(r[key]) : f1(r[key]) + '%') + '. Press Enter to see its grid.')
        .style('cursor', 'pointer').on('click', () => pick(r)).on('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(r); } });
      g.append('rect').attr('class', 'hit').attr('x', 0).attr('y', y + 1).attr('width', W).attr('height', rowH - 2).attr('rx', 4);
      g.append('text').attr('x', left - 8).attr('y', y + 14).attr('text-anchor', 'end').attr('class', 'lbl' + (sel ? ' strong' : '')).text(narrow && r.city.length > 14 ? r.city.slice(0, 13) + '…' : r.city);
      let acc = 0;
      PARTS.forEach((q, qi) => {
        const v = share(r, q); if (v <= 0) return;
        const x0 = x(acc), x1 = x(Math.min(100, acc + v)); acc += v;
        const w = Math.max(0, x1 - x0 - (qi < PARTS.length - 1 ? 2 : 0)); if (w <= 0) return;
        g.append('rect').attr('class', 'seg p' + qi).attr('x', x0).attr('y', y + 4).attr('width', w).attr('height', 14).attr('rx', w > 8 ? 3 : 1).style('fill', q.col())
          .style('animation-delay', calm() ? null : Math.min(i * 14, 400) + 'ms')
          .on('mousemove', (e) => tip.show(e, r.city + ' (' + r.state + ')', [q.name + ': ₹' + f1(v) + ' of every ₹100', 'Raised by the city itself: ₹' + f1(r.own_share_pct), 'Income per resident: ₹' + f0(r.income_per_person) + ' a year', 'Click to see its ₹100 grid']))
          .on('mouseleave', () => tip.hide());
      });
      g.append('text').attr('x', W - right + 6).attr('y', y + 14).attr('class', 'lbl').text(isMoney ? '₹' + f0(r[key]) : '₹' + f1(r[key]));
    });
    el.prepend(lg, svg.node());
  });

  // ---------- full table ----------
  const TSORTS = [['budget_2025_26_cr', 'Budget'], ['income_per_person', 'Income per resident'], ['own_share_pct', 'Raised itself'], ['grants_pct', 'Grants'], ['city', 'A to Z']];
  dash.draw('city-table-sort', (el) => seg(el, TSORTS, P.cityTableSort, (k) => { P.cityTableSort = k; dash.draw('city-table-sort'); dash.draw('city-table'); }));
  dash.draw('city-table', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    const k = P.cityTableSort;
    const rows = d.data.slice().sort((a, b) => (k === 'city' ? a.city.localeCompare(b.city) : (b[k] == null ? -1 : b[k]) - (a[k] == null ? -1 : a[k])));
    el.replaceChildren(...rows.map((r) => {
      const tr = document.createElement('tr'); tr.dataset.rowKey = r.city; if (r.city === P.city) tr.className = 'sel';
      const td = (...nodes) => { const c = document.createElement('td'); c.append(...nodes); tr.appendChild(c); return c; };
      const th = document.createElement('th'); th.scope = 'row'; th.textContent = r.city; tr.appendChild(th);
      td(r.state).style.textAlign = 'left';
      td(r.budget_2025_26_cr ? mark('budget_2025_26_cr', r.city, f0(r.budget_2025_26_cr)) : '—');
      if (r.has_data !== 'yes') { const c = td('No usable 2023-24 figures in the report'); c.colSpan = 5; c.className = 'muted'; c.style.textAlign = 'left'; return tr; }
      td('₹', mark('income_per_person', r.city, f0(r.income_per_person)));
      td('₹', mark('own_per_person', r.city, f0(r.own_per_person)));
      td(mark('own_share_pct', r.city, f1(r.own_share_pct)), '%');
      td(mark('property_tax_pct', r.city, f1(r.property_tax_pct)), '%');
      td(mark('grants_pct', r.city, f1(r.grants_pct)), '%');
      return tr;
    }));
  });

  // ---------- Ideas: property tax across cities ----------
  const PGROUPS = [['Over 30 lakh people', 'Over 30 lakh'], ['10 to 30 lakh people', '10–30 lakh'], ['Under 10 lakh people', 'Under 10 lakh']];
  const reporting = (d) => withData(d.data).filter((r) => !r.note);
  const med = (rows) => d3.median(rows, (r) => r.property_tax_per_person);
  dash.draw('pol-n', (el) => { const d = dash.data('cities'); if (pending(el, d)) return; el.textContent = reporting(d).length; });
  dash.draw('pol-med-pp', (el) => { const d = dash.data('cities'); if (pending(el, d)) return; el.textContent = '₹' + f0(Math.round(med(reporting(d)))); });
  dash.draw('pol-low', (el) => { const d = dash.data('cities'); if (pending(el, d)) return; el.textContent = reporting(d).filter((r) => r.property_tax_pct < 10).length; });
  dash.draw('pol-big', (el) => { const d = dash.data('cities'); if (pending(el, d)) return; el.textContent = '₹' + f0(Math.round(med(reporting(d).filter((r) => r.size_group === PGROUPS[0][0])))); });
  dash.draw('pol-small', (el) => { const d = dash.data('cities'); if (pending(el, d)) return; el.textContent = '₹' + f0(Math.round(med(reporting(d).filter((r) => r.size_group === PGROUPS[2][0])))); });
  dash.draw('pol-pt', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    const rows = reporting(d);
    const tip = tipper(el); [...el.children].forEach((x) => { if (!x.classList.contains('tip')) x.remove(); });
    const W = Math.max(300, el.clientWidth), narrow = W < 560, left = narrow ? 8 : 112, right = 16, top = 28, rowH = narrow ? 110 : 100;
    const gl = narrow ? 14 : 0;                                   // on narrow screens the group name sits above its dots
    const H = top + PGROUPS.length * rowH + 8;
    const maxV = d3.max(rows, (r) => r.property_tax_per_person);
    const x = d3.scaleLinear().domain([0, Math.ceil(maxV / 1000) * 1000]).range([left, W - right]);
    const svg = d3.create('svg').attr('width', W).attr('height', H).attr('role', 'img')
      .attr('aria-label', 'Property tax per resident by city, 2023-24. ' + PGROUPS.map(([k, lab]) => lab + ': median ₹' + f0(Math.round(med(rows.filter((r) => r.size_group === k))))).join('; ') + '.');
    const ticks = x.ticks(narrow ? 3 : 5);
    ticks.forEach((v) => {
      svg.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', top - 6).attr('y2', H - 6).style('stroke', 'var(--color-border-line)');
      svg.append('text').attr('x', x(v)).attr('y', top - 12).attr('text-anchor', v === 0 ? 'start' : 'middle').attr('class', 'axis-t').text('₹' + f0(v));
    });
    PGROUPS.forEach(([key, lab], gi) => {
      const g = rows.filter((r) => r.size_group === key).sort((a, b) => a.property_tax_per_person - b.property_tax_per_person);
      const y0 = top + gi * rowH, base = y0 + rowH - 18, m = med(g);
      svg.append('text').attr('x', narrow ? left : 0).attr('y', narrow ? y0 + 6 : base - 6).attr('class', 'axis-t').style('font-weight', 600).text(lab + ' (' + g.length + ')');
      svg.append('line').attr('x1', left).attr('x2', W - right).attr('y1', base + 4).attr('y2', base + 4).style('stroke', 'var(--color-border-line)');
      const placed = [];
      g.forEach((r) => {
        const cx = x(r.property_tax_per_person); let lvl = 0;
        while (placed.some((q) => q.l === lvl && Math.abs(q.x - cx) < 11)) lvl++;
        placed.push({ x: cx, l: lvl });
        const cy = base - 6 - lvl * 11 + gl * 0;
        svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 5).attr('class', 'pt-dot').style('fill', dash.colors[0]).style('stroke', 'var(--color-panel)').style('stroke-width', 1.5)
          .on('mousemove', (e) => tip.show(e, r.city + ', ' + r.state, ['₹' + f0(r.property_tax_per_person) + ' property tax per resident a year', f1(r.property_tax_pct) + ' of every ₹100 the city receives']))
          .on('mouseleave', () => tip.hide());
      });
      const top1 = g[g.length - 1];
      if (top1) {
        const lx = x(top1.property_tax_per_person), flip = lx > W - 120;
        const lvl = placed[placed.length - 1].l;
        svg.append('text').attr('x', flip ? lx + 4 : lx - 4).attr('y', base - 6 - lvl * 11 - 10).attr('text-anchor', flip ? 'end' : 'start').attr('class', 'axis-t').text(top1.city);
      }
      svg.append('line').attr('x1', x(m)).attr('x2', x(m)).attr('y1', y0 + (narrow ? 14 : 4)).attr('y2', base + 4).style('stroke', 'var(--color-fg)').style('stroke-width', 2);
      svg.append('text').attr('x', x(m) + 5).attr('y', y0 + (narrow ? 24 : 14)).attr('class', 'axis-t').text('median ₹' + f0(Math.round(m)));
    });
    el.insertBefore(svg.node(), el.firstChild);
  });
})();
