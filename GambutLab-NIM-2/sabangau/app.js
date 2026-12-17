const $ = id => document.getElementById(id);
const fmt = (value,n=3) => value.toFixed(n).replace('.',',').replace('-','−');
const icons = {
  pin:'M20 10Q20 15 12 22Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  water:'M2 6q2-3 5 0t5 0t5 0t5 0M2 12q2-3 5 0t5 0t5 0t5 0M2 18q2-3 5 0t5 0t5 0t5 0',
  rain:'M6 15a5 5 0 0 1 0-10a7 7 0 0 1 13 3a4 4 0 0 1 0 7M9 13l-1 4m6-4-1 4m-2 2-1 3m6-3-1 3',
  shield:'M12 2l9 4v6q0 6-9 10q-9-4-9-10V6zM8 12l3 3 5-6'
};
document.querySelectorAll('i[data-icon]').forEach(el => {
  el.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[el.dataset.icon]}"/></svg>`;
});

let raw, filled, historyChart, futureChart;
const indexes = () => raw[0].map((_,i)=>i);
const colors = ['#066544','#865500','#a13e00','#b32c1e'];
function simulate(reset=false) {
  if (reset) {
    $('wt').value = raw[1].at(-1);
    $('rf').value = raw[3].at(-1);
  }
  const wt = +$('wt').value, rain = +$('rf').value;
  $('origin').textContent = reset ? 'Acuan hari 192' : 'Skenario sendiri';
  $('water').textContent = fmt(wt)+' m';
  $('rain').textContent = fmt(rain,4);
  for (const id of ['wt','rf']) {
    const slider = $(id);
    slider.style.setProperty('--value',100*(slider.value-slider.min)/(slider.max-slider.min)+'%');
  }
  const level = risk(wt,rain);
  $('level').parentElement.style.setProperty('--tone',colors[level]);
  $('level').textContent = levels[level];
  $('meter').innerHTML = levels.map((_,i)=>`<span class="${i<=level?'on':''}"></span>`).join('');
  $('action').textContent = actions[level];
  const distance = Math.abs(Math.round(wt*1000)+400)/10;
  $('reason').textContent = (distance ? 'Muka air '+fmt(distance,1)+' cm di '+(wt<-.4?'bawah':'atas')+' ambang kritis.' : 'Muka air tepat di ambang kritis.') +
    (rain>=.02 && risk(wt,0)>0 ? ' Hujan menurunkan risiko satu kelas.' : ' Hujan tidak mengubah kelas.');
}

