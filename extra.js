(function () {
  const FLOOR = 1200, GROWTH = 2.5, COVER = 90;      // 16th Finance Commission rule (Report Vol I, para 10.97); coverage threshold for the proxy check
  const P = window.PFT;
  const f0 = d3.format(','), f1 = d3.format(',.1f'), f2 = d3.format(',.2f');
  const enc = (s) => String(s).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
  const where = (o) => Object.entries(o).map(([k, v]) => enc(k) + '=' + enc(v)).join('&');
  const prefersMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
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
    const t = document.createElement('div'); t.className = 'tip'; t.hidden = true; el.appendChild(t);
    return {
      show(e, title, lines) {
        const head = document.createElement('div'); head.className = 't'; head.textContent = title;
        t.replaceChildren(head, ...lines.map(([k, v]) => { const d = document.createElement('div'); const s = document.createElement('span'); s.className = 'k'; s.textContent = k + ': '; d.append(s, String(v)); return d; }));
        t.hidden = false;
        const [px, py] = d3.pointer(e, el); const w = t.offsetWidth, h = t.offsetHeight;
        t.style.left = Math.max(0, Math.min(px + 14, el.clientWidth - w)) + 'px';
        t.style.top = Math.max(0, (py + h + 20 > el.clientHeight ? py - h - 10 : py + 14)) + 'px';
      },
      hide() { t.hidden = true; }
    };
  }
  const states = (rows) => rows.filter((r) => r.state !== 'All-India');
  const india = (rows) => rows.find((r) => r.state === 'All-India');
  const sg1 = (v) => (v < 0 ? '-' : '') + f1(Math.abs(v));

  // ---------- calcs ----------
  dash.calc('readiness-summary', {
    title: 'States clearing the 16th Finance Commission floor',
    description: 'Counts states whose panchayats, on average, raise at least ₹1,200 per household a year locally (2024-25); also data-coverage counts.',
    inputs: ['readiness'],
    fn: (readiness) => {
      const s = readiness.filter((r) => r.state !== 'All-India');
      return [{
        id: 'summary', states: s.length,
        meets_floor: s.filter((r) => (r.core_per_hh ?? 0) >= 1200).length,
        low_coverage: s.filter((r) => (r.rbi_coverage_pct ?? 0) < 60).length,
        no_tax_some_year: s.filter((r) => (r.own_tax_years ?? 0) < 3).length,
      }];
    },
  });
  dash.calc('idle-correlation', {
    title: 'Unspent grants vs interest: rank correlation',
    description: 'Spearman rank correlation, across states, between unspent XV Finance Commission grants per panchayat (end of 2024-25) and interest received per panchayat (2024-25). Goa and Arunachal Pradesh, with under 20% of panchayats in RBI’s sample, are left out.',
    inputs: ['readiness'],
    fn: (readiness) => {
      const s = readiness.filter((r) => r.state !== 'All-India' && r.rbi_coverage_pct >= 20 && r.xv_unspent_per_gp_lakh != null && r.interest_per_gp_lakh != null);
      const rank = (a) => { const o = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]); const r = new Array(a.length); let i = 0;
        while (i < o.length) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
      const x = rank(s.map((r) => r.xv_unspent_per_gp_lakh)), y = rank(s.map((r) => r.interest_per_gp_lakh));
      const mx = d3.mean(x), my = d3.mean(y);
      const cov = d3.sum(x.map((v, i) => (v - mx) * (y[i] - my)));
      const rho = cov / Math.sqrt(d3.sum(x.map((v) => (v - mx) ** 2)) * d3.sum(y.map((v) => (v - my) ** 2)));
      return [{ id: 'rho', rho: Math.round(rho * 100) / 100, n: s.length }];
    },
  });

  // ---------- readiness ----------
  dash.draw('c-floor', (el) => { el.textContent = '₹' + f0(FLOOR); });
  dash.draw('c-growth', (el) => { el.textContent = GROWTH + '%'; });
  function calcNum(name, calc, field, fmt) {
    dash.draw(name, (el) => {
      const d = dash.data(calc);
      if (pending(el, d, 'the figure')) return;
      const r = d.data[0]; if (!r) { el.textContent = '—'; return; }
      el.replaceChildren(mark(calc, field, { id: r.id }, fmt ? fmt(r[field]) : String(r[field])));
    });
  }
  calcNum('r-meets', 'readiness-summary', 'meets_floor');
  calcNum('r-states', 'readiness-summary', 'states');
  calcNum('v-low', 'readiness-summary', 'low_coverage');
  calcNum('v-notax', 'readiness-summary', 'no_tax_some_year');
  calcNum('i-rho', 'idle-correlation', 'rho', (v) => d3.format('.2f')(v));
  calcNum('i-n', 'idle-correlation', 'n');
  dash.draw('r-india', (el) => {
    const d = dash.data('readiness'); if (pending(el, d, 'the figure')) return;
    const a = india(d.data); if (!a) { el.textContent = '—'; return; }
    el.replaceChildren('₹', mark('readiness', 'core_per_hh', { state: 'All-India' }, f0(a.core_per_hh)));
  });
  dash.draw('v-all', (el) => {
    const d = dash.data('readiness'); if (pending(el, d, 'the figure')) return;
    const a = india(d.data); if (!a) { el.textContent = '—'; return; }
    el.replaceChildren(mark('readiness', 'rbi_coverage_pct', { state: 'All-India' }, f1(a.rbi_coverage_pct)), '%');
  });

  const STATUS_CLASS = { 'Meets the floor': 'ok', 'Within reach': 'warn', 'Far off': 'bad', 'Little or none reported': 'bad' };
  dash.draw('r-table', (tb) => {
    const d = dash.data('readiness');
    if (d.status !== 'ok') {
      const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 8;
      td.textContent = d.status === 'error' ? 'Couldn’t load the readiness data.' : '—'; tr.append(td); tb.replaceChildren(tr); return;
    }
    const all = india(d.data); const list = [...states(d.data), ...(all ? [all] : [])];
    const W = 96;
    tb.replaceChildren(...list.map((r) => {
      const tr = document.createElement('tr'); tr.dataset.key = enc(r.state);
      if (r.state === 'All-India') tr.className = 'total'; else { tr.style.cursor = 'pointer'; tr.addEventListener('click', () => window.PFTselect && window.PFTselect(r.state)); }
      const td = (text, cls) => { const c = document.createElement('td'); c.textContent = text; if (cls) c.className = cls; tr.append(c); return c; };
      td(r.state + (r.small_sample === 'yes' ? ' !' : ''));
      // raised locally, with a bar against the floor
      const c1 = document.createElement('td'); c1.className = 'barcell ' + (r.check_floor === 'yes' ? 'pass' : 'fail');
      const svg = d3.create('svg').attr('width', W).attr('height', 12).attr('aria-hidden', 'true');
      const xs = d3.scaleLinear().domain([0, FLOOR * 1.6]).range([0, W]).clamp(true);
      svg.append('rect').attr('x', 0).attr('y', 2).attr('height', 8).attr('rx', 2).attr('width', Math.max(r.core_per_hh > 0 ? 1 : 0, xs(r.core_per_hh || 0))).style('fill', r.check_floor === 'yes' ? 'var(--color-ok)' : dash.colors[0]);
      svg.append('line').attr('x1', xs(FLOOR)).attr('x2', xs(FLOOR)).attr('y1', 0).attr('y2', 12).style('stroke', 'var(--color-fg)').style('stroke-width', 1.5);
      const val = document.createElement('span'); val.textContent = r.core_per_hh == null ? '—' : f0(r.core_per_hh);
      c1.append(svg.node(), val); tr.append(c1);
      td(r.osr_per_hh == null ? '—' : f0(r.osr_per_hh), r.floor_status === 'Only counting interest' ? 'warnv' : 'mutedv');
      td(r.core_growth_pct == null ? '—' : sg1(r.core_growth_pct) + '%', r.check_growth === 'yes' ? 'pass' : 'fail');
      td(String(r.own_tax_years), r.check_tax === 'yes' ? 'pass' : 'fail');
      td(f1(r.rbi_coverage_pct) + '%', r.check_cover === 'yes' ? 'pass' : 'fail');
      td(String(r.checks_passed));
      const s = td(r.status, 'note st-' + (STATUS_CLASS[r.status] || 'bad'));
      s.style.whiteSpace = 'nowrap';
      return tr;
    }));
  });

  // ---------- idle money ----------
  function xvAll(rows, y) { return rows.find((r) => r.state === 'All-India' && r.year === y); }
  dash.draw('i-unspent', (el) => {
    const d = dash.data('xvfc'); if (pending(el, d, 'the figure')) return;
    const r = xvAll(d.data, '2025-26'); if (!r) { el.textContent = '—'; return; }
    el.replaceChildren('₹', mark('xvfc', 'closing', { state: 'All-India', year: '2025-26' }, f1(r.closing)), ' crore');
  });
  dash.draw('i-util', (el) => {
    const d = dash.data('xvfc'); if (pending(el, d, 'the figure')) return;
    const r = xvAll(d.data, '2025-26'); if (!r) { el.textContent = '—'; return; }
    el.replaceChildren(mark('xvfc', 'utilisation_pct', { state: 'All-India', year: '2025-26' }, f1(r.utilisation_pct)), '%');
  });
  const TREND = ['2021-22', '2022-23', '2023-24', '2024-25', '2025-26'];
  dash.draw('i-trend', (el) => {
    const d = dash.data('xvfc'); if (pending(el, d, 'the eGramSwaraj grants data')) return;
    const rows = TREND.map((y) => xvAll(d.data, y)).filter(Boolean);
    el.replaceChildren();
    const W = Math.max(260, el.clientWidth), H = 210, top = 20, bottom = 24;
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img').attr('aria-label', 'Unspent XV Finance Commission grants at year end, All-India, by year');
    const x = d3.scaleBand().domain(TREND).range([4, W - 4]).padding(0.3);
    const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.closing) || 1]).nice().range([H - bottom, top]);
    const tip = tipper(el);
    rows.forEach((r) => {
      const g = svg.append('g');
      g.append('rect').attr('x', x(r.year)).attr('width', x.bandwidth()).attr('y', y(r.closing)).attr('height', y(0) - y(r.closing)).attr('rx', 2).style('fill', dash.colors[0]);
      g.append('text').attr('class', 'lbl').attr('x', x(r.year) + x.bandwidth() / 2).attr('y', y(r.closing) - 5).attr('text-anchor', 'middle').text(W < 400 ? f0(Math.round(r.closing / 1000)) + 'k' : f0(Math.round(r.closing)));
      g.append('rect').attr('x', x(r.year)).attr('width', x.bandwidth()).attr('y', top).attr('height', H - bottom - top).style('fill', 'transparent')
        .on('mousemove', (e) => tip.show(e, 'All-India, ' + r.year, [['Unspent at year end', '₹' + f1(r.closing) + ' cr'], ['Spent in the year', '₹' + f1(r.spent) + ' cr'], ['Spent, % of available', f1(r.utilisation_pct) + '%']]))
        .on('mouseleave', () => tip.hide());
    });
    const ax = svg.append('g').attr('transform', `translate(0,${H - bottom})`).call(d3.axisBottom(x).tickSize(0).tickFormat((t) => (W < 420 ? t.slice(2) : t)));
    ax.select('.domain').style('stroke', 'var(--cds-chart-axis)'); ax.selectAll('text').attr('dy', '1.1em');
  });
  dash.draw('i-scatter', (el) => {
    const d = dash.data('readiness'); if (pending(el, d, 'the readiness data')) return;
    const pts = states(d.data).filter((r) => r.rbi_coverage_pct >= 20 && r.xv_unspent_per_gp_lakh != null && r.interest_per_gp_lakh != null);
    el.replaceChildren();
    const W = Math.max(260, el.clientWidth), H = 300, m = { t: 12, r: 16, b: 40, l: 44 };
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img').attr('aria-label', 'Scatter of states: unspent XV Finance Commission grants per panchayat against interest received per panchayat, 2024-25');
    const x = d3.scaleSqrt().domain([0, d3.max(pts, (r) => r.xv_unspent_per_gp_lakh) || 1]).nice().range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, d3.max(pts, (r) => r.interest_per_gp_lakh) || 1]).nice().range([H - m.b, m.t]);
    const gx = svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 420 ? 4 : 6).tickSizeOuter(0));
    const gy = svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)));
    [gx, gy].forEach((g) => g.select('.domain').style('stroke', 'var(--cds-chart-axis)'));
    gy.selectAll('.tick line').style('stroke', 'var(--cds-chart-grid)');
    gx.selectAll('.tick line').style('stroke', 'var(--cds-chart-axis)');
    svg.append('text').attr('x', W - m.r).attr('y', H - 6).attr('text-anchor', 'end').text('Unspent grants per panchayat, end of year (₹ lakh)');
    svg.append('text').attr('x', m.l).attr('y', m.t - 2).attr('dy', '-0.2em').text('Interest per panchayat (₹ lakh)');
    const tip = tipper(el);
    const label = new Set([...pts].sort((a, b) => b.xv_unspent_per_gp_lakh - a.xv_unspent_per_gp_lakh).slice(0, 3).map((r) => r.state)
      .concat([...pts].sort((a, b) => b.interest_per_gp_lakh - a.interest_per_gp_lakh).slice(0, 3).map((r) => r.state)));
    pts.forEach((r) => {
      const cx = x(r.xv_unspent_per_gp_lakh), cy = y(r.interest_per_gp_lakh);
      svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 5).style('fill', dash.colors[0]).style('fill-opacity', 0.8).style('cursor', 'pointer')
        .on('mousemove', (e) => tip.show(e, r.state + ', 2024-25', [['Unspent XV FC grants per panchayat', '₹' + f2(r.xv_unspent_per_gp_lakh) + ' lakh'],
          ['Interest received per panchayat', '₹' + f2(r.interest_per_gp_lakh) + ' lakh'], ['Interest, share of own revenue', r.interest_share_of_osr_pct == null ? '—' : f1(r.interest_share_of_osr_pct) + '%'],
          ['Unspent at end of 2025-26, whole state', r.xv_unspent_2526_cr == null ? '—' : '₹' + f0(r.xv_unspent_2526_cr) + ' cr']]))
        .on('mouseleave', () => tip.hide())
        .on('click', () => window.PFTselect && window.PFTselect(r.state));
      if (label.has(r.state)) svg.append('text').attr('class', 'lbl').attr('x', cx + (cx > W - 110 ? -8 : 8)).attr('y', cy + 4).attr('text-anchor', cx > W - 110 ? 'end' : 'start').text(r.state);
    });
  });

  // ---------- data coverage ----------
  dash.draw('v-chart', (el) => {
    const d = dash.data('readiness'); if (pending(el, d, 'the coverage data')) return;
    const rows = states(d.data).sort((a, b) => a.rbi_coverage_pct - b.rbi_coverage_pct);
    el.replaceChildren();
    const W = Math.max(280, el.clientWidth);
    const svg = d3.select(el).append('svg').attr('width', W).attr('role', 'img').attr('aria-label', 'Share of each state’s panchayats in RBI’s sample, lowest first');
    const probe = svg.append('text').attr('class', 'lbl').text('Arunachal Pradesh');
    const lw = Math.ceil(probe.node().getComputedTextLength() || 110) + 10; probe.remove();
    const bh = 18, gap = 5, left = lw, right = 96;
    const H = rows.length * (bh + gap) + 22;
    svg.attr('height', H).attr('viewBox', `0 0 ${W} ${H}`);
    const x = d3.scaleLinear().domain([0, 100]).range([left, W - right]);
    const tip = tipper(el);
    const col = (v) => (v < 60 ? 'var(--color-bad)' : v < COVER ? 'var(--color-warn)' : dash.colors[0]);
    rows.forEach((r, i) => {
      const y = i * (bh + gap);
      const g = svg.append('g').style('cursor', 'pointer');
      g.append('rect').attr('x', 0).attr('y', y - gap / 2).attr('width', W).attr('height', bh + gap).style('fill', 'transparent');
      g.append('text').attr('class', 'lbl').attr('x', left - 8).attr('y', y + bh / 2 + 4).attr('text-anchor', 'end').text(r.state);
      g.append('rect').attr('x', left).attr('y', y).attr('height', bh).attr('rx', 2).attr('width', Math.max(1, x(r.rbi_coverage_pct) - left)).style('fill', col(r.rbi_coverage_pct));
      g.append('text').attr('x', x(r.rbi_coverage_pct) + 4).attr('y', y + bh / 2 + 4).text(f1(r.rbi_coverage_pct) + '%');
      g.append('text').attr('x', W - 4).attr('y', y + bh / 2 + 4).attr('text-anchor', 'end').style('fill', r.own_tax_years < 3 ? 'var(--color-bad)' : null).text('tax ' + r.own_tax_years + '/3');
      g.on('mousemove', (e) => tip.show(e, r.state, [['Gram Panchayats', f0(r.gp_count)], ['In RBI’s sample', f1(r.rbi_coverage_pct) + '%'], ['Years own tax reported', r.own_tax_years + ' of 3']]))
        .on('mouseleave', () => tip.hide())
        .on('click', () => window.PFTselect && window.PFTselect(r.state));
    });
    const ax = x(COVER);
    svg.append('line').attr('x1', ax).attr('x2', ax).attr('y1', 0).attr('y2', H - 18).style('stroke', 'var(--cds-chart-reference)').style('stroke-dasharray', '4 3');
    svg.append('text').attr('x', ax).attr('y', H - 4).attr('text-anchor', 'middle').text(COVER + '%');
  });

  // ---------- profile additions ----------
  function prof(name, field, fmt) {
    dash.draw(name, (el) => {
      const d = dash.data('readiness'); if (pending(el, d, 'the data')) return;
      const r = d.data.find((x) => x.state === P.state);
      if (!r || r[field] == null) { el.textContent = 'not available'; return; }
      const [pre, txt, post] = fmt(r[field]);
      el.replaceChildren(pre, mark('readiness', field, { state: r.state }, txt), post);
    });
  }
  prof('p-gps', 'gp_count', (v) => ['', f0(v), '']);
  prof('p-cover', 'rbi_coverage_pct', (v) => ['', f1(v), '%']);
  prof('p-pp', 'receipts_per_person', (v) => ['₹', f0(v), '']);
  prof('p-hh', 'core_per_hh', (v) => ['₹', f0(v), '']);
  dash.draw('p-status', (el) => {
    const d = dash.data('readiness'); if (pending(el, d, 'the data')) return;
    const r = d.data.find((x) => x.state === P.state);
    if (!r) { el.textContent = 'not available'; return; }
    const s = mark('readiness', 'status', { state: r.state }, r.status); s.className = 'st-' + (STATUS_CLASS[r.status] || 'bad');
    el.replaceChildren(s, ' (', mark('readiness', 'checks_passed', { state: r.state }, String(r.checks_passed)), ' of 4 checks met)');
  });
})();
