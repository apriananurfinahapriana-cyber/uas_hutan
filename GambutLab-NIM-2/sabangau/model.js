// Urutan kolom mengikuti CSV dosen. Nol adalah pengamatan sah.
const fields = ['Suhu', 'Muka air tanah', 'Kelembapan tanah', 'Curah hujan'];
const units = ['°C', 'm', '%', 'skala CSV'];
const methods = ['Linier', 'Rata-rata bergerak'];
function parseCSV(text) {
  const rows = text.trim().split(/[\r\n]+/).slice(1).map((line, i) => {
    const cells = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
    if (cells.length !== 5 || Number(cells.shift()) !== i+1) throw Error('Format baris salah');
    return cells.map(cell => {
      const str = cell.replaceAll('"','').trim().replace(',', '.');
      if (!str) return null;
      if (!Number.isFinite(Number(str))) throw Error('Angka tidak valid');
      return Number(str);
    });
  });
  if (rows.length !== 192) throw Error('Jumlah hari tidak sesuai');
  return fields.map((_, j) => rows.map(row => row[j]));
}

function fill(series, method) {
  return series.map((value, i) => {
    if (value !== null) return value;
    if (method === 1) {
      const window = series.slice(Math.max(0,i-3),i+4).filter(v => v !== null);
      if (window.length) return window.reduce((sum,v) => sum+v,0)/window.length;
    }
    let a = i-1, b = i+1;
    while (a >= 0 && series[a] === null) a--;
    while (b < series.length && series[b] === null) b++;
    if (a < 0) return series[b];
    if (b === series.length) return series[a];
    return series[a] + (series[b]-series[a])*(i-a)/(b-a);
  });
}

// Fisher–Yates dengan benih tetap agar evaluasi awal dapat diulang.
function evaluate(series, seed) {
  const ids = series.flatMap((v,i) => v === null ? [] : [i]);
  for (let i=ids.length-1; i>0; i--) {
    seed = seed*16807 % 2147483647;
    const j = Math.floor(seed/2147483647*(i+1));
    [ids[i],ids[j]] = [ids[j],ids[i]];
  }
  const test = ids.slice(0, Math.round(ids.length*.1));
  const masked = series.map((v,i) => test.includes(i) ? null : v);
  return methods.map((_,m) => {
    const predicted = fill(masked,m);
    return Math.sqrt(test.reduce((sum,i) => sum+(predicted[i]-series[i])**2,0)/test.length);
  });
}

// Regresi kuadrat terkecil pada 7 hari terakhir, x = 0..6.
function project(series) {
  const y = series.slice(-7);
  const mean = y.reduce((a,b) => a+b,0)/7;
  const slope = y.reduce((a,v,i) => a+(i-3)*(v-mean),0)/28;
  return [7,8,9,10].map(x => mean+slope*(x-3));
}

const levels = ['Rendah','Sedang','Tinggi','Ekstrem'];
const actions = [
  'Lanjutkan pemantauan rutin muka air dan curah hujan.',
  'Periksa saluran air dan pantau titik yang mulai mengering.',
  'Tingkatkan patroli dan siapkan peralatan pemadaman.',
  'Segera periksa lokasi bersama petugas dan siagakan tim pemadam.'
];
function risk(wt, rain) {
  const base = wt > -.4 ? 0 : wt > -.6 ? 1 : wt > -.8 ? 2 : 3;
  return Math.max(0,base - Number(rain >= .02));
}
