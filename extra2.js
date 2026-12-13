// Friendlier views: key findings, "every ₹100" grids, India map, distance-to-floor chart.
(function () {
  const FLOOR = 1200;                                   // 16th Finance Commission own-revenue floor, ₹ per household a year (Report Vol I, para 10.97)
  const P = window.PFT;
  const f0 = d3.format(','), f1 = d3.format(',.1f');
  const enc = (s) => String(s).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
  const where = (o) => Object.entries(o).map(([k, v]) => enc(k) + '=' + enc(v)).join('&');
  const ALL = 'All-India', AVG = '2022-25 (3-yr)';
  P.rupeeState = P.rupeeState || 'Maharashtra';
  P.mapMetric = P.mapMetric || 'osr';

  function mark(src, field, w, text) {
    const s = document.createElement('span');
    s.dataset.source = src; s.dataset.field = field;
    if (w) s.dataset.where = where(w);
    s.textContent = text; return s;
  }
  function pending(el, d, what) {
    if (d.status === 'ok') return false;
    el.textContent = d.status === 'error' ? 'Couldn’t load ' + what + '.' : '—';
    return true;
  }
  function tipper(el) {
    let t = el.querySelector(':scope > .tip');
    if (!t) { t = document.createElement('div'); t.className = 'tip'; t.hidden = true; el.appendChild(t); }
    return {
      show(e, title, lines) {
        const head = document.createElement('div'); head.className = 't'; head.textContent = title;
        t.replaceChildren(head, ...lines.map(([k, v]) => { const d = document.createElement('div'); if (k) { const s = document.createElement('span'); s.className = 'k'; s.textContent = k + ': '; d.append(s); } d.append(String(v)); return d; }));
        t.hidden = false;
        const [px, py] = d3.pointer(e, el); const w = t.offsetWidth, h = t.offsetHeight;
        t.style.left = Math.max(0, Math.min(px + 14, el.clientWidth - w)) + 'px';
        t.style.top = Math.max(0, (py + h + 20 > el.clientHeight ? py - h - 10 : py + 14)) + 'px';
      },
      hide() { t.hidden = true; }
    };
  }
  const open = (s) => { if (s && s !== ALL && window.PFTselect) window.PFTselect(s); };
  const yearRow = (rows, s, y) => rows.find((r) => r.state === s && r.year === y);

  // ---------- 1. Key findings ----------
  dash.draw('f-grants', (el) => {
    const d = dash.data('receipts'); if (pending(el, d, 'the data')) return;
    const r = yearRow(d.data, ALL, AVG); if (!r) return;
    el.replaceChildren('₹', mark('receipts', 'grant_share_pct', { state: ALL, year: AVG }, f1(r.grant_share_pct)));
  });
  dash.draw('f-core', (el) => {
    const d = dash.data('receipts'); if (pending(el, d, 'the data')) return;
    const r = yearRow(d.data, ALL, AVG); if (!r) return;
    el.replaceChildren('₹', mark('receipts', 'core_osr_share_pct', { state: ALL, year: AVG }, f1(r.core_osr_share_pct)));
  });
  dash.draw('f-osr', (el) => {
    const d = dash.data('receipts'); if (pending(el, d, 'the data')) return;
    const r = yearRow(d.data, ALL, AVG); if (!r) return;
    el.replaceChildren('₹', mark('receipts', 'osr_share_pct', { state: ALL, year: AVG }, f1(r.osr_share_pct)));
  });
  dash.draw('f-floor', (el) => {
    const d = dash.data('readiness'); if (pending(el, d, 'the data')) return;
    const st = d.data.filter((r) => r.state !== ALL);
    el.textContent = st.filter((r) => r.core_per_hh >= FLOOR).length + ' of ' + st.length;
  });
  dash.draw('f-closest', (el) => {
    const d = dash.data('readiness'); if (pending(el, d, 'the data')) return;
    const best = d.data.filter((r) => r.state !== ALL).sort((a, b) => b.core_per_hh - a.core_per_hh)[0];
    const a = d.data.find((r) => r.state === ALL);
    el.replaceChildren(best.state + ' comes closest, at ₹', mark('readiness', 'core_per_hh', { state: best.state }, f0(best.core_per_hh)),
      '; the All-India average is ₹', mark('readiness', 'core_per_hh', { state: ALL }, f0(a.core_per_hh)), '.');
  });
  dash.draw('f-idle', (el) => {
    const d = dash.data('xvfc'); if (pending(el, d, 'the data')) return;
    const r = yearRow(d.data, ALL, '2025-26'); if (!r) return;
    el.replaceChildren('₹', mark('xvfc', 'closing', { state: ALL, year: '2025-26' }, f0(Math.round(r.closing))), ' cr');
  });

  // ---------- 2. Where every ₹100 comes from ----------
  const PARTS = [
    { key: 'core', name: 'Raised locally', desc: 'property tax, other local taxes, fees, rent and charges', col: () => dash.colors[0] },
    { key: 'interest', name: 'Interest earned', desc: 'mostly on grant money sitting in bank accounts', col: () => dash.colors[1] },
    { key: 'other', name: 'Other receipts', desc: 'Panchayati Raj programme receipts and items RBI could not classify', col: () => dash.colors[3] },
    { key: 'grants', name: 'Grants', desc: 'from the Centre (incl. Finance Commission), the state and others', col: () => 'var(--cds-chart-muted)' },
  ];
  function parts(r) {
    const z = (v) => v || 0, t = r.total_receipts;
    const core = r.core_osr_share_pct, grants = r.grant_share_pct;
    const interest = t ? (z(r.interest) / t) * 100 : 0;
    const other = Math.max(0, 100 - core - grants - interest);
    return { core, interest, other, grants };
  }
  function squares(p) {                               // largest-remainder rounding to 100 squares, in PARTS order
    const raw = PARTS.map((q) => p[q.key]); const sum = d3.sum(raw) || 1;
    const scaled = raw.map((v) => (v / sum) * 100); const fl = scaled.map(Math.floor);
    let left = 100 - d3.sum(fl);
    scaled.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { fl[i]++; left--; } });
    const out = []; fl.forEach((n, i) => { for (let k = 0; k < n; k++) out.push(i); }); return out;
  }
  function waffle(host, r, label, tip) {
    const box = document.createElement('figure'); box.className = 'waffle';
    const cap = document.createElement('figcaption'); cap.textContent = label;
    const W = Math.min(220, Math.max(140, (host.clientWidth - 40) / 2)), gap = 2, cell = (W - gap * 9) / 10;
    const svg = d3.create('svg').attr('width', W).attr('height', W).attr('role', 'img')
      .attr('aria-label', label + ': ' + PARTS.map((q) => q.name + ' ₹' + f1(parts(r)[q.key])).join(', '));
    const p = parts(r);
    squares(p).forEach((gi, k) => {
      const q = PARTS[gi];
      svg.append('rect').attr('x', (k % 10) * (cell + gap)).attr('y', Math.floor(k / 10) * (cell + gap)).attr('width', cell).attr('height', cell).attr('rx', 2)
        .attr('class', 'sq g-' + q.key).style('fill', q.col())
        .on('mousemove', (e) => { svg.selectAll('rect').style('opacity', function () { return this.classList.contains('g-' + q.key) ? 1 : 0.35; }); tip.show(e, label + ': ' + q.name, [['', '₹' + f1(p[q.key]) + ' of every ₹100'], ['', '₹' + f1(r.total_receipts_lakh * p[q.key] / 100) + ' lakh a year per panchayat'], ['', q.desc]]); })
        .on('mouseleave', () => { svg.selectAll('rect').style('opacity', 1); tip.hide(); });
    });
    box.append(svg.node(), cap); return box;
  }
  dash.draw('rupee', (el) => {
    const d = dash.data('receipts'); if (pending(el, d, 'the RBI receipts data')) return;
    const a = yearRow(d.data, ALL, P.year), s = yearRow(d.data, P.rupeeState, P.year);
    const tip = tipper(el); [...el.children].forEach((c) => { if (!c.classList.contains('tip')) c.remove(); });
    const row = document.createElement('div'); row.className = 'waffles';
    if (a) row.append(waffle(el, a, 'All-India', tip));
    if (s) row.append(waffle(el, s, P.rupeeState, tip));
    // table that doubles as legend and text alternative
    const tbl = document.createElement('table'); tbl.className = 'parts';
    const hd = tbl.createTHead().insertRow(); ['', 'All-India', P.rupeeState].forEach((h) => { const th = document.createElement('th'); th.textContent = h; hd.appendChild(th); });
    const body = tbl.createTBody();
    PARTS.forEach((q) => {
      const tr = body.insertRow(); const c0 = tr.insertCell();
      const sw = document.createElement('i'); sw.className = 'sw'; sw.style.background = q.col();
      const nm = document.createElement('span'); nm.className = 'pn'; nm.textContent = q.name;
      const ds = document.createElement('div'); ds.className = 'muted'; ds.textContent = q.desc;
      c0.append(sw, nm, ds);
      tr.className = 'hl';
      tr.addEventListener('mouseenter', () => el.querySelectorAll('rect.sq').forEach((x) => { x.style.opacity = x.classList.contains('g-' + q.key) ? 1 : 0.25; }));
      tr.addEventListener('mouseleave', () => el.querySelectorAll('rect.sq').forEach((x) => { x.style.opacity = 1; }));
      [a, s].forEach((r) => {
        const c = tr.insertCell(); if (!r) { c.textContent = '—'; return; }
        const v = parts(r)[q.key];
        const fld = q.key === 'core' ? 'core_osr_share_pct' : q.key === 'grants' ? 'grant_share_pct' : null;
        c.append('₹', fld ? mark('receipts', fld, { state: r.state, year: r.year }, f1(v)) : f1(v));
      });
    });
    const flag = s && s.quality !== 'clean' ? s.state + ': ' + s.quality_note + '.' : '';
    row.append(tbl);
    el.prepend(row);
    const nt = el.querySelector('.rupee-note') || document.createElement('p'); nt.className = 'muted rupee-note';
    nt.textContent = (P.year === AVG ? '2022-25 average' : P.year) + '. Each square is ₹1 of every ₹100 a panchayat receives. Hover a square for the amount in rupees. ' + flag;
    el.appendChild(nt);
  });
  function fillStateSelect(id, rows, cur, onPick) {
    const s = document.getElementById(id); if (!s || s.options.length) return;
    [...new Set(rows.map((r) => r.state))].filter((x) => x !== ALL).sort().forEach((x) => s.add(new Option(x, x)));
    s.value = cur; s.addEventListener('change', () => onPick(s.value));
  }
  dash.draw('rupee-select', () => {
    const d = dash.data('receipts'); if (d.status !== 'ok') return;
    fillStateSelect('pft-rupee-state', d.data, P.rupeeState, (v) => { P.rupeeState = v; dash.draw('rupee'); });
  });

  // ---------- 3. India map ----------
  const METRICS = {
    osr: { btn: 'Own revenue share', src: 'receipts', field: 'osr_share_pct', byYear: true, cuts: [1, 3, 10, 30],
      labels: ['Under 1%', '1–3%', '3–10%', '10–30%', '30% or more'], fmt: (v) => f1(v) + '%',
      title: () => 'Own revenue as a share of everything a panchayat receives, ' + (P.year === AVG ? '2022-25 average' : P.year),
      read: 'Stronger colour means panchayats fund more of their budget themselves (RBI definition: own taxes, fees and charges, plus interest).' },
    core: { btn: 'Raised locally per household', src: 'readiness', field: 'core_per_hh', cuts: [1, 100, 600, FLOOR],
      labels: ['₹0 reported', '₹1–99', '₹100–599', '₹600–1,199', '₹1,200 or more: meets the floor'], fmt: (v) => '₹' + f0(v),
      title: () => 'Money raised locally per rural household, 2024-25, against the 16th Finance Commission floor of ₹1,200',
      read: 'Only the strongest shade would qualify for the performance grant from 2028-29. No state is there yet. A ₹0 often means taxes were not reported online, not that none were collected.' },
    unspent: { btn: 'Unspent grants', src: 'readiness', field: 'xv_unspent_per_gp_lakh', cuts: [5, 15, 30, 60],
      labels: ['Under ₹5 lakh', '₹5–15 lakh', '₹15–30 lakh', '₹30–60 lakh', '₹60 lakh or more'], fmt: (v) => '₹' + f1(v) + ' lakh',
      title: () => 'Unspent XV Finance Commission grants per panchayat at the end of 2024-25',
      read: 'Stronger colour means more grant money sitting idle in each panchayat’s account.' },
    receipts: { btn: 'Money received', src: 'receipts', field: 'total_receipts_lakh', byYear: true, cuts: [10, 15, 25, 40],
      labels: ['Under ₹10 lakh', '₹10–15 lakh', '₹15–25 lakh', '₹25–40 lakh', '₹40 lakh or more'], fmt: (v) => '₹' + f1(v) + ' lakh',
      title: () => 'Total receipts per panchayat a year, ' + (P.year === AVG ? '2022-25 average' : P.year),
      read: 'Stronger colour means a bigger budget per panchayat. Kerala and West Bengal have few, very large panchayats; the hill and north-eastern states have many small ones.' },
  };
  const SHADES = [16, 34, 54, 76, 100];
  const shade = (i) => 'color-mix(in oklab, ' + dash.colors[0] + ' ' + SHADES[i] + '%, var(--color-panel))';
  const binOf = (m, v) => { let i = 0; while (i < m.cuts.length && v >= m.cuts[i]) i++; return i; };
  function metricRows(m) {
    const d = dash.data(m.src); if (d.status !== 'ok') return null;
    const rows = d.data.filter((r) => r.state !== ALL && (!m.byYear || r.year === P.year) && r[m.field] != null);
    return new Map(rows.map((r) => [r.state, r]));
  }
  dash.draw('map-metric', (el) => {
    el.replaceChildren(...Object.entries(METRICS).map(([k, m]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = m.btn;
      b.setAttribute('aria-pressed', String(k === P.mapMetric));
      b.addEventListener('click', () => { P.mapMetric = k; ['map-metric', 'map', 'map-side', 'map-title', 'map-read'].forEach((n) => dash.draw(n)); });
      return b;
    }));
  });
  dash.draw('map-title', (el) => { el.textContent = METRICS[P.mapMetric].title(); });
  dash.draw('map-read', (el) => { el.textContent = METRICS[P.mapMetric].read; });
  dash.draw('map', (el) => {
    const m = METRICS[P.mapMetric]; const data = metricRows(m);
    const g0 = dash.data('india-map');
    if (pending(el, g0, 'the map')) return;
    if (!data) { el.textContent = '—'; return; }
    const shapes = g0.data; if (!shapes.length) { el.textContent = 'Map could not load.'; return; }
    const VW = shapes[0].vb_width, VH = shapes[0].vb_height;
    let W = Math.max(280, el.clientWidth), H = Math.round(W * VH / VW);
    if (H > 640) { H = 640; W = Math.round(H * VW / VH); }
    const tip = tipper(el);
    const svg = d3.create('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${VW} ${VH}`).attr('role', 'img').attr('aria-label', 'Map of India: ' + m.title() + '. The ranked lists beside it give the same values.');
    const pat = svg.append('defs').append('pattern').attr('id', 'pft-hatch').attr('patternUnits', 'userSpaceOnUse').attr('width', 9).attr('height', 9).attr('patternTransform', 'rotate(45)');
    pat.append('rect').attr('width', 9).attr('height', 9).style('fill', 'var(--color-panel)');
    pat.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 9).style('stroke', 'var(--cds-chart-muted)').style('stroke-width', 1.8);
    const name = (f) => f.state;
    svg.append('g').selectAll('path').data(shapes).join('path').attr('d', (f) => f.d)
      .attr('vector-effect', 'non-scaling-stroke')
      .style('fill', (f) => { const r = data.get(name(f)); return r ? shade(binOf(m, r[m.field])) : 'url(#pft-hatch)'; })
      .style('stroke', 'var(--color-panel)').style('stroke-width', 0.8).style('stroke-linejoin', 'round')
      .style('cursor', (f) => (data.has(name(f)) ? 'pointer' : 'default'))
      .on('mousemove', function (e, f) {
        const r = data.get(name(f));
        d3.select(this).raise().style('stroke', 'var(--color-fg)').style('stroke-width', 1.6);
        if (P.mapHi !== name(f)) { P.mapHi = r ? name(f) : null; dash.draw('map-side'); }
        const lines = r ? [[m.btn, m.fmt(r[m.field])]] : [['', f.union_territory === 'yes' ? 'Union Territory: not in RBI’s panchayat data' : 'Not in RBI’s panchayat data']];
        if (r && r.status) lines.push(['16th FC readiness', r.status]);
        if (r && r.quality && r.quality !== 'clean') lines.push(['Data note', r.quality_note]);
        if (r) lines.push(['', 'Click to open the state profile']);
        tip.show(e, name(f), lines);
      })
      .on('mouseleave', function () { d3.select(this).style('stroke', 'var(--color-panel)').style('stroke-width', 0.8); tip.hide(); if (P.mapHi) { P.mapHi = null; dash.draw('map-side'); } })
      .on('click', (e, f) => { if (data.has(name(f))) open(name(f)); });
    svg.selectAll('path').style('opacity', (f) => { if (P.mapBin == null) return 1; const r = data.get(name(f)); return (r ? binOf(m, r[m.field]) : -1) === P.mapBin ? 1 : 0.2; });
    if (P.mapHi) svg.selectAll('path').filter((f) => name(f) === P.mapHi).raise().style('stroke', 'var(--color-fg)').style('stroke-width', 2);
    [...el.children].forEach((c) => { if (!c.classList.contains('tip')) c.remove(); });
    el.prepend(svg.node());
    const cap = document.createElement('p'); cap.className = 'muted';
    cap.textContent = 'Boundaries: DataMeet India (CC BY 4.0), simplified. Striped areas have no RBI panchayat data (Union Territories, and Manipur, Meghalaya and Nagaland, which RBI did not cover).';
    el.appendChild(cap);
  });
  dash.draw('map-side', (el) => {
    const m = METRICS[P.mapMetric]; const data = metricRows(m); if (!data) { el.textContent = '—'; return; }
    const legend = document.createElement('div'); legend.className = 'maplegend';
    const nIn = (i) => [...data.values()].filter((r) => binOf(m, r[m.field]) === i).length;
    const binHover = (node, i) => {
      node.tabIndex = 0; node.classList.add('bin'); if (P.mapBin === i) node.classList.add('on');
      const on = () => { if (P.mapBin !== i) { P.mapBin = i; dash.draw('map'); node.classList.add('on'); } };
      const off = () => { P.mapBin = null; dash.draw('map'); node.classList.remove('on'); };
      node.addEventListener('mouseenter', on); node.addEventListener('focus', on); node.addEventListener('mouseleave', off); node.addEventListener('blur', off);
    };
    m.labels.forEach((l, i) => { const s = document.createElement('div'); const sw = document.createElement('i'); sw.className = 'sw lg'; sw.style.background = shade(i); const c = document.createElement('span'); c.className = 'n'; const k = nIn(i); c.textContent = k + (k === 1 ? ' state' : ' states'); s.append(sw, l, c); binHover(s, i); legend.appendChild(s); });
    const na = document.createElement('div'); const sw = document.createElement('i'); sw.className = 'sw lg hatch'; na.append(sw, 'No data'); binHover(na, -1); legend.appendChild(na);
    const rows = [...data.values()].sort((a, b) => b[m.field] - a[m.field]);
    const list = (title, rs) => {
      const wrap = document.createElement('div'); const h = document.createElement('h3'); h.textContent = title;
      const ol = document.createElement('ol'); ol.className = 'rank';
      rs.forEach((r) => {
        const li = document.createElement('li'); li.tabIndex = 0; li.setAttribute('role', 'button');
        const n = document.createElement('span'); n.textContent = r.state;
        const v = document.createElement('b'); const txt = m.fmt(r[m.field]); const num = txt.replace(/[^0-9.,]/g, '');
        v.append(txt.slice(0, txt.indexOf(num)), mark(m.src, m.field, m.byYear ? { state: r.state, year: r.year } : { state: r.state }, num), txt.slice(txt.indexOf(num) + num.length));
        li.append(n, v); if (P.mapHi === r.state) li.classList.add('on');
        li.addEventListener('mouseenter', () => { P.mapHi = r.state; dash.draw('map'); }); li.addEventListener('mouseleave', () => { P.mapHi = null; dash.draw('map'); });
        li.addEventListener('click', () => open(r.state)); li.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(r.state); });
        ol.appendChild(li);
      });
      wrap.append(h, ol); return wrap;
    };
    const ai = metricRowsAll(m);
    const avg = document.createElement('p'); avg.className = 'muted';
    if (ai) { const txt = m.fmt(ai[m.field]); const num = txt.replace(/[^0-9.,]/g, ''); avg.append('All-India: ', txt.slice(0, txt.indexOf(num)), mark(m.src, m.field, m.byYear ? { state: ALL, year: ai.year } : { state: ALL }, num), txt.slice(txt.indexOf(num) + num.length)); }
    el.replaceChildren(legend, avg, list('Highest', rows.slice(0, 5)), list('Lowest', rows.slice(-5).reverse()));
  });
  function metricRowsAll(m) {
    const d = dash.data(m.src); if (d.status !== 'ok') return null;
    return d.data.find((r) => r.state === ALL && (!m.byYear || r.year === P.year));
  }

  // ---------- 4. Distance to the ₹1,200 floor ----------
  dash.draw('r-progress', (el) => {
    const d = dash.data('readiness'); if (pending(el, d, 'the readiness data')) return;
    const st = d.data.filter((r) => r.state !== ALL).sort((a, b) => b.core_per_hh - a.core_per_hh);
    const some = st.filter((r) => r.core_per_hh > 0), none = st.filter((r) => !(r.core_per_hh > 0));
    const a = d.data.find((r) => r.state === ALL); const rows = a ? [...some, a] : some;
    const W = Math.max(300, el.clientWidth), narrow = W < 520;
    const nameW = narrow ? 104 : 140, valW = narrow ? 92 : 150, rowH = 28;
    const x = d3.scaleLinear().domain([0, FLOOR]).range([nameW, W - valW]).clamp(true);
    const H = rows.length * rowH + 30;
    const tip = tipper(el);
    const svg = d3.create('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', 'Money raised locally per household in 2024-25 against the ₹1,200 floor, by state');
    svg.append('text').attr('x', x(FLOOR)).attr('y', 10).attr('text-anchor', 'end').text('Floor: ₹1,200 per household');
    svg.append('line').attr('x1', x(FLOOR)).attr('x2', x(FLOOR)).attr('y1', 16).attr('y2', H).style('stroke', 'var(--cds-chart-reference)').style('stroke-dasharray', '3 3');
    rows.forEach((r, i) => {
      const y = 22 + i * rowH, isAll = r.state === ALL;
      const g = svg.append('g').style('cursor', isAll ? 'default' : 'pointer').on('click', () => open(r.state))
        .on('mousemove', (e) => tip.show(e, r.state, [['Raised locally per household', '₹' + f0(r.core_per_hh)], ['Share of the floor', (r.core_per_hh / FLOOR < 0.01 ? 'under 1' : f0(Math.round((r.core_per_hh / FLOOR) * 100))) + '%'], ['Own revenue incl. interest', r.osr_per_hh == null ? '—' : '₹' + f0(r.osr_per_hh)], ['Status', r.status + ' (' + r.checks_passed + ' of 4 checks)']]))
        .on('mouseleave', () => tip.hide());
      g.append('rect').attr('x', 0).attr('y', y - 4).attr('width', W).attr('height', rowH).style('fill', 'transparent');
      g.append('text').attr('class', 'lbl').attr('x', 0).attr('y', y + 9).style('font-weight', isAll ? 600 : 400).text(narrow && r.state.length > 14 ? r.state.replace('Pradesh', 'Pr.') : r.state);
      g.append('rect').attr('x', x(0)).attr('y', y + 1).attr('width', x(FLOOR) - x(0)).attr('height', 12).attr('rx', 4).style('fill', 'var(--cds-chart-grid)');
      g.append('rect').attr('x', x(0)).attr('y', y + 1).attr('width', Math.max(2, x(r.core_per_hh) - x(0))).attr('height', 12).attr('rx', 4).style('fill', isAll ? 'var(--color-fg-muted)' : dash.colors[0]);
      const t = g.append('text').attr('x', W).attr('y', y + 11).attr('text-anchor', 'end').attr('class', 'lbl');
      t.append('tspan').text('₹' + f0(r.core_per_hh));
      if (!narrow) t.append('tspan').attr('dx', 6).style('fill', 'var(--cds-text-secondary)').text((r.core_per_hh / FLOOR < 0.01 ? '<1' : f0(Math.round((r.core_per_hh / FLOOR) * 100))) + '% of floor');
    });
    const p = document.createElement('p'); p.className = 'zero';
    p.append(Object.assign(document.createElement('b'), { textContent: none.length + ' states reported ₹0 raised locally in 2024-25: ' }), none.map((r) => r.state).join(', ') + '.');
    [...el.children].forEach((c) => { if (!c.classList.contains('tip')) c.remove(); });
    el.prepend(svg.node()); el.appendChild(p);
  });

  // ---------- period changes ----------
  document.querySelectorAll('#pft-year').forEach((s) => s.addEventListener('change', () => ['rupee', 'map', 'map-side', 'map-title'].forEach((n) => dash.draw(n))));
})();
