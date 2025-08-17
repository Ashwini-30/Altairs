import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { Section } from '../ui/templates.js';
import { KPICard } from '../components/MetricsPanel.js';

function lineChart(id, labels, datasets){
  const ctx = document.getElementById(id).getContext('2d');
  new Chart(ctx, { type: 'line', data: { labels, datasets }, options: { responsive: true, scales: { y: { beginAtZero: false }}}});
}

export function DashboardPage(){
  const kpis = h('div',{class:'grid grid--3'});
  const latestBP = state.metrics.bpTrend[state.metrics.bpTrend.length-1] || {systolic:'-', diastolic:'-'};
  const latestLip = state.metrics.lipidsTrend[state.metrics.lipidsTrend.length-1] || {ldl:'-'};
  const avgAdh = state.metrics.adherenceByWeek?.length
    ? Math.round(state.metrics.adherenceByWeek.reduce((a,c)=>a+c.adherence,0) / state.metrics.adherenceByWeek.length)
    : 0;
  kpis.appendChild(KPICard('Latest BP', `${latestBP.systolic}/${latestBP.diastolic}`));
  kpis.appendChild(KPICard('LDL', `${latestLip.ldl ?? '-'} mg/dL`));
  kpis.appendChild(KPICard('Avg Adherence', `${avgAdh}%`));

  const adhCard = h('div',{class:'card chart-card'}, h('canvas',{id:'adhChart'}));
  const bpCard = h('div',{class:'card chart-card'}, h('canvas',{id:'bpChart'}));
  const lipCard = h('div',{class:'card chart-card'}, h('canvas',{id:'lipChart'}));
  const charts = h('div',{class:'grid grid--3 mt-16'}, adhCard, bpCard, lipCard);

  const wrap = h('div');
  wrap.appendChild(Section('Key KPIs', kpis));
  wrap.appendChild(Section('Trends', charts));

  // Render charts after mount
  setTimeout(()=>{
    // Adherence
    const aL = state.metrics.adherenceByWeek.map(x=>`W${x.week}`);
    const aV = state.metrics.adherenceByWeek.map(x=>x.adherence);
    lineChart('adhChart', aL, [{label:'Adherence %', data:aV}]);
    // BP
    const bL = state.metrics.bpTrend.map(x=>x.date);
    lineChart('bpChart', bL, [
      {label:'Systolic', data: state.metrics.bpTrend.map(x=>x.systolic)},
      {label:'Diastolic', data: state.metrics.bpTrend.map(x=>x.diastolic)}
    ]);
    // Lipids
    const lL = state.metrics.lipidsTrend.map(x=>x.date);
    lineChart('lipChart', lL, [
      {label:'LDL', data: state.metrics.lipidsTrend.map(x=>x.ldl)},
      {label:'HDL', data: state.metrics.lipidsTrend.map(x=>x.hdl)},
      {label:'Chol', data: state.metrics.lipidsTrend.map(x=>x.chol)}
    ]);
  }, 0);

  return wrap;
}