function table(id, columns, rows) {
  $(id).innerHTML = '<thead><tr>'+columns.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody>';
}
function scores(seed) {
  $('test').textContent = 'RMSE dari 19 nilai tersembunyi per variabel · Benih awal '+seed;
  table('scores',['Variabel','Linier','Rata-rata bergerak','Galat terendah'],raw.map((series,j)=>{
    const result = evaluate(series,seed+j);
    const best = result[0] <= result[1] ? 0 : 1;
    return [fields[j]+' ('+units[j]+')',...result.map(v=>fmt(v,5)),methods[best]];
  }));
  for(const row of $('scores').tBodies[0].rows) row.cells[3].className='best';
}
function daily() {
  const m = +$('method').value;
  $('tableInfo').textContent = 'Setiap sel menampilkan nilai asli. Untuk data kosong, tanda panah menunjukkan hasil metode '+methods[m]+'.';
  table('rows',['Hari',...fields.map((f,j)=>f+' ('+units[j]+')')],indexes()
    .filter(i=>!$('missing').checked || raw.some(s=>s[i]===null))
    .map(i=>[i+1,...raw.map((s,j)=>s[i]===null?'Hilang → '+fmt(filled[m][j][i],5):fmt(s[i],5))]));
  for(const cell of $('rows').querySelectorAll('td')) if(cell.textContent.startsWith('Hilang')) cell.className='highlight';
}
function download() {
  const m = +$('method').value;
  const lines = [['Hari',...fields.flatMap(f=>[f+' asli',f+' '+methods[m]]),'Risiko setelah imputasi']];
  for(const i of indexes()) lines.push([i+1,...raw.flatMap((s,j)=>[s[i],filled[m][j][i]]),levels[risk(filled[m][1][i],filled[m][3][i])]]);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download = 'sabangau-'+methods[m]+'.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

function draw(id,labels,sets,unit) {
  const ctx = $(id).getContext('2d');
  const gradient = ctx.createLinearGradient(0,0,0,260);
  gradient.addColorStop(0,'#159c732b');
  gradient.addColorStop(1,'#159c7302');
  Object.assign(sets[0],{borderColor:'#087357',backgroundColor:gradient,fill:'start',pointRadius:id==='chart'?0:4,pointBackgroundColor:'#087357'});
  Object.assign(sets[1],{borderColor:'#db731b',pointBackgroundColor:'#db731b',borderDash:[5,3]});
  return new Chart(ctx,{type:'line',data:{labels,datasets:sets},options:{
    responsive:true,maintainAspectRatio:false,animation:false,locale:'id-ID',
    interaction:{mode:'index',intersect:false},
    elements:{line:{borderWidth:2.2}},
    plugins:{legend:{display:false},tooltip:{callbacks:{
      title:items=>'Hari '+items[0].label,
      label:item=>item.dataset.label+' '+fmt(item.raw,5)+' '+unit
    }}},
    scales:{
      x:{grid:{display:false},ticks:{maxTicksLimit:window.innerWidth<600?6:12,maxRotation:0},title:{display:true,text:'Hari pengamatan'}},
      y:{grid:{color:'#e8eee9'},border:{display:false},title:{display:true,text:unit},ticks:{maxTicksLimit:7}}
    }
  }});
}
function plot() {
  const j = +$('variable').value, m = +$('method').value;
  const s = raw[j], gaps = indexes().filter(i=>s[i]===null);
  $('critical').hidden = j!==1;
  $('gaps').textContent = 'Data hilang pada hari '+gaps.map(i=>i+1).join(', ')+' · '+methods[m];
  const sets = [
    {label:'Asli',data:s},
    {label:'Imputasi',data:filled[m][j].map((v,i)=>gaps.some(g=>Math.abs(i-g)<=1)?v:null),
      pointRadius:indexes().map(i=>s[i]===null?5:0)}
  ];
  if(j===1) sets.push({label:'Ambang',data:s.map(()=>-.4),pointRadius:0,borderColor:'#cb5651',borderWidth:1.5,borderDash:[6,5]});
  historyChart?.destroy();
  historyChart = draw('chart',indexes().map(i=>i+1),sets,units[j]);
  daily();
}
function forecast() {
  const series = filled[0][1], future = project(series);
  table('future',['Hari','Proyeksi WT','Kelas dasar'],future.map((v,i)=>[193+i,fmt(v,6)+' m',levels[risk(v,0)]]));
  futureChart = draw('forecast',Array.from({length:11},(_,i)=>186+i),[
    {label:'Asli',data:series.slice(-7)},
    {label:'Proyeksi',data:[...Array(6).fill(null),series.at(-1),...future],pointRadius:4}
  ],'m');
}
function route() {
  const pages = ['simulator','data','proyeksi','metode'];
  const hash = location.hash.slice(1);
  const page = pages.includes(hash) ? hash : pages[0];
  for (const id of pages) $(id).hidden = id!==page;
  $('analysis').hidden = page!=='data';
  $('more').hidden = page==='data';
  $('plot').hidden = !['simulator','data'].includes(page);
  for(const a of document.querySelectorAll('nav a')) a.classList.toggle('active',a.hash==='#'+page);
  if(page==='proyeksi' && !futureChart) forecast();
  window.scrollTo(0,0);
}
async function start() {
  const response = await fetch('data/sabangau_sample.csv');
  if(!response.ok) throw Error('CSV tidak ditemukan');
  raw = parseCSV(await response.text());
  filled = methods.map((_,m)=>raw.map(s=>fill(s,m)));
  $('summary').textContent = raw.flat().filter(v=>v===null).length+' nilai hilang dari '+raw.flat().length+' nilai sensor. Pilihan metode berlaku untuk grafik, tabel, dan ekspor.';
  for(const [id,list] of [['variable',fields],['method',methods]]) {
    list.forEach((name,i)=>$(id).add(new Option(name,i)));
    $(id).onchange = plot;
  }
  $('variable').value = '1';
  $('wt').oninput = $('rf').oninput = ()=>simulate();
  $('reset').onclick = ()=>simulate(true);
  $('missing').onchange = daily;
  $('random').onclick = ()=>scores(1+Math.floor(Math.random()*1000000));
  $('export').onclick = download;
  const ranges = ['WT > −0,4','−0,6 < WT ≤ −0,4','−0,8 < WT ≤ −0,6','WT ≤ −0,8'];
  table('rules',['Kelas','WT (m)','Tindakan'],levels.map((v,i)=>[v,ranges[i],actions[i]]));
  scores(2026);
  simulate(true);
  $('content').hidden = false;
  window.onhashchange = route;
  route();
  plot();
  $('loading').hidden = true;
}
start().catch(error=>{
  $('loading').hidden = false;
  $('loading').textContent = 'Gagal memuat aplikasi. Buka folder proyek melalui Live Server dan periksa berkas CSV serta aset lokal.';
  console.error(error);
});
