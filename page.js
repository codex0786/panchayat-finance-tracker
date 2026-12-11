
(function () {
  const P = window.PFT = window.PFT || { year: '2022-25 (3-yr)', metric: 'osr_share_pct', state: 'Maharashtra', xvYear: '2025-26' };
  const f1 = d3.format(',.1f');
  const enc = (s) => String(s).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
  const whereOf = (o) => Object.entries(o).map(([k, v]) => enc(k) + '=' + enc(v)).join('&');
  const PCT = { osr_share_pct: 1, core_osr_share_pct: 1, grant_share_pct: 1, interest_share_of_osr_pct: 1, utilisation_pct: 1 };
  const fmt = (field, v) => (PCT[field] ? f1(v) + '%' : f1(v));
  // Grants are greys (handed down); money a panchayat raises itself is violet and teal; interest and other are warm.
  const color = (i) => [
    'color-mix(in oklab, var(--cds-chart-muted) 72%, var(--color-fg))',
    'var(--cds-chart-muted)',
    'color-mix(in oklab, var(--cds-chart-muted) 50%, var(--color-panel))',
    dash.colors[0], dash.colors[2], dash.colors[1], dash.colors[3],
    'color-mix(in oklab, ' + dash.colors[1] + ' 40%, var(--color-panel))',
    'var(--cds-chart-reference)',
  ][i] || dash.colors[i % dash.colors.length];
  const YEARS = ['2022-23', '2023-24', '2024-25'];
  const XVY = ['2020-21', '2021-22', '2022-23', '2023-24', '2024-25', '2025-26', '2026-27'];
  const prefersMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  function mark(src, field, row, text) {
    const s = document.createElement('span');
    s.dataset.source = src; s.dataset.field = field;
    s.dataset.where = whereOf({ state: row.state, year: row.year });
    s.textContent = text;
    return s;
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
        const body = lines.map(([k, v]) => { const d = document.createElement('div'); const s = document.createElement('span'); s.className = 'k'; s.textContent = k + ': '; d.append(s, String(v)); return d; });
        t.replaceChildren(head, ...body); t.hidden = false;
        const [px, py] = d3.pointer(e, el);
        const w = t.offsetWidth, h = t.offsetHeight;
        t.style.left = Math.max(0, Math.min(px + 14, el.clientWidth - w)) + 'px';
        t.style.top = Math.max(0, (py + h + 20 > el.clientHeight ? py - h - 10 : py + 14)) + 'px';
      },
      hide() { t.hidden = true; }
    };
  }
  const lakh = (v) => (v == null ? 'not reported' : '₹' + f1(v / 1e5) + ' lakh');
  const pc = (v) => (v == null ? 'not reported' : f1(v) + '%');

  // legend swatches
  document.querySelectorAll('.pft .sw').forEach((s) => { s.style.background = color(+s.dataset.sw); });

  // ---------- one-number drawings ----------
  function num(name, src, field, pick, render) {
    dash.draw(name, (el) => {
      const d = dash.data(src);
      if (pending(el, d, 'the data')) return;
      const r = pick(d.data);
      if (!r || r[field] == null) { el.textContent = 'not reported'; return; }
      const m = mark(src, field, r, fmt(field, r[field]));
      el.replaceChildren(...(render ? render(m) : [m]));
    });
  }
  const india = (rows) => rows.find((r) => r.state === 'All-India' && r.year === P.year);
  const chosen = (rows) => rows.find((r) => r.state === P.state && r.year === P.year);

  dash.draw('t-period', (el) => {
    const s = document.getElementById('pft-year');
    el.textContent = P.year === '2022-25 (3-yr)' ? '2022-25 (three-year average)' : P.year + (s && P.year === '2024-25' ? ' (provisional)' : '');
  });
  num('t-receipts', 'receipts', 'total_receipts_lakh', india, (m) => ['₹', m, ' lakh']);
  num('t-osr', 'receipts', 'osr_share_pct', india);
  num('t-core', 'receipts', 'core_osr_share_pct', india);
  num('k-receipts', 'receipts', 'total_receipts_lakh', india, (m) => ['₹', m]);
  num('k-grants', 'receipts', 'grant_share_pct', india);
  num('k-osr', 'receipts', 'osr_share_pct', india);
  num('k-core', 'receipts', 'core_osr_share_pct', india);
  num('k-interest', 'receipts', 'interest_share_of_osr_pct', india);
  num('p-receipts', 'receipts', 'total_receipts_lakh', chosen, (m) => ['₹', m, ' lakh']);
  num('p-osr', 'receipts', 'osr_share_pct', chosen);
  num('p-core', 'receipts', 'core_osr_share_pct', chosen);
  num('p-tax', 'receipts', 'own_tax_lakh', chosen, (m) => ['₹', m, ' lakh']);
  dash.draw('p-quality', (el) => {
    const d = dash.data('receipts');
    if (pending(el, d, 'the data')) return;
    const r = chosen(d.data);
    if (!r) { el.textContent = 'not in RBI’s panel'; return; }
    const m = mark('receipts', 'quality_note', r, r.quality_note);
    m.className = 'q-' + r.quality;
    el.replaceChildren(m);
  });

  // ---------- state comparison ----------
  const METRIC_LABEL = { osr_share_pct: 'own revenue share of receipts', core_osr_share_pct: 'share of receipts raised locally', total_receipts_lakh: 'receipts per panchayat', osr_lakh: 'own revenue per panchayat', grant_share_pct: 'grant share of receipts' };
  function ranked(rows) {
    const m = P.metric;
    return rows.filter((r) => r.year === P.year && r.state !== 'All-India').sort((a, b) => (b[m] ?? -1) - (a[m] ?? -1));
  }
  dash.draw('compare-note', (el) => {
    const d = dash.data('receipts');
    if (pending(el, d, 'the data')) return;
    const rs = ranked(d.data); const top = rs[0]; const all = india(d.data); const m = P.metric;
    if (!top || top[m] == null) { el.textContent = '—'; return; }
    const unit = PCT[m] ? '' : ' lakh';
    const pre = PCT[m] ? '' : '₹';
    const parts = [mark('receipts', 'state', top, top.state), ' is highest on ' + METRIC_LABEL[m] + ' at ' + pre, mark('receipts', m, top, fmt(m, top[m])), unit];
    if (all && all[m] != null) parts.push('; the All-India figure is ' + pre, mark('receipts', m, all, fmt(m, all[m])), unit);
    if (top.quality !== 'clean') { const q = mark('receipts', 'quality_note', top, top.quality_note); q.className = 'q-' + top.quality; parts.push('. Data note for ' + top.state + ': ', q); }
    parts.push('.');
    el.replaceChildren(...parts);
  });

  const flagged = (r) => r.quality === 'check' || /flagged/.test(r.quality_note || '');
  function selectState(s) {
    P.state = s;
    ['state-select', 'p-receipts', 'p-osr', 'p-core', 'p-tax', 'p-quality', 'p-trend', 'p-spend', 'p-xv', 'p-gps', 'p-cover', 'p-pp', 'p-hh', 'p-status'].forEach((n) => dash.draw(n));
    if (window.PFTgo) { window.PFTgo('state'); return; }
    const p = document.getElementById('profile');
    if (p) p.scrollIntoView({ behavior: prefersMotion ? 'smooth' : 'auto', block: 'start' });
  }

  window.PFTselect = selectState;

  dash.draw('compare', (el) => {
    const d = dash.data('receipts');
    if (pending(el, d, 'the RBI receipts data')) return;
    const m = P.metric; const rows = ranked(d.data); const all = india(d.data);
    el.replaceChildren();
    const W = Math.max(280, el.clientWidth);
    const svg = d3.select(el).append('svg').attr('width', W).attr('role', 'img').attr('aria-label', 'States ranked by ' + METRIC_LABEL[m]);
    const probe = svg.append('text').attr('class', 'lbl').text('Arunachal Pradesh');
    const lw = Math.ceil(probe.node().getComputedTextLength() || 110) + 10; probe.remove();
    const bh = 18, gap = 5, top = 4, left = lw, right = 58;
    const H = top + rows.length * (bh + gap) + 22;
    svg.attr('height', H).attr('viewBox', `0 0 ${W} ${H}`);
    const max = d3.max([...rows.map((r) => r[m] ?? 0), all ? all[m] ?? 0 : 0]) || 1;
    const x = d3.scaleLinear().domain([0, max]).nice().range([left, W - right]);
    const tip = tipper(el);
    rows.forEach((r, i) => {
      const y = top + i * (bh + gap);
      const g = svg.append('g').style('cursor', 'pointer');
      g.append('rect').attr('x', 0).attr('y', y - gap / 2).attr('width', W).attr('height', bh + gap).style('fill', 'transparent');
      g.append('text').attr('class', 'lbl').attr('x', left - 8).attr('y', y + bh / 2 + 4).attr('text-anchor', 'end').text(r.state);
      const v = r[m];
      if (v == null) {
        g.append('text').attr('x', left + 4).attr('y', y + bh / 2 + 4).text('not reported');
      } else {
        const bar = g.append('rect').attr('x', left).attr('y', y).attr('height', bh).attr('rx', 2)
          .style('fill', dash.colors[0]).style('opacity', flagged(r) ? 0.35 : 1)
          .attr('width', prefersMotion && !el.__drawn ? 0 : Math.max(1, x(v) - left));
        if (prefersMotion && !el.__drawn) bar.transition().duration(500).attr('width', Math.max(1, x(v) - left));
        g.append('text').attr('x', x(v) + 4).attr('y', y + bh / 2 + 4).text((PCT[m] ? '' : '₹') + fmt(m, v) + (flagged(r) ? ' !' : ''));
      }
      g.on('mousemove', (e) => tip.show(e, r.state + ', ' + r.year, [
        ['Receipts per panchayat', lakh(r.total_receipts)], ['Own revenue', lakh(r.osr) + ' (' + pc(r.osr_share_pct) + ')'],
        ['Raised locally', lakh(r.core_osr) + ' (' + pc(r.core_osr_share_pct) + ')'], ['Grants', pc(r.grant_share_pct)], ['Data note', r.quality_note]]))
        .on('mouseleave', () => tip.hide())
        .on('click', () => selectState(r.state));
    });
    if (all && all[m] != null) {
      const ax = x(all[m]);
      svg.append('line').attr('x1', ax).attr('x2', ax).attr('y1', 0).attr('y2', H - 18).style('stroke', 'var(--cds-chart-reference)').style('stroke-dasharray', '4 3');
      svg.append('text').attr('x', ax).attr('y', H - 4).attr('text-anchor', 'middle').text('All-India ' + (PCT[m] ? '' : '₹') + fmt(m, all[m]));
    }
    el.__drawn = true;
  });

  // ---------- receipts mix ----------
  const MIX = [
    ['Grants from Centre', (r) => r.grants_centre], ['Grants from State', (r) => r.grants_state], ['Other grants', (r) => r.grants_others],
    ['Own taxes', (r) => r.own_tax], ['Fees, charges, rent and other own revenue', (r) => (r.core_osr ?? 0) - (r.own_tax ?? 0)],
    ['Interest', (r) => r.interest], ['Panchayati Raj programme receipts', (r) => r.pr_programmes], ['Other receipts', (r) => r.other_receipts]];
  dash.draw('mix', (el) => {
    const d = dash.data('receipts');
    if (pending(el, d, 'the RBI receipts data')) return;
    const rows = d.data.filter((r) => r.year === P.year && r.total_receipts);
    const all = rows.find((r) => r.state === 'All-India');
    const states = rows.filter((r) => r.state !== 'All-India').sort((a, b) => (b.grant_share_pct ?? 0) - (a.grant_share_pct ?? 0));
    const list = all ? [all, ...states] : states;
    el.replaceChildren();
    const W = Math.max(280, el.clientWidth);
    const svg = d3.select(el).append('svg').attr('width', W).attr('role', 'img').attr('aria-label', 'Share of panchayat receipts by source, by state');
    const probe = svg.append('text').attr('class', 'lbl').text('Arunachal Pradesh');
    const lw = Math.ceil(probe.node().getComputedTextLength() || 110) + 10; probe.remove();
    const bh = 18, gap = 5, left = lw, right = 48;
    const H = list.length * (bh + gap) + 8;
    svg.attr('height', H).attr('viewBox', `0 0 ${W} ${H}`);
    const x = d3.scaleLinear().domain([0, 1]).range([left, W - right]);
    const tip = tipper(el);
    list.forEach((r, i) => {
      const y = i * (bh + gap) + (i > 0 && all ? 6 : 0);
      const parts = MIX.map(([k, f]) => Math.max(0, f(r) || 0));
      const sum = d3.sum(parts) || 1;
      const g = svg.append('g').style('cursor', 'pointer');
      g.append('text').attr('class', 'lbl').attr('x', left - 8).attr('y', y + bh / 2 + 4).attr('text-anchor', 'end')
        .style('font-weight', r.state === 'All-India' ? 600 : null).text(r.state);
      let acc = 0;
      parts.forEach((p, j) => {
        if (!p) return;
        g.append('rect').attr('x', x(acc / sum)).attr('y', y).attr('height', bh).attr('width', Math.max(0, x((acc + p) / sum) - x(acc / sum))).style('fill', color(j));
        acc += p;
      });
      g.append('text').attr('x', W - right + 6).attr('y', y + bh / 2 + 4).text(r.osr_share_pct == null ? 'n/r' : f1(r.osr_share_pct) + '%');
      g.on('mousemove', (e) => tip.show(e, r.state + ', ' + r.year, MIX.map(([k], j) => [k, f1(100 * parts[j] / sum) + '%'])))
        .on('mouseleave', () => tip.hide())
        .on('click', () => { if (r.state !== 'All-India') selectState(r.state); });
    });
  });

  // ---------- state profile ----------
  dash.draw('state-select', (sel) => {
    const d = dash.data('receipts');
    const names = d.status === 'ok' ? [...new Set(d.data.map((r) => r.state))].filter((s) => s !== 'All-India').sort() : [];
    sel.replaceChildren(...names.map((n) => new Option(n, n)));
    if (names.length && !names.includes(P.state)) P.state = names[0];
    sel.value = P.state;
    sel.onchange = () => selectStateQuiet(sel.value);
  });
  function selectStateQuiet(s) {
    P.state = s;
    ['p-receipts', 'p-osr', 'p-core', 'p-tax', 'p-quality', 'p-trend', 'p-spend', 'p-xv', 'p-gps', 'p-cover', 'p-pp', 'p-hh', 'p-status'].forEach((n) => dash.draw(n));
  }

  dash.draw('p-trend', (el) => {
    const d = dash.data('receipts');
    if (pending(el, d, 'the RBI receipts data')) return;
    const rows = YEARS.map((y) => d.data.find((r) => r.state === P.state && r.year === y)).filter(Boolean);
    el.replaceChildren();
    const W = Math.max(260, el.clientWidth), H = 200, top = 18, bottom = 24, left = 8;
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img').attr('aria-label', 'Receipts per panchayat by year for ' + P.state);
    const segs = (r) => [[0, 'Grants', (r.grants ?? 0) / 1e5], [3, 'Own revenue', (r.osr ?? 0) / 1e5], [7, 'Other receipts', (r.other_receipts ?? 0) / 1e5]];
    const max = d3.max(rows, (r) => (r.total_receipts ?? 0) / 1e5) || 1;
    const x = d3.scaleBand().domain(YEARS).range([left, W - 8]).padding(0.35);
    const y = d3.scaleLinear().domain([0, max]).nice().range([H - bottom, top]);
    const tip = tipper(el);
    rows.forEach((r) => {
      let acc = 0;
      const g = svg.append('g');
      segs(r).forEach(([c, k, v]) => {
        if (v <= 0) return;
        g.append('rect').attr('x', x(r.year)).attr('width', x.bandwidth()).attr('y', y(acc + v)).attr('height', y(acc) - y(acc + v)).style('fill', color(c));
        acc += v;
      });
      g.append('text').attr('class', 'lbl').attr('x', x(r.year) + x.bandwidth() / 2).attr('y', y(acc) - 5).attr('text-anchor', 'middle').text('₹' + f1(acc));
      g.on('mousemove', (e) => tip.show(e, P.state + ', ' + r.year, segs(r).map(([c, k, v]) => [k, '₹' + f1(v) + ' lakh']).concat([['Data note', r.quality_note]])))
        .on('mouseleave', () => tip.hide());
    });
    svg.append('g').attr('transform', `translate(0,${H - bottom})`).call(d3.axisBottom(x).tickSize(0)).call((a) => a.select('.domain').style('stroke', 'var(--cds-chart-axis)')).selectAll('text').attr('dy', '1.1em');
    if (!rows.length) svg.append('text').attr('x', W / 2).attr('y', H / 2).attr('text-anchor', 'middle').text('Not in RBI’s panel');
  });

  const SPEND = [['Water supply and sanitation', 'water_sanitation'], ['Panchayati Raj programmes', 'pr_programmes'], ['Roads and transport', 'transport'],
    ['Rural electrification', 'electrification'], ['Maintaining community assets', 'asset_maintenance'], ['All other functions', 'other_functions']];
  dash.draw('p-spend', (el) => {
    const d = dash.data('spending');
    if (pending(el, d, 'the RBI spending data')) return;
    const r = d.data.find((x) => x.state === P.state && x.year === P.year);
    el.replaceChildren();
    if (!r || !r.total_expenditure) { el.textContent = 'Spending not reported for this period.'; return; }
    const W = Math.max(260, el.clientWidth);
    const svg = d3.select(el).append('svg').attr('width', W).attr('role', 'img').attr('aria-label', 'Spending by function for ' + P.state);
    const probe = svg.append('text').attr('class', 'lbl').text('Maintaining community assets');
    const lw = Math.ceil(probe.node().getComputedTextLength() || 160) + 10; probe.remove();
    const bh = 18, gap = 8, right = 112, left = Math.min(lw, W * 0.5);
    const H = SPEND.length * (bh + gap);
    svg.attr('height', H).attr('viewBox', `0 0 ${W} ${H}`);
    const vals = SPEND.map(([k, f]) => Math.max(0, r[f] ?? 0));
    const x = d3.scaleLinear().domain([0, d3.max(vals) || 1]).range([left, W - right]);
    SPEND.forEach(([k], i) => {
      const y = i * (bh + gap), v = vals[i];
      svg.append('text').attr('class', 'lbl').attr('x', left - 8).attr('y', y + bh / 2 + 4).attr('text-anchor', 'end').text(k);
      svg.append('rect').attr('x', left).attr('y', y).attr('height', bh).attr('rx', 2).attr('width', Math.max(1, x(v) - left)).style('fill', dash.colors[1]);
      svg.append('text').attr('x', x(v) + 4).attr('y', y + bh / 2 + 4).text('₹' + f1(v / 1e5) + 'L · ' + f1(100 * v / r.total_expenditure) + '%');
    });
  });

  dash.draw('p-xv', (el) => {
    const d = dash.data('xvfc');
    if (pending(el, d, 'the eGramSwaraj grants data')) return;
    const rows = XVY.map((y) => d.data.find((r) => r.state === P.state && r.year === y)).filter(Boolean);
    el.replaceChildren();
    if (!rows.length) { el.textContent = 'No XV Finance Commission data for this state.'; return; }
    const W = Math.max(260, el.clientWidth), H = 210, top = 20, bottom = 24;
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img').attr('aria-label', 'XV Finance Commission grants available and spent by year for ' + P.state);
    const ok = rows.filter((r) => r.quality !== 'unusable');
    const max = d3.max(ok, (r) => Math.max(r.opening + r.received, r.spent)) || 1;
    const x = d3.scaleBand().domain(XVY).range([4, W - 4]).padding(0.25);
    const y = d3.scaleLinear().domain([0, max]).nice().range([H - bottom, top]);
    const tip = tipper(el);
    rows.forEach((r) => {
      const g = svg.append('g');
      const bx = x(r.year), bw = x.bandwidth();
      if (r.quality === 'unusable') {
        g.append('text').attr('x', bx + bw / 2).attr('y', H - bottom - 6).attr('text-anchor', 'middle').attr('class', 'q-unusable').style('fill', 'var(--color-bad)').text('error');
      } else {
        const avail = r.opening + r.received;
        g.append('rect').attr('x', bx).attr('width', bw).attr('y', y(avail)).attr('height', y(0) - y(avail)).style('fill', color(8)).style('opacity', 0.45);
        g.append('rect').attr('x', bx + bw * 0.2).attr('width', bw * 0.6).attr('y', y(r.spent)).attr('height', y(0) - y(r.spent)).style('fill', dash.colors[2])
          .style('opacity', r.year === '2026-27' ? 0.5 : 1);
        g.append('text').attr('class', 'lbl').attr('x', bx + bw / 2).attr('y', y(Math.max(avail, r.spent)) - 5).attr('text-anchor', 'middle')
          .text(r.utilisation_pct == null ? '' : Math.round(r.utilisation_pct) + '%');
      }
      g.append('rect').attr('x', bx).attr('width', bw).attr('y', top).attr('height', H - bottom - top).style('fill', 'transparent')
        .on('mousemove', (e) => tip.show(e, P.state + ', ' + r.year, [['Opening balance', '₹' + f1(r.opening) + ' cr'], ['Received', '₹' + f1(r.received) + ' cr'],
          ['Spent', '₹' + f1(r.spent) + ' cr'], ['Unspent at year end', '₹' + f1(r.closing) + ' cr'], ['Spent, % of available', pc(r.utilisation_pct)], ['Data note', r.quality_note]]))
        .on('mouseleave', () => tip.hide());
    });
    const ax = svg.append('g').attr('transform', `translate(0,${H - bottom})`).call(d3.axisBottom(x).tickSize(0).tickFormat((t) => (W < 420 ? t.slice(2) : t)));
    ax.select('.domain').style('stroke', 'var(--cds-chart-axis)'); ax.selectAll('text').attr('dy', '1.1em');
  });

  // ---------- XV FC table ----------
  dash.draw('xv-table', (tb) => {
    const d = dash.data('xvfc');
    if (d.status !== 'ok') {
      const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 7;
      td.textContent = d.status === 'error' ? 'Couldn’t load the eGramSwaraj grants data.' : '—';
      tr.append(td); tb.replaceChildren(tr); return;
    }
    const rows = d.data.filter((r) => r.year === P.xvYear);
    const states = rows.filter((r) => r.state !== 'All-India').sort((a, b) => (b.utilisation_pct ?? -1) - (a.utilisation_pct ?? -1));
    const all = rows.find((r) => r.state === 'All-India');
    const list = all ? [...states, all] : states;
    tb.replaceChildren(...list.map((r) => {
      const tr = document.createElement('tr');
      tr.dataset.key = enc(r.state) + ',' + enc(r.year);
      if (r.state === 'All-India') tr.className = 'total';
      if (r.quality === 'unusable') tr.style.opacity = '0.55';
      const cells = [r.state, f1(r.opening), f1(r.received), f1(r.spent), f1(r.closing), r.utilisation_pct == null ? '—' : f1(r.utilisation_pct) + '%', r.quality_note];
      cells.forEach((c, i) => {
        const td = document.createElement('td'); td.textContent = c;
        if (i === 6) td.className = 'note' + (r.quality !== 'clean' ? ' q-' + r.quality : '');
        tr.append(td);
      });
      return tr;
    }));
  });

  // ---------- controls ----------
  const YEAR_DRAWS = ['t-period', 't-receipts', 't-osr', 't-core', 'k-receipts', 'k-grants', 'k-osr', 'k-core', 'k-interest', 'compare-note', 'compare', 'mix',
    'p-receipts', 'p-osr', 'p-core', 'p-tax', 'p-quality', 'p-spend'];
  document.querySelectorAll('#pft-year').forEach((s) => { s.value = P.year; s.addEventListener('change', () => { P.year = s.value; YEAR_DRAWS.forEach((n) => dash.draw(n)); }); });
  document.querySelectorAll('#pft-metric').forEach((s) => { s.value = P.metric; s.addEventListener('change', () => { P.metric = s.value; ['compare', 'compare-note'].forEach((n) => dash.draw(n)); }); });
  document.querySelectorAll('#pft-xvyear').forEach((s) => { s.value = P.xvYear; s.addEventListener('change', () => { P.xvYear = s.value; dash.draw('xv-table'); }); });
})();
