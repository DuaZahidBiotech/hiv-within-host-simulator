// Benchmarks the simulator's model against published HIV data.
// Usage: node validation/audit.js
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const code = html.split('// MODEL-START')[1].split('// MODEL-END')[0];
eval(code + ';globalThis.sim=sim');

const base = { years: 15, cd4: 850, vlsp: Math.pow(10, 4.4), speed: 1, reg: 0, start: 99, adh: .95, intS: 0, intL: 0 };
const log10 = x => Math.log10(Math.max(x, 1e-9));
const idx = y => Math.round(y * 73);               // samples are every 5 days
const rows = [];
const add = (name, lit, got, ok) => rows.push({ Benchmark: name, Published: lit, Model: got, Result: ok ? 'OK' : 'DEVIATES' });

const o = sim(base);
const firstBelow = th => { const i = o.cd4.findIndex((c, k) => k > 10 && c < th); return i < 0 ? NaN : o.t[i]; };
const t500 = firstBelow(500), t350 = firstBelow(350), t200 = firstBelow(200);
add('Years until CD4 < 500 (untreated)', '~3.3', t500.toFixed(1), Math.abs(t500 - 3.3) < 1);
add('Years until CD4 < 350', '~6.0', t350.toFixed(1), Math.abs(t350 - 6.0) < 1);
add('Years until CD4 < 200', '~11.5', t200.toFixed(1), Math.abs(t200 - 11.5) < 1.5);

let pk = 0, pd = 0; for (let i = 0; i < 40; i++) if (o.vl[i] > pk) { pk = o.vl[i]; pd = i * 5; }
add('Acute peak day', '21-28', String(pd), pd >= 14 && pd <= 30);
add('Acute peak viral load (log10)', '~6.7', log10(pk).toFixed(1), Math.abs(log10(pk) - 6.7) < .5);
const spMean = o.vl.slice(idx(.5), idx(1)).map(log10).reduce((a, b) => a + b) / (idx(1) - idx(.5));
add('Set-point (6-12 mo) equals slider (log10 4.4)', '4.4', spMean.toFixed(1), Math.abs(spMean - 4.4) < .2);

const late = sim({ ...base, reg: 1, start: 9 }), i0 = idx(9);
const gain = late.cd4[i0 + 73] - late.cd4[i0];
add('CD4 gain in year 1 after late ART start', '~+165', '+' + Math.round(gain), Math.abs(gain - 165) < 60);

const r = sim({ ...base, reg: 1, start: 1, intS: 4, intL: 12 });
let j = idx(4); while (r.vl[j] < 1000 && j < r.t.length - 1) j++;
const days = (j - idx(4)) * 5;
add('Days to viral rebound >= 1000 after stopping ART', 'median 22 (13-230)', String(days), days >= 13 && days <= 230);

const e = sim({ ...base, reg: 1, start: 1 });
const ratio = e.L[idx(7)] / e.L[idx(3)];
add('Reservoir ratio after 4 more years (44-month half-life)', '0.53', ratio.toFixed(2), Math.abs(ratio - .53) < .08);

const poor = sim({ ...base, reg: 2, start: 1, adh: .6 });
add('Resistance emerges at 60% adherence on NNRTI', 'yes', (poor.rf[idx(5)] * 100).toFixed(0) + '% resistant', poor.rf[idx(5)] > .5);
const dtg = sim({ ...base, reg: 1, start: 1, adh: .95 });
add('DTG at 95% adherence suppresses (<200 copies/mL)', 'yes', log10(dtg.vl[idx(5)]).toFixed(1) + ' log10', dtg.vl[idx(5)] < 200);

console.table(rows);
const bad = rows.filter(r => r.Result !== 'OK').length;
console.log(bad + ' benchmark(s) deviate from published values. See README "Known limitations".');
