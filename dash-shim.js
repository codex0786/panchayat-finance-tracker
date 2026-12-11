
// Minimal stand-in for the dashboard runtime: serves the embedded data and redraws on resize.
(function () {
  const D = window.PFT_DATA, draws = {}, calcs = {};
  function data(id) {
    if (calcs[id]) { const c = calcs[id]; return { status: 'ok', data: c.fn(...c.inputs.map((i) => data(i).data)) }; }
    return D[id] ? { status: 'ok', data: D[id] } : { status: 'missing', data: [] };
  }
  function run(name) {
    document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
      try { draws[name](el); } catch (e) { console.error('draw ' + name, e); }
    });
  }
  window.dash = {
    colors: ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', 'var(--c7)', 'var(--c8)'],
    data, calc(id, o) { calcs[id] = o; },
    draw(name, fn) { if (fn) { draws[name] = typeof fn === 'function' ? fn : fn.update; } else if (draws[name]) run(name); },
    onData(fn) { fn(); }, setLink() {}, params() { return {}; }, setParams() {}, resetParams() {}, refresh() {},
    _runAll() { Object.keys(draws).forEach(run); },
  };
  let w = window.innerWidth, t;
  window.addEventListener('resize', () => { if (window.innerWidth === w) return; w = window.innerWidth; clearTimeout(t); t = setTimeout(() => window.dash._runAll(), 150); });
})();
