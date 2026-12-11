// Cities: how municipal corporations earn (Praja Foundation, Fiscal Empowerment of City Governments Report 2026).
(function () {
  const P = window.PFT;
  const f0 = d3.format(','), f1 = d3.format(',.1f');
  const enc = (s) => String(s).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
  const where = (o) => Object.entries(o).map(([k, v]) => enc(k) + '=' + enc(v)).join('&');
  P.city = P.city || 'Mumbai';
  P.cityGroup = P.cityGroup || 'all';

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
  const withData = (rows) => rows.filter((r) => r.has_data === 'yes');

  const PARTS = [
    { key: 'property_tax_pct', name: 'Property tax', desc: 'tax on homes, shops and land', own: true, col: () => dash.colors[0] },
    { key: 'other_tax_pct', name: 'Other taxes', desc: 'all other taxes the city collects, such as advertisement and entertainment tax', own: true, col: () => dash.colors[1] },
    { key: 'fees_charges_pct', name: 'Fees and charges', desc: 'user charges, building and development fees, rent and other non-tax income', own: true, col: () => dash.colors[2] },
    { key: 'grants_pct', name: 'Grants', desc: 'from the state and the Centre, for running costs and for projects', own: false, col: () => 'var(--cds-chart-muted)' },
    { key: 'other_receipts_pct', name: 'Loans and other receipts', desc: 'borrowing, deposits and other capital receipts', own: false, col: () => 'color-mix(in oklab, var(--cds-chart-muted) 40%, var(--color-panel))' },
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
    const label = r.avg ? r.city : r.city;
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
          svg.selectAll('rect').style('opacity', function () { return this.classList.contains('g' + gi) ? 1 : 0.35; });
          tip.show(e, label + ': ' + q.name, ['₹' + f1(share(r, q)) + ' of every ₹100', '≈ ₹' + f0(Math.round(r.income_per_person * share(r, q) / 100)) + ' per resident a year', q.desc]);
        })
        .on('mouseleave', () => { svg.selectAll('rect').style('opacity', 1); tip.hide(); });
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
    el.textContent = '₹' + f1(d3.median(withData(d.data), (r) => r.property_tax_pct));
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

  // ---------- every ₹100: one city against the average ----------
  dash.draw('city-select', () => {
    const d = dash.data('cities'); if (d.status !== 'ok') return;
    const s = document.getElementById('pft-city'); if (!s || s.options.length) return;
    withData(d.data).map((r) => r.city).sort().forEach((c) => s.add(new Option(c, c)));
    s.value = P.city; s.addEventListener('change', () => { P.city = s.value; dash.draw('city-rupee'); });
  });
  dash.draw('city-rupee', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    const a = average(d.data), c = d.data.find((r) => r.city === P.city && r.has_data === 'yes');
    const tip = tipper(el); [...el.children].forEach((x) => { if (!x.classList.contains('tip')) x.remove(); });
    const row = document.createElement('div'); row.className = 'waffles';
    row.append(waffle(el, a, tip)); if (c) row.append(waffle(el, c, tip));
    const tbl = document.createElement('table'); tbl.className = 'parts';
    const hd = tbl.createTHead().insertRow(); ['', 'Average', c ? c.city : ''].forEach((h) => { const th = document.createElement('th'); th.textContent = h; hd.appendChild(th); });
    const body = tbl.createTBody();
    PARTS.forEach((q) => {
      const tr = body.insertRow(); const c0 = tr.insertCell();
      const sw = document.createElement('i'); sw.className = 'sw'; sw.style.background = q.col();
      const nm = document.createElement('span'); nm.className = 'pn'; nm.textContent = q.name;
      const ds = document.createElement('div'); ds.className = 'muted'; ds.textContent = q.desc;
      c0.append(sw, nm, ds);
      tr.insertCell().textContent = '₹' + f1(share(a, q));
      const cc = tr.insertCell(); if (c) cc.append('₹', mark(q.key, c.city, f1(share(c, q)))); else cc.textContent = '—';
    });
    const tr = body.insertRow(); tr.className = 'tot';
    tr.insertCell().textContent = 'Income per resident a year';
    tr.insertCell().textContent = '₹' + f0(Math.round(a.income_per_person));
    const cc = tr.insertCell(); if (c) cc.append('₹', mark('income_per_person', c.city, f0(c.income_per_person)));
    row.append(tbl); el.prepend(row);
    const nt = el.querySelector('.city-note') || document.createElement('p'); nt.className = 'muted city-note';
    nt.textContent = '2023-24. Each square is ₹1 of every ₹100 the city government received. ' +
      (c ? c.city + ' (' + c.state + ') had a 2025-26 budget of ₹' + f0(c.budget_2025_26_cr) + ' crore. ' : '') + 'Hover a square for the rupees per resident.';
    el.appendChild(nt);
  });

  // ---------- all cities, ranked ----------
  const GROUPS = [['all', 'All cities'], ['Over 30 lakh people', 'Over 30 lakh people'], ['10 to 30 lakh people', '10–30 lakh'], ['Under 10 lakh people', 'Under 10 lakh']];
  dash.draw('city-filter', (el) => {
    el.replaceChildren(...GROUPS.map(([k, lab]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.setAttribute('aria-pressed', String(P.cityGroup === k));
      b.addEventListener('click', () => { P.cityGroup = k; dash.draw('city-filter'); dash.draw('city-bars'); });
      return b;
    }));
  });
  dash.draw('city-legend', (el) => {
    el.replaceChildren(...PARTS.map((q) => { const s = document.createElement('span'); const i = document.createElement('i'); i.className = 'sw'; i.style.background = q.col(); s.append(i, q.name); return s; }));
  });
  dash.draw('city-bars', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    let rows = withData(d.data); if (P.cityGroup !== 'all') rows = rows.filter((r) => r.size_group === P.cityGroup);
    rows.sort((a, b) => b.own_share_pct - a.own_share_pct);
    const tip = tipper(el); [...el.children].forEach((x) => { if (!x.classList.contains('tip')) x.remove(); });
    const W = Math.max(320, el.clientWidth), narrow = W < 560;
    const left = narrow ? 112 : 150, right = 54, rowH = 22, top = 22;
    const H = top + rows.length * rowH + 6;
    const x = d3.scaleLinear().domain([0, 100]).range([left, W - right]);
    const svg = d3.create('svg').attr('width', W).attr('height', H).attr('role', 'img')
      .attr('aria-label', 'Share of income each city raised itself, 2023-24, highest first: ' + rows.map((r) => r.city + ' ' + f1(r.own_share_pct) + '%').join(', '));
    [0, 50, 100].forEach((v) => {
      svg.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', top - 4).attr('y2', H - 4).style('stroke', 'var(--color-border-line)').style('stroke-dasharray', v === 50 ? '3 3' : null);
      svg.append('text').attr('x', x(v)).attr('y', top - 8).attr('text-anchor', v === 0 ? 'start' : v === 100 ? 'end' : 'middle').attr('class', 'axis-t').text(v === 50 ? 'half' : '₹' + v);
    });
    rows.forEach((r, i) => {
      const y = top + i * rowH;
      const g = svg.append('g').attr('class', 'crow').style('cursor', 'pointer').on('click', () => {
        P.city = r.city; const s = document.getElementById('pft-city'); if (s) s.value = r.city; dash.draw('city-rupee');
        const t = document.getElementById('city-rupee-anchor'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      g.append('text').attr('x', left - 8).attr('y', y + 14).attr('text-anchor', 'end').attr('class', 'lbl').text(narrow && r.city.length > 14 ? r.city.slice(0, 13) + '…' : r.city);
      let acc = 0;
      PARTS.forEach((q, qi) => {
        const v = share(r, q); if (v <= 0) return;
        const x0 = x(acc), x1 = x(Math.min(100, acc + v)); acc += v;
        const w = Math.max(0, x1 - x0 - (qi < PARTS.length - 1 ? 2 : 0)); if (w <= 0) return;
        g.append('rect').attr('x', x0).attr('y', y + 4).attr('width', w).attr('height', 14).attr('rx', w > 8 ? 3 : 1).style('fill', q.col())
          .on('mousemove', (e) => tip.show(e, r.city + ' (' + r.state + ')', [q.name + ': ₹' + f1(v) + ' of every ₹100', 'Raised by the city itself: ₹' + f1(r.own_share_pct), 'Income per resident: ₹' + f0(r.income_per_person) + ' a year', 'Click to see its ₹100 grid']))
          .on('mouseleave', () => tip.hide());
      });
      g.append('text').attr('x', W - right + 6).attr('y', y + 14).attr('class', 'lbl').text('₹' + f1(r.own_share_pct));
    });
    el.prepend(svg.node());
  });

  // ---------- full table ----------
  dash.draw('city-table', (el) => {
    const d = dash.data('cities'); if (pending(el, d)) return;
    const rows = d.data.slice().sort((a, b) => (b.budget_2025_26_cr || 0) - (a.budget_2025_26_cr || 0));
    el.replaceChildren(...rows.map((r) => {
      const tr = document.createElement('tr'); tr.dataset.rowKey = r.city;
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
})();
